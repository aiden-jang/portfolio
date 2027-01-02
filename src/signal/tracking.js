import { saveSelection } from '../garagePage/modelHandoff';
import { cars } from './portfolio';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const mix = T.MathUtils.lerp;
const ease = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
const aim = new T.Vector3();

export async function loadCar(index, onProgress, selected) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const path = '/models/' + cars[index].model;
  const progress = (e) => {
    if (e.lengthComputable && e.loaded < e.total) onProgress(e.loaded / e.total);
  };
  const bytes = await new T.FileLoader().setResponseType('arraybuffer').loadAsync(path, progress);
  if (!selected()) return null;
  onProgress(1);
  saveSelection(path, bytes);
  const { scene } = await loader.parseAsync(bytes, '/models/');
  const bounds = new T.Box3().setFromObject(scene, true);
  const size = bounds.getSize(new T.Vector3());
  if (size.x > size.z) scene.rotation.y = Math.PI / 2;
  scene.scale.setScalar(4.5 / Math.max(size.x, size.z));
  bounds.setFromObject(scene, true);
  const center = bounds.getCenter(new T.Vector3());
  scene.position.set(-center.x, -bounds.min.y, -center.z);
  const shared = new Set();
  scene.traverse((mesh) => {
    if (!mesh.isMesh || shared.has(mesh.material)) return;
    const m = mesh.material;
    shared.add(m);
    if (m.emissive) m.emissiveIntensity *= 0.24;
    if (m.transmission) m.transmission = 0;
    if (m.isMeshStandardMaterial) {
      m.envMapIntensity = 0.85;
      m.metalness = Math.min(m.metalness, 0.78);
      if (m.roughness > 0.85) m.roughness = 0.73;
    }
  });
  return scene;
}

export function track(camera, box, state) {
  const { phone, w, h } = box;
  const { car, travel, match } = state;
  const aspect = w / h;
  const wide = Math.max(1, aspect / 2);
  const general = car === 0 ? match : 1;
  const depart = ease(travel, 0, 0.6);
  const framing = mix(general, 1, depart);
  const closeX = phone ? 0.57 : 0.768,
    closeY = phone ? 0.598 : 0.588;
  const composition = phone ? 0.5 : 0.645;
  const across = mix(closeX, composition, framing);
  const down = mix(closeY, phone ? 0.598 : 0.56, framing);
  const cx = mix(across, 0.5, ease(travel, 0.06, 0.76));
  const cy = mix(down, phone ? 0.695 : 0.721, ease(travel, 0.08, 0.92));
  // Move the eye and target on independent rails. The lens gently widens as the skyline enters.
  const pan = ease(travel, 0.03, 0.93);
  const angle = mix(2.635, 1.565, pan);
  const nearDistance = mix(1.46, 7.95, general);
  const distance = nearDistance * Math.pow(21.55 / nearDistance, travel);
  const pitch = mix(0.077, 0.112, framing);
  const elevation = mix(pitch, 0.032, travel);
  const compact = phone ? 0.39 : 0.76;
  const portrait = phone ? 0.636 : 0.904 * wide;
  const end = phone ? 0.335 : Math.min(0.95, 0.865 * wide);
  const focal = mix(mix(compact, portrait, framing), end, ease(travel, 0.4, 1));
  aim.set(0.635 * (1 - framing), mix(0.654, 0.554, framing), -2.18 * (1 - framing));
  camera.position
    .set(
      Math.sin(angle) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(angle) * Math.cos(elevation),
    )
    .multiplyScalar(distance)
    .add(aim);
  camera.lookAt(aim);
  camera.aspect = aspect;
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan(focal / (2 * aspect)));
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] = 1 - 2 * cx;
  camera.projectionMatrix.elements[9] = 2 * cy - 1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
  state.frame = {
    car,
    angle,
    elevation,
    distance,
    x: aim.x,
    height: aim.y,
    z: aim.z,
    cx,
    cy,
    focal,
  };
  return framing;
}
