import { preview, safari } from './pacing.js';
import { makeCar } from './car.js';
import { framing } from './framing.js';
import { heroGrade, sharePrograms } from './scene.js';
import { track } from './tracking.js';
import * as T from 'three';
import { focusPass } from './finish.js';
import { frontOptics } from './rosso.js';
import { locationSet } from './location.js';
import { fitLights, aimLights, prepareCar } from './waterfrontLights.js';
const angle = T.MathUtils.degToRad;
const lerp = T.MathUtils.lerp;
const point = new T.Vector3();
function streak(target, side, camera, front) {
  const x = side * (front ? 0.678 : 0.639),
    z = front ? 1.756 : -2.18;
  point.set(x, 0, z).project(camera);
  target.set((point.x + 1) * 0.5, (point.y + 1) * 0.5, 0, 0);
  point.set(x, -0.654, z).project(camera);
  target.z = (point.x + 1) * 0.5;
  target.w = (point.y + 1) * 0.5;
}

export function createWideShots(
  renderer,
  model,
  city,
  river,
  environment,
  focus = [focusPass(), focusPass()],
) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.085, 420);
  const mirror = new T.PerspectiveCamera();
  const maps = [new T.WebGLRenderTarget(), new T.WebGLRenderTarget()];
  const rooftop = locationSet(false, city, river);
  const waterfront = locationSet(true, river);

  const fresh = makeCar(model, city, true, river);
  const { group: headlamps, flare } = frontOptics(fresh.paint.uniforms.profile);
  aimLights(rooftop.uniforms, 0);
  // Reuse two point lights for every shot. At the waterfront they stay at the
  // rear while the front optics and pavement supply the headlight glow.
  const lights = fresh.car.children.filter((o) => o.isPointLight);
  const rear = lights.map((o) => o.clone());
  const front = headlamps.children.filter((o) => o.isPointLight);
  for (const lamp of front) headlamps.remove(lamp);
  const reflections = new T.Group();
  fitLights(reflections, 0);
  fresh.car.add(headlamps, reflections);
  reflections.visible = false;
  function lightCar(back, nose, atWaterfront = false) {
    fresh.tail(back);
    headlamps.visible = nose || atWaterfront;
    flare.opacity = atWaterfront ? 0.68 : fresh.paint.uniforms.profile.value === 7 ? 0.09 : 0.23;
    reflections.visible = atWaterfront;
    for (let i = 0; i < lights.length; i++) {
      const lamp = lights[i],
        source = (nose ? front : rear)[i];
      lamp.position.copy(source.position);
      lamp.updateMatrixWorld();
      lamp.color.copy(source.color);
      lamp.distance = source.distance;
      lamp.intensity = nose || back ? source.intensity : 0;
    }
  }
  scene.environment = environment;
  const key = new T.DirectionalLight(0xffcfb4, 0.42);
  key.position.set(2, 5, 4);
  const sky = new T.DirectionalLight(0x93b3ff, 1.02);
  sky.position.set(-3, 3, 2);
  const low = new T.DirectionalLight(0xff9669, 0.19);
  low.position.set(1, 0.3, -5);
  const ambient = new T.HemisphereLight(0xa0baff, 0x361a25, 0.13);
  scene.add(fresh.car, rooftop.set, waterfront.set, key, sky, low, ambient);

  // Only the camera, lamp positions, backdrop orientation and selected car
  // change. Reuse all other world transforms in the mirror and main passes.
  scene.updateMatrixWorld(true);
  scene.matrixWorldAutoUpdate = false;
  sharePrograms(scene);
  function reflection(rect, frontLamps, post) {
    const map = maps[Number(rect.phone)];
    const density = 0.35;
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
    streak(u.leftStreak.value, 1, camera, frontLamps);
    streak(u.rightStreak.value, -1, camera, frontLamps);
  }
  const railing = waterfront.set.getObjectByName('railing');
  const apron = waterfront.set.getObjectByName('apron');
  const variant =
    import.meta.env.MODE === 'production'
      ? 'night-plus'
      : safari && new URLSearchParams(location.search).get('contact');
  const animated = variant === 'river' || variant === 'night' || variant === 'night-plus';
  const rigs = new WeakMap();
  let alternate, harbor, pending, loading;
  function prepareHarbor() {
    loading ??= import('./harbor.js')
      .then(async ({ atAnchor }) => {
        harbor = await atAnchor(renderer, scene, camera, waterfront, variant);
      })
      .catch((error) => {
        loading = null;
        console.warn('Keeping the still waterfront', error);
      });
    return loading;
  }
  function rest() {
    if (!pending) return;
    pending = null;
    harbor?.stop();
  }
  async function settle({ w, h }) {
    const ticket = (pending = {});
    try {
      if (!harbor) await prepareHarbor();
      if (ticket !== pending || !harbor) return;
      harbor.play(w, h);
    } catch (error) {
      if (ticket !== pending) return;
      rest();
      console.warn('Keeping the still waterfront', error);
    }
  }
  function finale(box, state, warming = false) {
    heroGrade.value = 0;
    rest();
    const { w, h } = box;
    camera.near = 0.085;
    const framing = track(camera, box, state);
    const ferrari = state.car === 0;
    const reverse = camera.position.x < -0.5;
    railing.visible = !reverse;
    apron.visible = reverse;
    const { model, car } = state;
    if (model && !rigs.has(model)) {
      const rig = prepareCar(model, car, river);
      sharePrograms(rig);
      rigs.set(model, rig);
    }
    const next = rigs.get(model);
    if (alternate !== next) {
      if (alternate) scene.remove(alternate);
      alternate = next;
      if (alternate) {
        scene.add(alternate);
        alternate.updateMatrixWorld(true);
      }
    }
    if (alternate) alternate.visible = !ferrari;

    fresh.car.visible = ferrari;
    fresh.lenses.visible = true;
    lightCar(true, false, ferrari);
    aimLights(waterfront.uniforms, state.car);
    fresh.paint.uniforms.city.value = river;
    fresh.paint.uniforms.profile.value = 5;

    fresh.halo.opacity = 0.17 + 0.31 * framing;
    rooftop.set.visible = false;
    waterfront.set.visible = true;
    // Carry the river phase through a reverse scroll instead of restarting its waves.
    waterfront.uniforms.time.value = state.travel * 6 + (harbor ? harbor.time.value - 6 : 0);
    scene.environmentIntensity = ferrari ? 0.15 + 0.067 * framing : 0.43;
    sky.intensity = 0.77 + 0.25 * framing;
    low.intensity = 0.21;
    key.intensity = ferrari ? 0.31 + 0.22 * framing : 0.94;
    renderer.setRenderTarget(null);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    renderer.clear();
    renderer.render(scene, camera);
    // Start the download on the first real Garage frame, never during hero warmup.
    if (safari && animated && !warming) {
      if (state.travel === 1) void settle(box);
      else if (!loading) void prepareHarbor();
    }
    if (ferrari && state.travel === 0 && state.match === 0) {
      point.set(0.55142, 0.6511, -2.18086).project(camera);
      return { x: (point.x + 1) / 2, y: (1 - point.y) / 2 };
    }
  }
  function renderWide(id, t, boxes, orbit, pose) {
    rest();
    if (alternate) alternate.visible = false;
    low.intensity = 0.19;
    const isRiver = id === 5;
    fresh.paint.uniforms.city.value = isRiver ? river : city;
    if (isRiver) aimLights(waterfront.uniforms, 0);
    const insert = id === 3;
    const angleName = boxes[0].angle;
    const frontYaw = angleName === 'lights' ? 0 : angleName === 'overhead' ? 53 : 90;
    const yaw = id === 2 ? 42 : id === 1 ? frontYaw : 141.5;
    if (rooftop.set.rotation.y !== angle(yaw)) {
      rooftop.set.rotation.y = angle(yaw);
      rooftop.set.updateMatrixWorld(true);
      rooftop.uniforms.localFrame.value.copy(rooftop.set.matrixWorld).invert();
    }
    rooftop.set.visible = !isRiver;
    waterfront.set.visible = isRiver;
    waterfront.uniforms.time.value = 7 * t;
    renderer.setRenderTarget(null);
    renderer.setScissorTest(false);
    // The focus pass writes every pixel of the viewport.
    if (!insert && (!pose || pose.t <= 0.096)) renderer.clear();
    for (const box of boxes) {
      const { phone, x, y, w, h } = box;
      const frame = framing(camera, t, phone, id, box.source?.aspect || w / h, orbit, box, pose);
      const p = pose?.t || 0;
      const close = T.MathUtils.smoothstep(p, 0.125, 0.505);

      fresh.car.visible = true;
      // The body occludes the rear optics in both front views.
      fresh.lenses.visible = !!pose || !(id === 2 || box.angle === 'lights');
      const lampsOn = id === 1 && box.angle === 'lights';
      const profile = id !== 1 ? id : lampsOn ? 6 : box.angle === 'overhead' ? 7 : 1;
      fresh.paint.uniforms.profile.value = profile;
      const frontLamps = profile === 2 || profile === 6 || profile === 7;
      lightCar(id === 0 || id === 3, frontLamps);
      fresh.halo.opacity =
        (id === 3 ? 0.14 : isRiver ? 0 : 0.37) * (1 - T.MathUtils.smoothstep(p, 0.125, 0.435));
      const grade = heroGrade.value;
      if (id === 0 || id === 3) fresh.halo.opacity *= 1 + grade * 0.74;
      if (frontLamps) flare.opacity *= 1 + grade * 1.04;
      scene.environmentIntensity = (profile === 7 ? 0.21 : 0.188) * (1 - 0.12 * grade);
      key.intensity = (id === 2 ? 0.77 : 0.455) * (1 + 0.29 * grade);
      sky.intensity = (id === 1 ? 0.94 : 0.795) * (1 + 0.14 * grade);
      rooftop.uniforms.revised.value = 1;
      rooftop.uniforms.profile.value = profile;
      if (pose) {
        scene.environmentIntensity = lerp(scene.environmentIntensity, 0.114, close);
        sky.intensity = lerp(sky.intensity, 0.78, close);
        key.intensity = lerp(key.intensity, 0.305, close);
        low.intensity = lerp(low.intensity, 0.11, close);
        // At macro distance the apron is entirely outside the frustum.
        const depth = insert ? 1 : T.MathUtils.smoothstep(p, 0.096, 0.342);
        if (p < (phone ? 0.452 : 0.327)) reflection(box, frontLamps, depth > 0);
        if (depth > 0) {
          const aperture = lerp(id === 1 ? 0.42 : id === 3 ? 0.54 : 0.3, 0.95, close);
          focus[Number(phone)](renderer, scene, camera, box, frame.focus, aperture, true, depth, p);
        } else {
          renderer.setViewport(x, y, w, h);
          renderer.render(scene, camera);
        }
        return frame;
      }
      if (!isRiver) reflection(box, frontLamps, insert);
      if (insert) {
        focus[Number(phone)](renderer, scene, camera, box, frame.focus, 0.54, true);
        continue;
      }
      renderer.setViewport(x, y, w, h);
      renderer.setScissor(x, y, w, h);
      renderer.setScissorTest(true);
      renderer.render(scene, camera);
      renderer.setScissorTest(false);
    }
  }
  function prepare() {
    // Reference only drawable surfaces without changing the scene graph.
    const list = new T.Group();
    const roots = [fresh.car, rooftop.set];
    if (preview) roots.push(waterfront.set);
    for (const root of roots) {
      root.traverse((o) => {
        if (!o.visible || !(o.isMesh || o.isSprite)) return;
        list.children.push(o);
      });
    }
    return renderer.compileAsync(list, camera, scene);
  }
  return { renderWide, finale, prepare, rest, riverReady: waterfront.background.ready };
}
