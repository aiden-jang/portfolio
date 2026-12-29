
  varying vec3 body;
  varying vec3 outward;
  uniform sampler2D city;
  float bell(float value,float spread){ float p=value/spread;return exp(-p*p); }
  float spill(vec3 point){
    vec3 offset=(body-point)/vec3(.113,.112,.074);
    return exp(-dot(offset,offset));
  }
  void main(){
    vec3 eye=normalize(cameraPosition-body);
    vec3 n=normalize(outward);
    if(!gl_FrontFacing)n=-n;
    vec3 ray=reflect(-eye,n);
    float grazing=1.-max(0.,dot(eye,n));
    float clearcoat=.043+.957*pow(grazing,5.);
    float facingBack=smoothstep(.52,.99,-n.z);
    float onSide=smoothstep(.55,.96,n.x);
    float wing=smoothstep(.83,.98,body.y)*smoothstep(1.65,1.9,-body.z);
    float arch=smoothstep(1.24,1.93,-body.z);
    float falloff=.15+.85*smoothstep(.3,.72,body.y);
    float sculpt=.65+.35*max(0.,dot(n,normalize(vec3(.34,.4,-.9))));
    vec3 base=vec3(.032,.00067,.00165)*sculpt*falloff;
    base*=.20+.8*arch;
    base*=1.-.87*max(0.,-n.y);
    base*=1.-.30*wing;
    // Broad blue skylight in the clear coat, with a narrow light along the shoulder.
    float openSky=smoothstep(.025,.54,ray.y);
    float edgeStrip=bell(ray.y-.73,.13)*smoothstep(.02,.73,-ray.x+.36);
    float reflectedSky=.24*openSky+.76*edgeStrip;
    vec3 shine=vec3(.072,.17,.54)*reflectedSky*(.12+1.86*clearcoat);
    shine+=vec3(.072,.21,.64)*pow(grazing,5.)*smoothstep(-.04,.43,n.y);
    shine+=vec3(.056,.079,.28)*bell(ray.y-.32,.22)*onSide*arch*.34;
    // Light reflected from the low horizon. Sampling is tied to the reflected ray.
    float azimuth=atan(ray.x,ray.z)*.159155+.5;
    float horizonAngle=ray.y+1.45*(body.y-.689);
    float skylineU=.47+.31*sin(azimuth*8.+body.z*.676);
    float distant=texture2D(city,vec2(skylineU,.593)).r;
    horizonAngle+=.049*(distant-.23);
    vec3 reflected=texture2D(city,vec2(.18+.68*azimuth,.626+.15*clamp(horizonAngle,-.5,.5))).rgb;
    float horizon=smoothstep(-.041,-.032,horizonAngle)*(1.-smoothstep(-.009,.027,horizonAngle));
    float warmEdge=bell(horizonAngle+.035,.021);
    float visible=arch*onSide*(1.-wing)*smoothstep(.38,.61,body.y);
    vec3 warm=(vec3(.25,.052,.030)+reflected*vec3(.31,.047,.038))*horizon;
    warm+=vec3(.08,.016,.006)*warmEdge;
    float bevel=smoothstep(.11,.64,n.y);
    float silhouette=pow(grazing,8.);
    float upright=arch*smoothstep(.714,.825,body.y);
    float underWing=step(.88,body.y)*step(body.z,-1.84)*step(n.y,-.2);
    shine*=.055+.90*bevel;
    shine*=mix(1.,.13,wing);
    shine+=vec3(.13,.25,.75)*silhouette*max(0.,n.y+.11);
    shine+=vec3(.015,.057,.17)*bell(ray.y-.73,.06)*bevel;
    shine*=1.-underWing*.97;
    shine*=.075+.925*smoothstep(.53,.68,body.y);
    shine*=1.-.981*upright;
    shine+=warm*visible*(.57+.56*grazing);
    shine+=vec3(.109,.27,.84)*pow(grazing,11.)*smoothstep(.61,.82,body.y)*arch;
    shine+=vec3(.014,.034,.13)*bell(ray.y-.49,.12)*max(0.,n.y)*arch;
    base+=vec3(.03,.0002,.0002)*wing*onSide*bell(body.z+2.157,.011);
    shine+=vec3(.038,.025,.061)*visible*bell(horizonAngle-.068,.101);
    float direct=spill(vec3(.728,.655,-2.17))+.57*spill(vec3(.551,.65,-2.18));
    float bounce=direct*(.15+1.49*abs(n.y)+.32*abs(n.x));
    base+=vec3(.135,.0014,.00036)*bounce;
    float lip=bell(body.y-.511,.005)+.86*bell(body.y-.772,.0045);
    base+=vec3(.55,.005,.0012)*direct*lip*abs(n.y);
    base+=vec3(.15,.001,.002)*bell(n.x-.5,.12)*max(0.,-n.z)*arch;
    vec3 color=base+shine;
    // A dark flag keeps the broad reflection off the wing while leaving a blue edge.
    float panel = upright*onSide*(1.-smoothstep(.81,.98,grazing));
    color=mix(color,vec3(.020,.00046,.00225)+shine*.051,panel*.99);
    color+=vec3(.068,.155,.38)*bell(grazing-.925,.069)*smoothstep(.71,.84,body.y)*arch;
    color+=vec3(.034,.001,.001)*bell(n.x-.756,.06)*facingBack*arch;
    color*=mix(1.,.15,step(1.018,body.y)*step(body.z,-1.81)*step(n.y,-.12));
    color*=vec3(.97,.74,.83);
    // Catch the same windows as the wide view without washing out the lens housing.
    vec3 buildings=terraceLight(city,ray,body,.62);
    float coatMask=arch*smoothstep(.48,.68,body.y)*(1.-underWing);
    color+=buildings*(.108+.16*clearcoat)*coatMask*(1.-.48*wing);
    color+=vec3(.029,.0009,.0008)*coatMask*(.52+.48*onSide);
    color+=vec3(.025,.011,.01)*bell(body.y-.797,.012)*facingBack;
    if(body.y<.53 && body.z < -2.10){
      color=mix(color,vec3(.031,.0005,.001)+vec3(.51,.005,.002)*direct*bell(body.y-.507,.004),.89);
    }
    color *= .32+.68*smoothstep(.18,.55,body.y);
    color=rearFinish(color,body,n,ray);
    #ifdef WIDE
    // At the distances of the two establishing shots the whole shell catches the sky.
    float upper=smoothstep(.18,.66,body.y);
    float sideFace=abs(n.x);
    float level=smoothstep(.27,.59,body.y);
    float spec=pow(grazing,3.);
    float orientation=clamp(dot(n,normalize(vec3(.49,.68,-.5))),0.,1.);
    float coat=.045+.054*orientation+.030*upper;
    vec3 pigment=vec3(coat,.0021,.0027)*(.48+.52*smoothstep(.02,.55,body.y));
    pigment*=.40+.60*smoothstep(-.62,.04,n.y);
    pigment*=1.-.34*wing;
    float sunset=ray.y+.74*(body.y-.606);
    vec2 viewUV=vec2(fract(azimuth+.41),clamp(.61+sunset*.50,.51,.97));
    vec3 panorama=texture2D(city,viewUV).rgb;
    vec3 stripe=vec3(.282,.064,.028)*bell(sunset-.035,.063);
    stripe+=vec3(.36,.109,.052)*bell(sunset+.004,.016);
    float fresnel=.08+.65*spec;
    vec3 landscape=panorama*fresnel*.94*smoothstep(-.13,.09,sunset);
    landscape+=(stripe+vec3(.033,.018,.028)*bell(sunset-.17,.13))*(.28+.69*grazing)*sideFace;
    landscape+=vec3(.064,.145,.415)*spec*smoothstep(.095,.91,ray.y);
    landscape*=level*(1.-wing*.59);
    float ridge=bell(ray.y-.79,.098)*smoothstep(.005,.43,n.y);
    vec3 softbox=vec3(.12,.19,.38)*ridge*(.1+spec);
    vec3 broad=pigment*vec3(.85,.84,.76)+landscape*vec3(.77,.69,.64)+softbox*.71;
    broad+=vec3(.48,.152,.054)*pow(grazing,6.)*upper;
    float roofline=smoothstep(.69,.98,body.y)*(1.-wing);
    broad*=1.-roofline*.19;
    broad+=vec3(.19,.047,.019)*bell(ray.y-.28,.068)*roofline;
    broad+=vec3(.065,.008,.001)*bell(body.y-.69,.032)*sideFace;
    broad+=vec3(.014,.028,.061)*max(0.,n.y)*upper;
    // Keep the close-up finish on the rear cowling and around the lenses.
    float rear=smoothstep(1.23,2.01,-body.z)*smoothstep(.31,.78,body.y);
    color=mix(broad,color*1.18+pigment*.32,rear*.68);
    color+=vec3(.22,.007,.001)*direct*(.16+abs(n.y));
    color*=1.-.64*underWing;
    #endif
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
