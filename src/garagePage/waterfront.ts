import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import type { Orbit } from '../garageStudio/state';

import { placeOrbit, type OrbitFrame } from '../garageStudio/optics';
type Pose = {
  x: number;
  z: number;
  angle: number;
  elevation: number;
  height: number;
  distance: number;
  cx: number;
  cy: number;
  focal: number;
};
const root = typeof document !== 'undefined' ? document.documentElement : undefined;
const plate = root ? document.querySelector<HTMLImageElement>('#waterfront-entry') : null;
const source: Pose | null = plate?.dataset.pose ? JSON.parse(plate.dataset.pose) : null;
const aim = new Vector3();
const { lerp, smoothstep, radToDeg, degToRad } = MathUtils;
let clock = 0;
let elapsed = 0;
let primed = false;
let scale = 1;
let done = !plate;

export function cancelArrival() {
  done = true;
  plate?.remove();
  plate?.removeAttribute('src');
  if (root) delete root.dataset.arriving;
}

// Both scenes normalize the scan to 4.5 m. Blend the lens in tangent space and
// the eye in cylindrical coordinates, so the move never passes through the car.
export function crossWaterfront(
  camera: PerspectiveCamera,
  end: OrbitFrame,
  orbit: Orbit,
  invalidate: () => void,
  ready: boolean,
  allowed: boolean,
) {
  if (done || !plate || !source || !root) return;
  const view = camera.view;
  if (!allowed || !view || !root.dataset.arriving) return cancelArrival();
  const now = performance.now();
  // The first studio draw can block on shader compilation. Keep that time out of the move.
  if (ready && !primed) {
    primed = true;
  } else if (ready && !clock) {
    clock = now;
    const transform = getComputedStyle(plate).transform;
    if (transform !== 'none') scale = new DOMMatrixReadOnly(transform).a;
    plate.style.transform = 'scale(' + scale + ')';
    root.dataset.arriving = source.distance < 3 ? 'lens' : 'room';
  }
  if (clock) {
    elapsed += Math.min(72, now - clock);
    clock = now;
  }
  const macro = source.distance < 3;
  const duration = macro ? 1920 : 1650;
  if (elapsed >= duration) return cancelArrival();
  if (macro && elapsed >= 1170 && root.dataset.arriving === 'lens') root.dataset.arriving = 'room';
  if (ready) invalidate();
  const u = smoothstep(elapsed, 180, duration);
  const pan = smoothstep(elapsed, 190, duration - 230);
  const turn = end.yaw - source.angle;
  const yaw = source.angle + Math.atan2(Math.sin(turn), Math.cos(turn)) * u;
  const radius = macro
    ? source.distance * Math.pow(end.radius / source.distance, u)
    : lerp(source.distance, end.radius, u);
  const lift = lerp(Math.sin(source.elevation) * source.distance, end.lift, u);
  aim.set(source.x, source.height, source.z).lerp(end.target, u);
  placeOrbit(camera, { yaw, lift, radius, target: aim, fov: end.fov });
  orbit.shownYaw = yaw;
  const focal = lerp(source.focal / scale, 2 * camera.aspect * Math.tan(degToRad(end.fov) / 2), u);
  camera.fov = radToDeg(2 * Math.atan(focal / (2 * camera.aspect)));
  const { fullWidth: w, fullHeight: h, offsetX: x, offsetY: y } = view;
  camera.setViewOffset(
    w,
    h,
    lerp((0.5 - source.cx) * w, x, pan),
    lerp((0.5 - source.cy) * h, y, pan),
    w,
    h,
  );
}
