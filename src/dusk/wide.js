import * as T from 'three';
import { makeCar } from './body.js';
import { focusPass } from './finish.js';
import { frontOptics } from './rosso.js';
import { locationSet } from './location.js';
const angle = T.MathUtils.degToRad;
const lerp = T.MathUtils.lerp;
const up = new T.Vector3(0, 1, 0);
const point = new T.Vector3();
const center = new T.Vector3();
const trackStart = new T.Vector3();
const trackEnd = new T.Vector3();

function framing(camera, t, phone, id, aspect, orbit) {
  const isRiver = id === 5;
  // Cut while travelling. Slightly bias the push-ins to balance perspective
  // magnification near the car. The waterfront pullback tracks linearly.
  const progress = isRiver ? t : t + 0.035 * t * (1 - t);
  let cx, cy, focal;
  if (id === 1) {
    // The centre-lock stays sharp as we track across the rear wheel.
    trackStart.set(2.44, 0.407, -2.4);
    trackEnd.set(2.35, 0.492, -1.92);
    center.set(0.947, 0.4, -1.31);
    cx = phone ? lerp(0.58, 0.44, progress) : lerp(0.63, 0.51, progress);
    cy = phone ? 0.56 : 0.535;
    focal = phone ? 0.502 : 0.883;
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
  camera.lookAt(center);
  camera.aspect = aspect;
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan(focal / (2 * aspect)));
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] = 1 - 2 * cx;
  camera.projectionMatrix.elements[9] = 2 * cy - 1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
  return camera.position.distanceTo(center);
}

function streak(target, side, camera, front) {
  const x = side * (front ? 0.678 : 0.639),
    z = front ? 1.756 : -2.18;
  point.set(x, 0, z).project(camera);
  target.set((point.x + 1) * 0.5, (point.y + 1) * 0.5, 0, 0);
  point.set(x, -0.654, z).project(camera);
  target.z = (point.x + 1) * 0.5;
  target.w = (point.y + 1) * 0.5;
}

export function createWideShots(renderer, model, city, river, environment) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.085, 420);
  const mirror = new T.PerspectiveCamera();
  const maps = [new T.WebGLRenderTarget(1, 1), new T.WebGLRenderTarget(1, 1)];
  const rooftop = locationSet(false, city);
  const waterfront = locationSet(true, river);

  const fresh = makeCar(model, city, true);
  const focus = focusPass();
  const headlamps = frontOptics();
  fresh.car.add(headlamps);
  scene.environment = environment;
  const key = new T.DirectionalLight(0xffcfb4, 0.42);
  key.position.set(2, 5, 4);
  const sky = new T.DirectionalLight(0x93b3ff, 1.02);
  sky.position.set(-3, 3, 2);
  const low = new T.DirectionalLight(0xff9669, 0.19);
  low.position.set(1, 0.3, -5);
  const ambient = new T.HemisphereLight(0xa0baff, 0x361a25, 0.13);
  scene.add(fresh.car, rooftop.set, waterfront.set, key, sky, low, ambient);

  function reflection(rect, id, post) {
    const map = maps[Number(rect.phone)];
    const density = 0.56;
    map.setSize(Math.ceil(density * rect.w), Math.ceil(density * rect.h));
    // Reflect the eye and its pitch below y=0. The same parked model is rendered twice.
    mirror.copy(camera);
    mirror.position.y *= -1;
    mirror.quaternion.x *= -1;
    mirror.quaternion.z *= -1;
    mirror.projectionMatrix.elements[9] *= -1;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    mirror.updateMatrixWorld();
    rooftop.set.visible = false;
    renderer.setRenderTarget(map);
    renderer.clear();
    renderer.render(scene, mirror);
    renderer.setRenderTarget(null);
    rooftop.set.visible = true;
    const u = rooftop.uniforms;
    u.reflection.value = map.texture;
    u.pixel.value.set(1 / rect.w, 1 / rect.h);
    u.region.value.set(post ? 0 : rect.x, post ? 0 : rect.y, rect.w, rect.h);
    streak(u.leftStreak.value, 1, camera, id === 2);
    streak(u.rightStreak.value, -1, camera, id === 2);
  }
  return function renderWide(id, t, boxes, orbit) {
    const isRiver = id === 5;
    const insert = id === 1 || id === 3;
    const yaw = id === 2 ? 42 : id === 1 ? 112 : 141.5;
    rooftop.set.rotation.y = angle(yaw);
    rooftop.set.updateMatrixWorld(true);
    rooftop.uniforms.localFrame.value.copy(rooftop.set.matrixWorld).invert();
    rooftop.set.visible = !isRiver;
    waterfront.set.visible = isRiver;
    waterfront.uniforms.time.value = 7 * t;
    renderer.setRenderTarget(null);
    renderer.setScissorTest(false);
    renderer.clear();
    for (const box of boxes) {
      const { phone, x, y, w, h } = box;

      const rig = fresh;
      const position = framing(camera, t, phone, id, w / h, orbit);

      fresh.paint.uniforms.profile.value = id;
      rig.lamps.visible = id === 0 || id === 3;
      headlamps.visible = id === 2;
      rig.halo.opacity = id === 3 ? 0.28 : isRiver ? 0 : 0.92;
      scene.environmentIntensity = id === 1 ? 0.3 : 0.216;
      key.intensity = id === 2 ? 0.81 : 0.52;
      sky.intensity = id === 1 ? 1.22 : 0.88;
      rooftop.uniforms.revised.value = 1;
      rooftop.uniforms.profile.value = id;
      if (!isRiver) reflection(box, id, insert);
      if (insert) {
        focus(renderer, scene, camera, box, position, id === 1 ? 0.42 : 0.54, true);
        continue;
      }
      renderer.setViewport(x, y, w, h);
      renderer.setScissor(x, y, w, h);
      renderer.setScissorTest(true);
      renderer.render(scene, camera);
      renderer.setScissorTest(false);
    }
  };
}
