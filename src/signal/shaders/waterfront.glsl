// Sample the existing waterfront panorama in world space. The skyline moves
// with the reflected ray while the nearer railing shifts with panel height.
vec3 waterfrontReflection(sampler2D panorama, vec3 ray, vec3 point, float blur) {
  float x = .5 + .452 * dot(ray.xz, vec2(.827, .512)) + .014 * point.z;
  float y = .254 + .56 * ray.y + .25 * (point.y - .697);
  vec3 cityLight = texture2D(panorama, vec2(x, clamp(y, .207, .917)), blur).rgb;
  vec3 sky = cityLight * vec3(.93, 1.04, 1.26)
           + vec3(.018, .044, .091) * smoothstep(.05, .48, ray.y);
  float rail = ray.y + .54 * (point.y - .60);
  vec3 view = mix(vec3(.009, .013, .021), sky, smoothstep(-.18, .018, rail));
  return view * (1. - .68 * exp(-abs(rail * 28.)))
       + vec3(.21, .151, .102) * exp(-abs((rail + .022) * 112.));
}
