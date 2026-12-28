// The buildings sit above the parapet at v=.51 in the rooftop photograph.
// Keep the skyline distant and let the near wall shift with panel height.
vec3 terraceLight(sampler2D cityMap, vec3 ray, vec3 point, float blur) {
  float u = .53 + dot(ray.xz, vec2(.32, .224)) + .025 * point.z - .013 * point.x;
  float horizon = ray.y + .27 * (point.y - .65);
  float v = clamp(.56 + .64 * horizon, .506, .985);
  vec3 light = texture2D(cityMap, vec2(u, v), blur).rgb;
  float sky = smoothstep(.13, .46, horizon);
  light *= mix(vec3(1., .96, 1.02), vec3(.54, .73, 1.12), sky);
  light += vec3(.022, .054, .104) * sky;
  float wall = ray.y + .47 * (point.y - .68);
  float edge = exp(-abs(wall + .056) * 92.);
  return mix(vec3(.004, .006, .012), light, smoothstep(-.11, -.015, wall))
       + vec3(.24, .164, .138) * edge;
}
