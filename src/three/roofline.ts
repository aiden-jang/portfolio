import { Matrix4, Mesh, Vector3, type Camera, type Object3D } from 'three';

// Sample the parked model once at the cut. The same lit WebGL frame can then
// move in front of the globe without a second render pass or a pixel readback.
export function carRoofline(camera: Camera, model: Object3D) {
  const view = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const projection = new Matrix4();
  const point = new Vector3();
  const columns = 150;
  const top = new Float32Array(columns + 1).fill(1);
  let count = 0;
  const meshes: Mesh[] = [];
  model.traverseVisible((part) => {
    if (!(part instanceof Mesh) || !part.geometry.attributes.position) return;
    meshes.push(part);
    count += part.geometry.attributes.position.count;
  });
  const step = Math.max(1, Math.floor(count / 40000));
  for (const mesh of meshes) {
    const positions = mesh.geometry.attributes.position;
    projection.multiplyMatrices(view, mesh.matrixWorld);
    const stride = Math.min(step, Math.max(1, Math.floor(positions.count / 32)));
    for (let i = 0; i < positions.count; i += stride) {
      point.fromBufferAttribute(positions, i).applyMatrix4(projection);
      if (Math.abs(point.z) > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) continue;
      const x = Math.round(((point.x + 1) * columns) / 2);
      top[x] = Math.min(top[x], (1 - point.y) / 2);
    }
  }
  const first = top.findIndex((value) => value < 1);
  if (first < 0) return;
  // Connect gaps on low-poly panels, maintaining the reflection below the wheels.
  const profile = ['0% 67%'];
  const percent = (fraction: number) => (fraction * 100).toFixed(2) + '%';
  let last = first;
  for (let i = first; i <= columns; i++) {
    if (top[i] === 1) continue;
    const left = top[i - 1] ?? 1;
    const right = top[i + 1] ?? 1;
    const y = Math.min(0.59, top[i], left, right) - 0.004;
    profile.push(percent(i / columns) + ' ' + percent(y));
    last = i;
  }
  profile.splice(1, 0, percent(first / columns) + ' 58%');
  profile.push(percent(last / columns) + ' 58%', '100% 65%', '100% 100%', '0% 100%');
  return 'polygon(' + profile.join(', ') + ')';
}
