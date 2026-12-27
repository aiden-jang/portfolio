import { traffic } from './traffic.js';
import { DataTexture, LinearFilter, MathUtils, Vector3, Vector4 } from 'three';

// Lit fixtures in the original 1672 × 941 panorama, from the left pier to the bridge.
const lamps = [
  [206, 707],
  [386, 708],
  [444, 694],
  [543, 708],
  [604, 708],
  [697, 708],
  [776, 707],
  [851, 707],
  [910, 707],
  [968, 704],
  [1082, 704],
  [1192, 683],
  [1236, 711],
  [1347, 698],
  [1462, 707],
];

export function quay(camera, frame) {
  const point = new Vector3();
  const piers = lamps.map(() => new Vector4());
  // Paint one narrow strip per frame instead of testing every lamp at every
  // water pixel. Red carries signed amber, green headlights and blue rear lights.
  const strip = new Uint8ClampedArray(1024 * 4);
  const reflection = new DataTexture(new Uint8Array(strip.buffer), 1024, 1);
  reflection.minFilter = reflection.magFilter = LinearFilter;
  function reflect(source, channel) {
    const center = source.z * 1024 - 0.5;
    for (let j = Math.ceil(center - 14); j <= center + 14; j++) {
      const d = 1 - Math.abs(j - center) / 14;
      strip[4 * j + channel] += 255 * d * d * source.w;
    }
  }
  const uniforms = {
    pierSpill: { value: reflection },
    illuminated: { value: true },
    pierLights: { value: piers },
    bridgeVisible: { value: false },
    radius: { value: 1 },
  };
  const lanes = traffic(project, reflect, uniforms);
  const entrance = new Vector4();
  let width, height;
  // Invert the skyline shader's cylindrical mapping. XY is the light on the
  // screen, Z its bearing in the water shader and W the change in radiance.
  function project(target, x, y) {
    const u = (x + 0.5) / 1672;
    const scale = 236.55 / 21.55;
    const azimuth = ((u - 0.482) * 19.12 * scale) / 215;
    const level = 1.24 + (1 - (y + 0.5) / 941 - 0.243) * 10.47 * scale;
    point
      .set(215 * Math.sin(azimuth), level, -215 * Math.cos(azimuth))
      .applyMatrix4(frame)
      .project(camera);
    return target.set(((1 + point.x) * width) / 2, ((1 + point.y) * height) / 2, u, 0);
  }
  function fit(w, h, span) {
    width = w;
    height = h;
    uniforms.radius.value = MathUtils.clamp((span * h) / 941, 0.79, 1.6);
    lamps.forEach(([x, y], i) => project(piers[i], x, y));
    uniforms.bridgeVisible.value = project(entrance, 1205, 677).x < width;
  }
  function update(t) {
    lanes.points.visible = uniforms.illuminated.value;
    if (!lanes.points.visible) return;
    strip.fill(0);
    for (let i = 0; i < strip.length; i += 4) strip[i] = 128;
    reflection.needsUpdate = true;
    for (const [i, lamp] of piers.entries()) {
      const phase = i * 17.37;
      const slow = Math.sin(phase + t * (0.91 + 0.17 * (i % 4)));
      const glimmer = Math.sin(phase * 7.1 + t * 3.4) * Math.sin(phase + t * 2.72);
      const dip = Math.max(0, Math.cos(phase * 3 + t * (0.49 + 0.035 * i))) ** 20;
      lamp.w = 0.08 + 0.14 * slow + 0.065 * glimmer - 0.27 * dip;
      reflect(lamp, 0);
    }
    lanes.update(t, width, height);
  }
  return { uniforms, fit, update, points: lanes.points };
}

export const quayUniforms = `
  #define PIER_COUNT ${lamps.length}
  uniform vec4 pierLights[PIER_COUNT];
  uniform float radius;
  uniform sampler2D pierSpill;
  uniform bool illuminated;
`;
