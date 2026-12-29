// Reconstruct a little coverage along the high-contrast diagonal edges
// of the in-focus deck. Leave the out-of-focus gather and lens prisms alone.
float edgeLuma(vec3 c) {
  return dot(c,vec3(.35,.46,.19));
}
vec3 smoothDeck(vec3 center,float coc){
  if(coc>.6 || dolly>.08 || center.r>.245 || grade<.5) return center;
  vec2 d=pixel*.84;
  vec3 nw=textureLod(picture,v+vec2(-d.x,d.y),0.).rgb;
  vec3 ne=textureLod(picture,v+d,0.).rgb;
  vec3 sw=textureLod(picture,v-d,0.).rgb;
  vec3 se=textureLod(picture,v+vec2(d.x,-d.y),0.).rgb;
  vec2 slope=vec2(edgeLuma(ne-sw),edgeLuma(nw-se));
  vec2 tangent=vec2(slope.x+slope.y,slope.y-slope.x);
  float span=max(abs(tangent.x),abs(tangent.y));
  float contrast=smoothstep(.004,.029,span);
  if(contrast<.01) return center;
  vec2 offset=pixel*tangent*(1.17/span);
  vec3 along=textureLod(picture,v-offset,0.).rgb+textureLod(picture,v+offset,0.).rgb;
  vec3 coverage=along*.36+(nw+ne+sw+se)*.07;
  float keep=1.-smoothstep(.35,.6,coc);
  return mix(center,coverage,contrast*.76*keep);
}
