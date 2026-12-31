import { offerFerrari } from './prepareGarage.js';
import { checkpoint, stagedMotion, progressiveLoading } from './pacing.js';
import { buffered, fixedSurfaces } from './surface.js';
import { takeModel, modelPath } from './opening.js';
import { heroGrade, sharePrograms } from './scene.js';
import * as T from 'three';
import { approach, projectEye } from './approach.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { detailScene, focusPass } from './finish.js';

import { createWideShots } from './wide.js';
const V = T.Vector3;
const mix = (a, b, u) => a + (b - a) * u;
import { bakedSky } from './sky.js';
export async function studio(canvas, onAssetsReady) {
  const buildRenderer = () =>
    new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: !buffered,
      powerPreference: 'high-performance',
    });
  const initial = progressiveLoading ? null : buildRenderer();

  const loader = new T.TextureLoader();
  const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const modelSource = takeModel();
  const [gltf, city, river, environment, renderer] = await Promise.all([
    Promise.resolve(modelSource).then(async (bytes) => {
      if (stagedMotion) await checkpoint();
      const source =
        bytes ?? (await new T.FileLoader().setResponseType('arraybuffer').loadAsync(modelPath));
      offerFerrari(modelPath, source);
      return gltfLoader.parseAsync(source, new URL('.', location.href).href);
    }),
    loader.loadAsync('/dusk/terrace.webp'),
    loader.loadAsync('/dusk/bank.webp'),
    bakedSky(T),
    // Let the decoder and texture requests get underway before context creation.
    initial ?? checkpoint().then(buildRenderer),
  ]);
  // The globe can download while the car's materials compile.
  onAssetsReady?.();
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setClearColor(0, 0);
  if (stagedMotion) await checkpoint();
  for (const map of [city, river]) {
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }
  const model = gltf.scene;
  // Empty specular extensions encode the standard dielectric response.
  // Keep all maps, surface properties and the explicit glass clearcoat.
  model.traverse((part) => {
    if (!part.isMesh) return;
    const m = part.material;
    if (
      m.isMeshPhysicalMaterial &&
      !m.clearcoat &&
      !m.transmission &&
      !m.sheen &&
      !m.iridescence &&
      m.ior === 1.5 &&
      m.specularIntensity === 1
    ) {
      const plain = new T.MeshStandardMaterial();
      T.MeshStandardMaterial.prototype.copy.call(plain, m);
      part.material = plain;
    }
  });

  // WebKit can lose the color image when resolving the multisampled focus target.
  // Render straight into the lens texture there, as on touch devices.
  const samples =
    !fixedSurfaces && matchMedia('(pointer: fine)').matches && !navigator.maxTouchPoints
      ? Math.min(4, renderer.capabilities.maxSamples)
      : 0;
  const passes = [focusPass(samples), focusPass(samples)];
  // The two close-ups never overlap. Reuse the depth texture and mip chain at the cut.
  const wide = createWideShots(
    renderer,
    model.clone(true),
    city,
    river,
    environment,
    stagedMotion ? passes : undefined,
  );
  let polished;
  function closeUp() {
    if (!polished) {
      polished = detailScene(model, city, environment, true);
      sharePrograms(polished);
      polished.updateMatrixWorld(true);
      polished.matrixWorldAutoUpdate = false;
    }
    return polished;
  }
  const camera = new T.PerspectiveCamera(30, 1, 0.04, 80);
  const target = new V(0.635, 0.654, -2.18);
  const start = new V(1.427, 0.757, -3.419);
  const finish = new V(1.216, 0.741, -3.353);
  const offset = new V();
  const up = new V(0, 1, 0);

  function draw(id, t, boxes, orbit, pose = null) {
    heroGrade.value = 1 - T.MathUtils.smoothstep(pose?.t ?? 0, 0.24, 0.63);
    if (id !== 4) return wide.renderWide(id, t, boxes, orbit, pose);
    closeUp();
    renderer.setScissorTest(false);
    // Keep the lamp close-up at cruising speed right through both cuts.
    const slide = t + 0.035 * t * (1 - t);
    for (const box of boxes) {
      const { phone, w, h } = box;
      offset.lerpVectors(start, finish, slide).sub(target);
      offset.applyAxisAngle(up, (orbit * Math.PI) / 180);
      const cx = phone ? mix(0.698, 0.658, slide) : mix(0.89, 0.866, slide);
      const cy = phone ? mix(0.779, 0.782, slide) : mix(0.706, 0.727, slide);
      camera.position.copy(target).add(offset);
      const focal = phone ? 0.358 : 0.724;
      if (pose) {
        const frame = approach(camera, target, focal, cx, cy, id, box, pose);
        passes[Number(phone)](renderer, polished, camera, box, frame.focus, 0.93, true, 1, pose.t);
        return frame;
      }
      camera.near = 0.04;
      projectEye(camera, target, w / h, focal, cx, cy);
      passes[Number(phone)](
        renderer,
        polished,
        camera,
        box,
        offset.length(),
        box.current ? 1 : 0.93,
        !box.current,
      );
    }
  }
  let macroTask;
  function prepareMacro() {
    if (macroTask) return macroTask;
    const visible = new T.Group(),
      scene = closeUp();
    scene.traverseVisible((o) => {
      if (o.isMesh || o.isSprite) visible.children.push(o);
    });
    return (macroTask = renderer.compileAsync(visible, camera, scene));
  }
  if (stagedMotion) await checkpoint();
  const wideReady = wide.prepare();
  if (progressiveLoading && renderer.extensions.has('KHR_parallel_shader_compile')) {
    // Issue all program links together. Never draw an unprepared close-up over the film.
    await Promise.all([wideReady, prepareMacro(), passes[0].compile(renderer, camera)]);
  } else await wideReady;
  return {
    draw,
    prepareMacro,
    reserveFocus: (phone, w, h) => passes[Number(phone)].reserve(renderer, w, h),
    riverReady: wide.riverReady,
    finale: wide.finale,
    rest: wide.rest,
    resize: (w, h) => renderer.setSize(w, h, false),
  };
}
