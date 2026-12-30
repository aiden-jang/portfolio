export const chrome = /* glsl */ `
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 r=reflect(-normalize(cameraPosition-garageWorld),n);
  float low=smoothstep(.07,.92,garageWorld.y);
  float band=exp(-abs(r.y-.26)*11.);
  vec3 steel=outgoingLight/(1.+.63*max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b));
  vec3 tint=mix(vec3(.72,.85,1.),vec3(1.,.79,.61),smoothstep(-1.,1.,eveningTint));
  outgoingLight=steel*vec3(.99,.96,.90)+tint*(.009+.16*band)*(.48+.52*low);
`;
export const carbon = /* glsl */ `
  float occ=.35+.65*garageVisibility;
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 view=normalize(cameraPosition-garageWorld);
  float edge=pow(1.-clamp(abs(dot(view,n)),0.,1.),2.);
  vec3 light=outgoingLight/(1.+.83*max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b));
  outgoingLight=occ*(light*1.12+vec3(.009,.016,.029)*edge);
`;
export const rubber = /* glsl */ `
  float occ=.35+.65*garageVisibility;
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  float sky=smoothstep(.16,.91,n.y);
  float ink=smoothstep(.09,.48,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));
  float edge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.3);
  float ground=smoothstep(.006,.152,garageWorld.y);
  vec3 pigment=diffuseColor.rgb*(.21+.162*sky);
  vec3 tyre=vec3(.73,.82,.97)*(.008+.015*sky+.015*edge)+min(outgoingLight,vec3(.08))*.54;
  vec3 rubber=mix(tyre,pigment+.12*outgoingLight,ink);
  outgoingLight=rubber*occ*(.29+.71*ground);
`;
export const alloy = /* glsl */ `
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 r=reflect(-normalize(cameraPosition-garageWorld),n);
  float flash=exp(-abs(r.y-.32)*5.7);
  float height=smoothstep(.0,.25,garageWorld.y);
  vec3 metal=outgoingLight/(1.+.62*max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b));
  vec3 coat=vec3(.64,.78,1.)*(.007+.05*flash);
  outgoingLight=(metal*1.23+coat)*(.43+.71*garageVisibility)*(.52+.48*height);
`;

export const wheel = /* glsl */ `
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 v=normalize(cameraPosition-garageWorld);
  vec3 r=reflect(-v,n);
  float warm=smoothstep(-1.,1.,eveningTint);
  float shade=smoothstep(.07,.48,garageWorld.y);
  float turn=exp(-abs(r.y-.43)*3.5);
  float highlight=smoothstep(.15,.81,n.y);
  float weight=smoothstep(.68,.88,abs(garageWorld.x))*(1.-smoothstep(.52,.74,garageWorld.y));
  vec3 tone=mix(vec3(.82,.91,1.),vec3(1.,.88,.76),warm);
  vec3 metal=outgoingLight/(1.+.63*max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b));
  vec3 brushed=metal*vec3(1.23,1.16,1.03)*(.75+.32*shade)+
    tone*(.008+.052*turn+.072*highlight)*(.46+.54*shade);
  vec3 flashed=brushed*(.41+.78*garageVisibility);
  outgoingLight=mix(outgoingLight,flashed*.85,weight);
`;
export const tyre = /* glsl */ `
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 p=garageWorld;
  float upper=smoothstep(.05,.52,p.y);
  float grain=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
  float edge=smoothstep(.1,.94,n.y);
  vec3 tread=vec3(.74,.82,.92)*(.003+.004*upper+.009*grain+.008*edge);
  outgoingLight=(tread+min(vec3(.11),outgoingLight)*.74)*(.31+.69*smoothstep(0.,.14,p.y))*(.3+.81*garageVisibility);
`;
