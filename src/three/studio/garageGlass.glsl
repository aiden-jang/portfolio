vec3 p=garageWorld;
vec3 eye=normalize(cameraPosition-p);
vec3 n=inverseTransformDirection(normal,viewMatrix);
vec3 ray=reflect(-eye,n);
float edge=pow(1.-clamp(abs(dot(n,eye)),0.,1.),3.5);
float frontGlass=smoothstep(.39,.91,abs(n.z));
float windowMask=smoothstep(.53,.70,p.y)*(1.-smoothstep(1.08,1.52,p.z));
#ifdef CINEMA_WINDOWS
  // Both the Porsche and Corvette put headlamps and cabin glass on the same sheet.
  windowMask*=smoothstep(.68,.83,p.y)*(1.-smoothstep(1.26,1.77,-p.z));
  windowMask*=1.-smoothstep(.018,.15,max(totalEmissiveRadiance.r,totalEmissiveRadiance.g));
#endif
vec3 blueBase=vec3(.019,.033,.046)*(.73+.35*frontGlass);
float opacity=.40+.22*edge-.076*frontGlass;
vec3 steel=negativeFill(totalSpecular,3.95)*.18;
vec3 filmReflection=ceiling(p,ray,edge)*.174+reflectedBay(p,ray,edge)*.24;
float windowReflection=falloff(ray.y-.34,.021,.019)*smoothstep(.76,1.,p.y);
filmReflection+=vec3(.096,.134,.18)*windowReflection*(.33+.6*edge);
#ifdef RS_CABIN
  windowMask=smoothstep(.78,.82,p.y);
  blueBase=vec3(.027,.045,.084);
  opacity=.61+.18*edge;
  filmReflection*=.73;
  steel*=.52;
#endif
outgoingLight=mix(outgoingLight,blueBase+(steel+filmReflection)/opacity,windowMask);
diffuseColor.a=mix(diffuseColor.a,opacity,windowMask);
