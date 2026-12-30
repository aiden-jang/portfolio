// The stock texture bakes white and black disks into the lens. The lens centers
// here come from the four reflector bowls in the fitted model, in metres.
export const tail = /* glsl */ `
  vec3 p=garageWorld;
  float side=abs(p.x);
  float outer=step(.645,side);
  vec2 lens=(vec2(side,p.y)-mix(vec2(.556,.661),vec2(.735,.665),outer))/.075;
  float radius=length(lens);
  vec3 nz=inverseTransformDirection(normal,viewMatrix);
  float front=smoothstep(.40,.91,abs(nz.z));
  float mask=smoothstep(2.141,2.157,-p.z)*smoothstep(.55,.59,p.y);
  float ridge=cos(radius*35.)*(1.-smoothstep(.9,3.,fwidth(radius)*35.));
  float ribs=cos(lens.x*37.)*(1.-smoothstep(.9,3.,fwidth(lens.x)*37.));
  float rim=exp(-abs(radius-.693)*19.);
  float center=exp(-7.6*dot(lens,lens));
  float inside=1.-smoothstep(.78,.988,radius);
  vec3 lensRed=vec3(1.,.002,.001);
  vec3 passive=lensRed*(.012+.078*rim+.087*front)
    +min(vec3(.23),totalSpecular)*vec3(1.,.33,.29);
  float intensity=lampLevel*(.018+.982*front)*(.72+.21*outer);
  float energy=(.31+rim*.88+center*2.21)*inside*(1.+.142*ridge+.084*ribs);
  float lightFace=.61+.39*cos(atan(lens.y,lens.x)*14.)*smoothstep(.28,.53,radius);
  energy+=.42*inside*lightFace;
  vec3 lit=lensRed*energy*intensity*1.35;
  lit+=vec3(1.,.086,.019)*center*intensity*2.91;
  lit+=vec3(.34,.052,.017)*rim*inside*intensity;
  outgoingLight=mix(outgoingLight,passive+lit,mask);
  diffuseColor.a=mix(diffuseColor.a,.975,mask);
`;
export const beam = /* glsl */ `
  float d=length(beamPosition);
  float hot=exp(-dot(beamPosition,beamPosition)*3.1);
  float fluted=cos(39.*beamPosition.x)*(1.-smoothstep(.67,3.,fwidth(beamPosition.x)*39.));
  float ring=exp(-abs(d-.78)*19.);
  float u=min(1.,emissive.r*.8);
  vec3 optic=vec3(1.,.83,.57)*(.21+.43*ring+4.91*hot)*(1.+.17*fluted);
  outgoingLight=mix(outgoingLight,optic,u);
`;

export const reflector = /* glsl */ `
  if (emissive.r>.001) {
    vec2 pos=vec2(abs(abs(garageWorld.x)-.687)-.06,garageWorld.y-.644)/vec2(.058,.054);
    float cell=exp(-dot(pos,pos)*2.76);
    float hot=max(.0,emissive.r/6.65);
    float ridges=cos(garageWorld.x*617.)*(1.-smoothstep(.001,.006,fwidth(garageWorld.x)));
    vec3 optic=vec3(1.,.85,.64)*(.36+3.82*cell)*hot*(1.+.12*ridges);
    outgoingLight=mix(outgoingLight,optic,.77);
  }
`;
