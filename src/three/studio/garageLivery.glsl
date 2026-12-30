// Reflect the same fixtures as the road cars. Over a printed race livery
// keep the map's hues and black level, especially in the numbers and sponsors.
vec3 p=garageWorld;
vec3 n=inverseTransformDirection(normal,viewMatrix);
vec3 view=normalize(cameraPosition-p);
vec3 r=reflect(-view,n);
float edge=pow(1.-clamp(abs(dot(n,view)),0.,1.),3.);
float upper=smoothstep(.08,.89,p.y);
float sky=smoothstep(-.49,.97,n.y);
float warm=smoothstep(-1.,1.,eveningTint);
float side=smoothstep(.19,.87,abs(n.x));
float arch=.5+.5*sin(1.41*p.z+.36);
float ao=.39+.61*garageVisibility;
float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
float daylight=dot(totalDiffuse,vec3(.2126,.7152,.0722))/max(.022,lum);
float value=(.14+.185*sky+.105*upper+.088*arch+.135*clamp(daylight,.0,1.))
  *(.71+.29*smoothstep(-.37,.23,n.y));
vec3 color=diffuseColor.rgb*mix(vec3(.93,.96,1.05),vec3(1.08,.91,.79),warm);
vec3 ink=color*value;
float bright=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
float vinyl=smoothstep(.028,.31,bright);
vec3 strip=ceiling(p,r,edge);
vec3 windows=reflectedBay(p,r,edge);
float horizon=falloff(p.y+r.y*1.73-1.13,.147,.125);
float sheen=falloff(r.y+.09*p.y-.32,.051,.044);
vec3 glints=(.52*strip+.58*windows)*(.49+.51*upper)
  + .067*side*upper*horizon*vec3(1.,.64,.34)
  + .059*sheen*vec3(.53,.72,1.);
vec3 spec=totalSpecular;
#ifdef USE_CLEARCOAT
  spec+=(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat;
#endif
vec3 polish=negativeFill(spec,2.05)*.48;
vec3 contour=vec3(.017,.032,.064)*edge*upper;
#ifdef CINEMA_MATTE
 // Satin composite body. The clear film on a road car has a much tighter reflection.
 glints*=.29;
 ink*=vec3(1.11,1.09,1.18);
 polish*=.54;
 contour*=.7;
#endif
vec3 result=(ink+contour)*ao+(polish+glints*(.27+.73*vinyl))*ao*ao;
outgoingLight=max(result,vec3(0.))+totalEmissiveRadiance;
