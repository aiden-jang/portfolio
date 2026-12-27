import * as T from 'three';

// Coordinates are in metres in the F40's space.  The last mark is on the
// pressed prism plate, 6 mm underneath the curved transparent cover.
const V = T.Vector3;
const lamp = new V(0.72822, 0.65475, -2.16393);
const mount = new T.Euler(-0.039, Math.PI - 0.105, 0, 'YXZ');
const prism = new V(0.01388, -0.02432, 0.00339).applyEuler(mount).add(lamp);
const { lerp, clamp, smoothstep, degToRad, radToDeg } = T.MathUtils;
const aim = new V(),
  mark = new V(),
  eye = new V(),
  projected = new V();
const stations = [0, 0.133, 0.268, 0.405, 0.545, 0.662, 0.735, 0.835];

// Interpolate log distance so the speed of the edges in the frame stays
// controlled down to centimetres. Shared tangents carry velocity across stops.
function hermite(u, values) {
  let i = 0;
  while (i < stations.length - 2 && u > stations[i + 1]) ++i;
  const slope = (j) => (values[j + 1] - values[j]) / (stations[j + 1] - stations[j]);
  function tangent(k) {
    if (!k) return slope(k) * 0.56;
    if (k === stations.length - 1) return slope(k - 1);
    const a = slope(k - 1),
      b = slope(k);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }
  const gap = stations[i + 1] - stations[i];
  const x = clamp((u - stations[i]) / gap, 0, 1);
  return (
    lerp(values[i], values[i + 1], x * x * (3 - 2 * x)) +
    gap * x * (1 - x) * ((1 - x) * tangent(i) - x * tangent(i + 1))
  );
}

// A small symmetric shutter window blends adjacent tangents. It vanishes
// at both ends so the first frame is exactly the one already on-screen.
function rail(u, values) {
  const half = 0.049 * smoothstep(u, 0, 0.093) * (1 - smoothstep(u, 0.58, 0.703));
  if (half === 0) return hermite(u, values);
  return 0.6 * hermite(u, values) + 0.2 * (hermite(u - half, values) + hermite(u + half, values));
}

export function projectEye(camera, center, aspect, focal, cx, cy) {
  camera.lookAt(center);
  camera.aspect = aspect;
  camera.fov = radToDeg(2 * Math.atan(focal / (2 * aspect)));
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] = 1 - 2 * cx;
  camera.projectionMatrix.elements[9] = 2 * cy - 1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
}

// Second-shot keys are lamp-relative. The profile can push in directly.
// The head-on shot needs room to clear the nose, and the overhead view
// gradually trades height for distance as it comes down past the wing.
const paths = {
  side: {
    allowance: 0.032,
    radius: [6.08, 3.25, 1.36, 0.483],
    yaw: [82.2, 56.1, 29.1, 18.1],
    pitch: [2.63, 5.33, 4.52, 3.35],
    aim: [0.29, 0.709, 0.978],
    lift: 0.085,
  },
  lights: {
    allowance: 0.067,
    radius: [7.16, 4.33, 1.693, 0.545],
    yaw: [141.6, 78.7, 34.4, 19.2],
    pitch: [2.63, 5.31, 5.09, 3.68],
    aim: [0.18, 0.646, 0.962],
    lift: 0.106,
  },
  overhead: {
    allowance: 0.054,
    radius: [6.29, 3.67, 1.473, 0.49],
    yaw: [119.4, 68.2, 32.2, 18.7],
    pitch: [39.2, 20.7, 8.05, 4.07],
    aim: [0.236, 0.684, 0.973],
    lift: 0.053,
  },
  portrait: {
    allowance: 0.056,
    radius: [6.39, 3.87, 1.54, 0.512],
    yaw: [133.2, 75.4, 34.1, 19.1],
    pitch: [35.6, 18.9, 7.53, 3.93],
    aim: [0.222, 0.692, 0.969],
    lift: 0.053,
  },
};

// Each cut starts at the exact eye and principal point of the rendered film.
export function approach(camera, center, focal, cx, cy, id, box, pose) {
  const { w, h, phone } = box;
  const { t: elapsed, x, y } = pose;
  // The movie is fitted like a photographic print. Reconstruct that exact
  // off-axis crop at the viewport's aspect ratio, then converge normally
  // to the light. Projection width is proportional to 'focal' in this rig.
  if (box.source) {
    const { aspect, ox, oy } = box.source;
    const sx = Math.max(1, (aspect * h) / w),
      sy = Math.max(1, w / h / aspect);
    focal /= sx;
    cx = ox + (cx - ox) * sx;
    cy = oy + (cy - oy) * sy;
  }
  const path = phone && box.angle === 'overhead' ? paths.portrait : paths[box.angle] || paths.side;
  // Give the long sweep around the nose and the shoulder a little more of
  // the available travel. The final macro approach is common to all cuts.
  const allowance = [0.014, path.allowance, 0.054, 0.012, 0][id];
  const t =
    elapsed - allowance * smoothstep(elapsed, 0, 0.3) * (1 - smoothstep(elapsed, 0.3, 0.657));
  eye.copy(camera.position).sub(lamp);
  const r0 = eye.length();
  let yaw0 = radToDeg(Math.atan2(eye.x, -eye.z));
  // From straight ahead the right-hand lamp is slightly off the optical
  // axis. Unwrap its bearing to keep the arc on the visible side of the car.
  if (id === 1 && yaw0 < 0) yaw0 += 360;
  const pitch0 = radToDeg(Math.asin(eye.y / r0));
  const r = [
    [r0 * 0.684, 2.63, 1.18, 0.456],
    path.radius,
    [6.71, 4.08, 1.624, 0.535],
    [r0 * 0.94, 1.28, 0.837, 0.392],
    [r0 * 0.81, 0.793, 0.512, 0.298],
  ][id];
  const yawKeys = [
    [44.3, 36, 26.8, 18.4],
    path.yaw,
    [116.7, 71.2, 33.5, 19],
    [yaw0 * 0.62 + 9.7, yaw0 * 0.32 + 17.65, 23.1, 16.8],
    [yaw0 * 0.54 + 9.76, 20.2, 17.3, 15.8],
  ][id];
  const pitchKeys = [
    [3.65, 4.93, 4.12, 3.24],
    path.pitch,
    [2.77, 4.34, 4.9, 3.62],
    [19.7, 10.63, 5.63, 3.51],
    [4.11, 3.72, 3.44, 3.33],
  ][id];
  const aimKeys = [
    [0.265, 0.785, 0.986],
    path.aim,
    [0.172, 0.644, 0.969],
    [0.242, 0.789, 0.988],
    [0.326, 0.776, 0.989],
  ][id];
  const dist = Math.exp(rail(t, [r0, ...r, 0.141, 0.085, 0.064].map(Math.log)));
  const yaw = degToRad(rail(t, [yaw0, ...yawKeys, 13.91, 12.8, 12.13]));
  const pitch = degToRad(rail(t, [pitch0, ...pitchKeys, 3.18, 3.14, 3.08]));
  mark.lerpVectors(lamp, prism, smoothstep(t, 0.398, 0.642));
  camera.position
    .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
    .multiplyScalar(dist)
    .add(mark);
  const pull = rail(t, [0, ...aimKeys, 1, 1, 1, 1]);
  aim.lerpVectors(center, mark, pull);
  if (id === 1) {
    const shoulder = smoothstep(t, 0, 0.173) * (1 - smoothstep(t, 0.193, 0.391));
    aim.y += path.lift * shoulder;
  }
  const move = smoothstep(t, 0, 0.492);
  const fx = lerp(focal, phone ? 0.372 : 0.703, smoothstep(t, 0.04, 0.502));
  // Lead the rear corner slightly during the widest arc. In portrait the
  // skyline turns rapidly as the eye descends, so start that pan earlier.
  const lead =
    id !== 1
      ? 0
      : path === paths.portrait
        ? 0.132 * smoothstep(t, 0, 0.115) * (1 - smoothstep(t, 0.144, 0.301))
        : (path === paths.lights ? 0.061 : path === paths.overhead ? 0.046 : 0) *
          smoothstep(t, 0, 0.167) *
          (1 - smoothstep(t, 0.168, 0.342));
  const ax = lerp(cx, x, move) - lead;
  const ay = lerp(cy, y, move);
  camera.near = lerp(id === 4 ? 0.04 : 0.085, 0.007, smoothstep(t, 0.345, 0.604));
  projectEye(camera, aim, w / h, fx, ax, ay);
  // The solid reflector, behind the translucent pressed plate, writes depth.
  const focus = camera.position.distanceTo(aim) + 0.021 * smoothstep(t, 0.384, 0.599);
  projected.copy(prism).project(camera);
  return { focus, dist, x: (projected.x + 1) * 0.5, y: (1 - projected.y) * 0.5 };
}
