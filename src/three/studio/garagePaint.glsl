vec3 p=garageWorld;
vec3 eye=normalize(cameraPosition-p);
vec3 n=inverseTransformDirection(normal,viewMatrix);
vec3 ray=reflect(-eye,n);
float grazing=1.-clamp(dot(eye,n),0.,1.);
float edge=grazing*grazing*grazing;
float wallHeight=p.y+ray.y*1.73;
float fall=smoothstep(.11,.78,p.y);
float shoulder=smoothstep(.39,.74,p.y);
float up=clamp(n.y,0.,1.);
float upper=clamp(.63*up+.37*shoulder,0.,1.);
float keyShape=.5+.5*dot(n,normalize(vec3(-.52,.81,.32)));
float profile = .5+.5*sin(1.41*p.z+.36);
float cameraSide=smoothstep(.37,.9,abs(n.x));
float bounced=exp(-abs(wallHeight-.04)*1.77);
float shade=mix(.58,1.,fall)*mix(.35,1.,smoothstep(-.54,.18,n.y));
vec3 albedo=diffuseColor.rgb;
float redPaint=smoothstep(.082,.42,albedo.r-albedo.b);
#ifdef CINEMA_ROAD
// Copper and gold should retain green in their highlights.
redPaint*=1.-smoothstep(.072,.28,albedo.g/max(.015,albedo.r));
#endif
float pearl=smoothstep(.18,.66,min(albedo.r,albedo.b));
float warm=smoothstep(-1.,1.,eveningTint);
vec3 base=albedo*mix(vec3(1.),vec3(1.17,.58,.46),redPaint);
float diffuseLum=dot(totalDiffuse,vec3(.2126,.7152,.0722));
float baseLum=max(.02,dot(albedo,vec3(.2126,.7152,.0722)));
float irradiance=clamp(diffuseLum/baseLum,0.,1.4);
float film=.071+.127*upper+.06*profile+.23*irradiance+.034*keyShape;
vec3 movie=base*film*mix(vec3(.73,.88,1.25),vec3(1.06,.71,.49),warm*.88)
  *mix(vec3(1.),vec3(1.31,.56,.63),redPaint);
vec3 body=movie*shade;
float flag=smoothstep(.23,.92,p.y+.15*n.y);
body*=mix(.82,1.,flag)*(1.-pearl*.14);
body+=base*vec3(.054,.051,.047)*smoothstep(.08,.31,p.y)*(1.-flag)*(.73+.27*profile);
body+=base*vec3(.027,.021,.017)*bounced*cameraSide;
body+=base*vec3(1.,.62,.33)*.063*profile*shoulder;
body*=vec3(1.)-vec3(.11,.04,.03)*redPaint;
vec3 spec=totalSpecular;
#ifdef USE_CLEARCOAT
  spec+=(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat;
#endif
// Keep the microgeometry from the BRDF but roll off single-pixel point reflections.
vec3 specTint=mix(vec3(1.),vec3(.91,.97,1.03),.42);
vec3 brushed=negativeFill(spec,1.53)*.325*specTint;
brushed*=1.-.46*redPaint*up;
vec3 panels=ceiling(p,ray,edge);
vec3 city=reflectedBay(p,ray,edge);
float line=falloff(ray.y+.11*p.y-.286,.079,.07);
float fillLine=lobe((ray.y-.115)*3.32);
vec3 flow=mix(vec3(.65,.78,1.),vec3(1.,.74,.53),warm)*.025*fillLine;
flow+=vec3(1.,.64,.42)*line*.074*(.28+.72*profile);
vec3 coat=(panels+city+flow)*(.5+.5*fall);
coat*=mix(vec3(.84),vec3(.54,.28,.25),redPaint);
// A warm band of windows runs through the shoulders. Leave the crown
// unfilled so a long, narrow reflection can describe the curvature.
float horizon=falloff(wallHeight-1.14,.123,.118)*cameraSide;
float opening=.41+.59*smoothstep(.1,.9,profile);
vec3 band=vec3(1.,.44,.17);
coat+=band*horizon*opening*shoulder*.164;
float edgeLine=falloff(ray.y+.10*p.y-.35,.031,.039);
coat+=edgeLine*cameraSide*vec3(.70,.88,1.)*.117;
float rimWeight=.046;
vec3 rimTint=mix(vec3(.51,.69,1.),vec3(1.,.66,.39),warm);
vec3 rim=rimTint*rimWeight*edge*(.19+.81*shoulder);
float visibility=clamp(garageVisibility,0.,1.);
float ao=.22+.78*visibility*visibility;
vec3 result=body*(.27+.73*ao)+(brushed+coat+rim)*(.08+.92*ao);
// Under the wing and along the side skirts, let a little indirect light
// reach the panels even when the night fill is low.
result+=base*vec3(.068,.024,.012)
  *(.27+.73*ao)*(1.-flag)*smoothstep(.1,.3,p.y);
result*=mix(vec3(1.),vec3(1.06,.83,.81),redPaint);
result+=vec3(.005,.005,.008)*fall*redPaint;
#ifdef CINEMA_ROAD
float shadowPaint=1.-smoothstep(.028,.255,baseLum);
vec3 bounce=albedo*vec3(1.,.99,1.1)*(.052+.22*shadowPaint)*(.6+.4*flag);
result+=bounce*(.33+.67*ao);
result+=vec3(.008,.013,.024)*edge*shadowPaint;
#endif
outgoingLight=max(vec3(0.),result);
