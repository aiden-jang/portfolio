import { Box3, MathUtils, Vector3, type Object3D } from 'three';
import { CARS } from '../config';

const fallback = new Box3(new Vector3(-1, 0, -2.25), new Vector3(1, 1.2, 2.25));
const modelBoxes = new WeakMap<Object3D, Box3>();
const parts = new WeakMap<Object3D, Box3>();

// Follow the moving door tips without changing the saved orbit or pinch zoom.
export function frameCountach(at: Vector3, lift: number, portrait: boolean, yaw: number) {
  if (!portrait) at.y += lift * 0.31;
  return portrait ? 1.02 + 0.16 * Math.sin(yaw) ** 4 + 0.025 * lift : 1 + 0.12 * lift;
}

export function localBounds(model: Object3D | null) {
  if (!model) return fallback;
  if (!modelBoxes.has(model)) modelBoxes.set(model, new Box3().setFromObject(model, true));
  return modelBoxes.get(model) ?? fallback;
}

export function detailBounds(model: Object3D | null, id: number, bounds: Box3) {
  if (id === 10)
    return new Box3(
      new Vector3(-0.89, 0.24, bounds.max.z - 0.8),
      new Vector3(0.89, 0.92, bounds.max.z + 0.1),
    );
  if (model && !parts.has(model)) {
    const wing = CARS[id].drs?.node;
    const node = wing ? model.getObjectByName(wing) : null;
    const measured = node ? new Box3().setFromObject(node, true) : null;
    if (measured && !measured.isEmpty()) {
      measured.expandByVector(new Vector3(0.23, 0.22, 0.24));
      parts.set(model, measured);
    }
  }
  return (
    (model && parts.get(model)) ||
    new Box3(new Vector3(-0.8, 0.58, bounds.min.z), new Vector3(0.8, 1.22, bounds.min.z + 0.65))
  );
}

export function fitDistance(
  bounds: Box3,
  target: Vector3,
  yaw: number,
  pitch: number,
  fov: number,
  aspect: number,
  crop: number,
  margin: number,
) {
  const t = Math.tan(MathUtils.degToRad(fov / 2));
  const h = t * Math.min(aspect, crop) * margin;
  const v = t * Math.min(1, aspect / crop) * margin;
  const sx = Math.sin(yaw),
    cx = Math.cos(yaw),
    sy = Math.sin(pitch),
    cy = Math.cos(pitch);
  let result = 0;
  for (const x of [bounds.min.x - target.x, bounds.max.x - target.x]) {
    for (const y of [bounds.min.y - target.y, bounds.max.y - target.y]) {
      for (const z of [bounds.min.z - target.z, bounds.max.z - target.z]) {
        const along = x * sx + z * cx;
        const forward = along * cy + y * sy;
        const across = x * cx - z * sx;
        const up = y * cy - along * sy;
        result = Math.max(result, forward + Math.abs(across) / h, forward + Math.abs(up) / v);
      }
    }
  }
  return result;
}
