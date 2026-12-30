// The cards are fixed in the garage so their reflections travel over the
// paint, glass and open doors together as the visitor moves around the car.
uniform sampler2D garageWindows;
uniform float eveningTint;
float lobe(float x) { return exp(-x*x); }
float falloff(float d, float radius, float penumbra) {
  return 1.-smoothstep(radius-penumbra,radius+penumbra,abs(d));
}
vec3 ceiling(vec3 p, vec3 r, float edge) {
  float t = (3.87-p.y)/max(.08,r.y);
  vec2 q = p.xz + t*r.xz;
  // Ceiling bounce and a diffused double strip. These have actual ends.
  vec2 room = mat2(.970,-.243,.243,.970)*q;
  float side = abs(room.x);
  float panel = falloff(side-2.82,1.14,1.1)*falloff(room.y+.43,4.8,1.9);
  float strip = falloff(side-2.62,.145,.119)*falloff(room.y+.41,4.2,.76);
  float film = falloff(side-4.3,1.88,1.41)*falloff(room.y-.37,6.73,1.91);
  float hair = falloff(side-4.28,.147,.132)*falloff(room.y-.37,5.92,.72);
  vec3 cool=vec3(.35,.62,1.)*(.084*film+.18*hair)+vec3(1.,.58,.29)*(.039*panel+.12*strip);
  return cool
    *smoothstep(.05,.21,r.y)*(.64+1.16*edge);
}

vec3 reflectedBay(vec3 p, vec3 r, float edge) {
  float horizontal = max(.05,length(r.xz));
  vec2 axis=r.xz/horizontal;
  float slope=r.y/horizontal;
  float h=p.y+slope*7.45;
  float az=atan(axis.y,axis.x);
  float wallDistance=7.45/max(.71,max(abs(axis.x),abs(axis.y)));
  vec2 wallHit=p.xz+wallDistance*axis;
  float wall=az+.094*dot(p.xz,vec2(-axis.y,axis.x));
  vec2 uv=vec2(.53+wall*.63662,clamp(h*.174-.03,.019,.91));
  vec3 skyline=texture2D(garageWindows,uv,1.83).rgb;
  float windows=falloff(h-2.04,1.23,.33);
  float post=1.-.74*falloff(abs(fract((wallHit.x+wallHit.y)*.235)-.5),.026,.023);
  float level=windows*post;
  float warm=smoothstep(-1.,1.,eveningTint);
  vec3 skylight=mix(vec3(.37,.57,1.),vec3(1.,.59,.36),warm);
  vec3 horizon=mix(vec3(1.,.54,.38),vec3(1.,.41,.17),warm);
  float sun = lobe((h-1.92)*1.69);
  float upper = lobe((h-2.8)*1.12);
  vec3 lights=min(skyline,vec3(.62));
  vec3 twilight=skylight*(.042+.128*upper)+horizon*.17*sun+lights*vec3(.82,.56,.39);
  return twilight
   *level*(.58+1.27*edge);
}
vec3 negativeFill(vec3 original, float roll) {
  vec3 positive=max(original,vec3(0.));
  return positive / (1.+max(positive.r,max(positive.g,positive.b))*roll);
}
