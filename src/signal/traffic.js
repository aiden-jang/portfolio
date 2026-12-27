import * as T from 'three';

// Stagger the gaps inside each lane. Vehicles keep their spacing all the
// way through the wrap, including the short groups and the empty stretches.
function lane(count, period, phase, bridge, away) {
  return Array.from({ length: count }, (_, i) => ({
    start: (i + 0.32 * Math.sin(i * 2.43 + phase) + 0.16 * Math.cos(i * 1.24)) / count + phase,
    brightness: 0.83 + 0.16 * Math.cos(i * 2.9 + phase),
    period,
    bridge,
    away,
  }));
}

const smooth = T.MathUtils.smoothstep;
const covered = [
  [258, 294],
  [380, 403],
  [439, 457],
  [579, 612],
  [762, 772],
  [826, 844],
  [1006, 1031],
  [1062, 1119],
  [1263, 1282],
  [1324, 1345],
  [1417, 1454],
];

function riverRoad(x) {
  // The road runs behind the foreground piers and the bridge approach.
  for (const [start, end] of covered) {
    if (x > start - 4 && x < end + 4) return smooth(Math.max(start - x, x - end), 0, 4);
  }
  return 1;
}

export function traffic(project, reflect, uniforms) {
  const fdrSpeed = 0.65;
  const cars = [
    ...lane(11, 20.8, 0.21, true, false),
    ...lane(10, 23.1, 0.47, true, true),
    ...lane(29, 55.4 / fdrSpeed, 0.13, false, false),
    ...lane(27, 61.7 / fdrSpeed, 0.72, false, true),
  ];
  const geometry = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(cars.length * 3), 3);
  const beams = new T.BufferAttribute(new Float32Array(cars.length * 3), 3);
  geometry.setAttribute('position', positions.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('beam', beams.setUsage(T.DynamicDrawUsage));
  const material = new T.ShaderMaterial({
    uniforms: { radius: uniforms.radius },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float radius;
      attribute vec3 beam;
      varying vec3 light;
      void main(){
        gl_Position=vec4(position.xy,0.,1.);
        gl_PointSize=16.*radius;
        light=beam;
      }`,
    fragmentShader: `
      varying vec3 light;
      void main(){
        vec2 d=(gl_PointCoord-.5)*16.;
        // The two beams merge at the far end. Along the FDR we see them side-on.
        vec2 axis=vec2(d.x,d.y+light.y*d.x);
        vec2 bulb=vec2(abs(axis.x)-light.x,axis.y);
        float halo=.165*exp(-dot(d,d)*.11);
        float hot=exp(-dot(bulb,bulb)*1.32);
        vec3 tint=light.z<0.?vec3(1.,.115,.038):vec3(.91,.94,1.);
        gl_FragColor=vec4(tint*(hot+halo)*abs(light.z),1.);
      }`,
  });
  const points = new T.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 2;
  const source = new T.Vector4();
  function update(t, width, height) {
    let n = 0;
    const fade = smooth(t, 0, 1.6);
    for (const car of cars) {
      const { bridge, away } = car;
      if (bridge && !uniforms.bridgeVisible.value) continue;
      const phase = (car.start + t / car.period) % 1;
      const progress = away ? 1 - phase : phase;
      const u = bridge ? progress / (1.78 - 0.78 * progress) : progress;
      // Follow the photographed deck through its shallow arch.
      const x = bridge ? 1205 + 341 * u : 112 + 1408 * u;
      const y = bridge
        ? 677 - 103 * u - 25 * u * (1 - u) + (away ? -1.8 : 1.1)
        : 701.6 - 4.1 * smooth(x, 500, 1200) + 0.74 * Math.sin(0.018 * x) + (away ? -1.7 : 1.1);
      project(source, x, y);
      if (source.x < -28 || source.x > width + 28) continue;
      const gate = bridge
        ? smooth(u, 0, 0.058) * smooth(1 - u, 0, 0.034)
        : riverRoad(x) * smooth(Math.min(u, 1 - u), 0, 0.025);
      if (!gate) continue;
      const power = car.brightness * gate * (bridge ? 0.53 + 0.53 * u : 0.68);
      positions.setXYZ(n, (2 * source.x) / width - 1, (2 * source.y) / height - 1, 0);
      beams.setXYZ(
        n,
        bridge ? 0.28 + 0.86 * u : 0.56,
        bridge ? (128 - 50 * u) / 341 : 0,
        (away ? -1 : 1) * power * fade,
      );
      source.w = power * (bridge ? 0.57 : 0.38);
      reflect(source, away ? 2 : 1);
      n++;
    }
    geometry.setDrawRange(0, n);
    positions.needsUpdate = beams.needsUpdate = true;
  }
  return { points, update };
}
