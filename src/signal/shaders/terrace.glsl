// The terrace plate starts just above the parapet at v=.51. A reflected
// direction samples the distant skyline; only the near wall has strong parallax.
vec3 terraceLight(sampler2D cityMap, vec3 ray, vec3 point, float blur) {
  vec2 aim = ray.xz + point.xz * .082;
  float u = .54 + .43 * dot(aim, vec2(.82,.56));
  float horizon = ray.y + .29 * (point.y - .65);
  float v = clamp(.57 + .40 * horizon, .506, .99);
  vec3 view = texture2D(cityMap, vec2(u, v), blur).rgb;
  float sky = smoothstep(.12, .54, horizon);
  float windows = smoothstep(.064,.47,view.r) * (1.-smoothstep(.56,.68,v));
  view *= mix(vec3(1.,.97,1.05), vec3(.56,.74,1.13),sky);
  view += view * windows * vec3(1.84,1.55,1.23);
  view += vec3(.018,.045,.106) * sky;

  float wall = ray.y + .58 * (point.y - .63);
  float ledge = exp(-abs(wall + .048) * 113.);
  vec3 parapet = vec3(.004,.007,.015) * (.63 + .55 * max(0.,ray.y+1.));
  return mix(parapet, view, smoothstep(-.095,-.016,wall))
       + vec3(.20,.167,.159) * ledge;
}
