import { approach, projectEye } from './approach.js';
import * as T from 'three';
const angle = T.MathUtils.degToRad;
const lerp = T.MathUtils.lerp;
const up = new T.Vector3(0, 1, 0);

const center = new T.Vector3();
const trackStart = new T.Vector3();
const trackEnd = new T.Vector3();

export function framing(camera, t, phone, id, aspect, orbit, box, pose) {
  const isRiver = id === 5;
  // Cut while travelling. Slightly bias the push-ins to balance perspective
  // magnification near the car. The waterfront pullback tracks linearly.
  const progress = isRiver ? t : t + 0.035 * t * (1 - t);
  let cx, cy, focal;
  if (id === 1) {
    if (box.angle === 'lights') {
      // A centered push down the axis of the pop-ups.
      trackStart.set(0, 0.474, 6.98);
      trackEnd.set(0, 0.572, 5.94);
      center.set(0, 0.531, 0.03);
      cx = 0.5;
      cy = 0.619;
      focal = phone ? 0.567 : Math.max(0.735, 0.41 * aspect);
    } else if (box.angle === 'overhead') {
      // On the vertical frame look along the roof. On a wide frame cross it.
      if (phone) {
        trackStart.set(1.44, 6.71, 3.34);
        trackEnd.set(1.12, 6.36, 2.74);
      } else {
        trackStart.set(3.76, 6.52, 2.35);
        trackEnd.set(3.32, 6.72, 1.52);
      }
      center.set(0, 0.56, 0);
      cx = phone ? lerp(0.532, 0.497, progress) : lerp(0.646, 0.623, progress);
      cy = phone ? lerp(0.62, 0.596, progress) : lerp(0.554, 0.525, progress);
      focal = phone ? Math.max(0.554, 1.086 * aspect) : Math.max(1.075, 0.59 * aspect);
    } else {
      // Traverse from just behind the hip to just ahead of the front axle.
      trackStart.set(9.52, 0.61, -1.07);
      trackEnd.set(9.18, 0.492, 0.92);
      center.set(0, 0.555, 0);
      cx = phone ? lerp(0.513, 0.485, progress) : lerp(0.648, 0.609, progress);
      cy = phone ? 0.645 : 0.637;
      focal = phone ? 0.565 : 0.795;
    }
  } else if (id === 2) {
    trackStart.set(5.15, 0.672, 6.1);
    trackEnd.set(5.43, 0.792, 5.52);
    center.set(0, 0.517, 0.014);
    cx = phone ? lerp(0.553, 0.533, progress) : lerp(0.65, 0.626, progress);
    cy = phone ? 0.655 : 0.643;
    focal = phone ? 0.646 : 0.822;
  } else if (id === 3) {
    trackStart.set(1.6, 1.297, -3.53);
    trackEnd.set(1.26, 1.407, -3.42);
    center.set(0.24, 0.99, -1.72);
    cx = phone ? lerp(0.66, 0.54, progress) : lerp(0.59, 0.51, progress);
    cy = phone ? 0.47 : 0.46;
    focal = phone ? 0.553 : 1.04;
  } else if (!isRiver) {
    trackStart.set(9.28 * Math.sin(angle(40.5)), 1.033, -9.28 * Math.cos(angle(40.5)));
    trackEnd.set(8.42 * Math.sin(angle(36.5)), 0.89, -8.42 * Math.cos(angle(36.5)));
    center.set(0, 0.54, 0);
    cx = phone ? lerp(0.455, 0.422, progress) : lerp(0.578, 0.54, progress);
    cy = phone ? 0.647 : lerp(0.626, 0.617, progress);
    focal = phone ? 0.535 : 0.665;
  } else {
    trackStart.set(20.31, 1.18, 0.62);
    trackEnd.set(22.79, 1.304, -0.62);
    center.set(0, 0.55, 0);
    cx = phone ? lerp(0.598, 0.491, progress) : lerp(0.51, 0.464, progress);
    cy = phone ? 0.723 : 0.742;
    focal = phone ? 0.335 : 0.864;
  }
  camera.position.lerpVectors(trackStart, trackEnd, progress);
  camera.position
    .sub(center)
    .applyAxisAngle(up, angle(isRiver ? T.MathUtils.clamp(orbit, -1.8, 1.8) : orbit))
    .add(center);
  if (pose) return approach(camera, center, focal, cx, cy, id, box, pose);
  camera.near = 0.085;
  projectEye(camera, center, aspect, focal, cx, cy);
  return { focus: camera.position.distanceTo(center) };
}
