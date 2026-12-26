import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { detailScene, focusPass } from './finish.js';

import { createWideShots } from './wide.js';
const V = T.Vector3;
const clamp = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
function skyMap() {
  const w = 768,
    h = 384,
    data = new Float32Array(w * h * 4);
  let seed = 8401;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < h; j++) {
    const y = Math.sin((j / h - 0.5) * Math.PI);
    for (let i = 0; i < w; i++) {
      const u = i / w,
        idx = 4 * (j * w + i);
      const sky = smooth((y + 0.06) * 5);
      const horizon = Math.exp(-Math.pow((y - 0.084) / 0.081, 2));
      const dawn = horizon * (0.24 + 0.76 * Math.pow(Math.cos(u * 3.14 - 1.7), 2));
      const window = y > -0.025 && y < 0.1 && rand() > 0.94 ? rand() * 5.8 : 0;
      const edge = (c, r) => Math.exp(-Math.pow((u - c) / r, 4));
      const strip = (c, r) => Math.exp(-Math.pow((y - c) / r, 2));
      const key = strip(0.79, 0.053) * (edge(0.36, 0.105) * 2.1 + edge(0.83, 0.083) * 1.55);
      const line = strip(0.19, 0.018) * (edge(0.13, 0.08) + edge(0.66, 0.09)) * 5;
      data[idx] = 0.011 + 0.16 * sky + dawn * 2.5 + window + key * 0.68 + line;
      data[idx + 1] = 0.019 + 0.31 * sky + dawn * 1.19 + window * 0.63 + key * 0.87 + line * 0.74;
      data[idx + 2] = 0.034 + 0.74 * sky + dawn * 0.74 + window * 0.28 + key * 1.55 + line * 0.52;
      data[idx + 3] = 1;
    }
  }
  const env = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType);
  env.mapping = T.EquirectangularReflectionMapping;
  env.needsUpdate = true;
  return env;
}
export async function studio(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.autoClear = false;
  renderer.setClearColor(0, 0);
  const sky = skyMap();
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(sky).texture;
  pmrem.dispose();
  sky.dispose();
  const loader = new T.TextureLoader();
  const [gltf, city, river] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/ferrari-f120-f40.glb'),
    loader.loadAsync('/dusk/terrace.webp'),
    loader.loadAsync('/dusk/bank.webp'),
  ]);
  for (const map of [city, river]) {
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }
  const model = gltf.scene;

  const wide = createWideShots(renderer, model.clone(true), city, river, environment);
  const polished = detailScene(model, city, environment, true);
  const camera = new T.PerspectiveCamera(30, 1, 0.04, 80);
  const pass = focusPass();
  const target = new V(0.635, 0.654, -2.18);
  const start = new V(1.427, 0.757, -3.419);
  const finish = new V(1.216, 0.741, -3.353);
  const offset = new V();
  const up = new V(0, 1, 0);

  function draw(id, t, boxes, orbit) {
    if (id !== 4) return wide(id, t, boxes, orbit);
    renderer.setScissorTest(false);
    renderer.clear();
    // Keep the lamp close-up at cruising speed right through both cuts.
    const slide = t + 0.035 * t * (1 - t);
    for (const box of boxes) {
      const { phone, w, h } = box;
      offset.lerpVectors(start, finish, slide).sub(target);
      offset.applyAxisAngle(up, (orbit * Math.PI) / 180);
      const cx = phone ? mix(0.698, 0.658, slide) : mix(0.89, 0.866, slide);
      const cy = phone ? mix(0.779, 0.782, slide) : mix(0.706, 0.727, slide);
      camera.position.copy(target).add(offset);
      camera.lookAt(target);
      camera.aspect = w / h;
      camera.fov = (2 * Math.atan((phone ? 0.358 : 0.724) / (2 * camera.aspect)) * 180) / Math.PI;
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8] = 1 - 2 * cx;
      camera.projectionMatrix.elements[9] = 2 * cy - 1;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      camera.updateMatrixWorld();
      pass(renderer, polished, camera, box, offset.length(), 0.93, true);
    }
  }
  // WebKit can lose the displayed layer when a live WebGL canvas changes
  // orientation. Keep the renderer and camera, and present the new layout
  // through a fresh surface without reloading the model or restarting the film.
  let previousPhone;
  let display;
  return {
    draw(id, t, boxes, orbit) {
      const { phone, w, h } = boxes[0];
      if (previousPhone !== undefined && phone !== previousPhone && !display) {
        const layer = document.createElement('canvas');
        display = layer.getContext('2d', { alpha: false });
        if (display) {
          layer.setAttribute('aria-hidden', 'true');
          canvas.after(layer);
        }
      }
      previousPhone = phone;
      draw(id, t, boxes, orbit);
      if (display) {
        if (display.canvas.width !== w) display.canvas.width = w;
        if (display.canvas.height !== h) display.canvas.height = h;
        display.drawImage(canvas, 0, 0);
      }
    },
    dispose() {
      display?.canvas.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    },
    resize: (w, h) => renderer.setSize(w, h, false),
  };
}
