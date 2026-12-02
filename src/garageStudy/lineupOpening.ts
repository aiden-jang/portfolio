import { Box3, MathUtils, type PerspectiveCamera, Vector3 } from 'three';

const boxes = [
  new Box3(new Vector3(-2.75, 0, -0.87), new Vector3(-0.7, 1.14, 3.57)),
  new Box3(new Vector3(0.36, 0, -4.18), new Vector3(2.53, 1.13, 1.54)),
];
const corners = boxes.flatMap((box) =>
  [box.min.x, box.max.x].flatMap((x) =>
    [box.min.y, box.max.y].flatMap((y) => [box.min.z, box.max.z].map((z) => new Vector3(x, y, z))),
  ),
);
const right = new Vector3(),
  up = new Vector3(),
  toward = new Vector3(),
  axisY = new Vector3(0, 1, 0);
const center = new Vector3(),
  d = new Vector3();
export function pairOpening(
  camera: PerspectiveCamera,
  target: Vector3,
  progress: number,
  width: number,
  height: number,
  viewportHeight: number,
) {
  const phone = width < 768;
  const yaw = (phone ? 0.13 : 0.22) + progress * (phone ? 0.1 : 0.13);
  const elevation = phone ? 0.4 : 0.275;
  toward.set(
    Math.sin(yaw) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(yaw) * Math.cos(elevation),
  );
  right.crossVectors(axisY, toward).normalize();
  up.crossVectors(toward, right);
  center.set(-0.15, 0.5, -0.2);
  const fov = phone ? 34 : 27;
  const tanY = Math.tan(MathUtils.degToRad(fov / 2));
  const tanX = (tanY * width) / height;
  let radius = 0;
  const short = phone && viewportHeight < 705;
  const compactStage = phone && height < viewportHeight * 0.84;
  const centerY = compactStage ? 0.64 : phone ? (short ? 0.44 : 0.47) : 0.49;
  for (const pt of corners) {
    d.subVectors(pt, center);
    const front = d.dot(toward);
    radius = Math.max(
      radius,
      front + Math.abs(d.dot(right)) / (tanX * (phone ? 0.89 : 0.83)),
      front + Math.abs(d.dot(up)) / (tanY * (compactStage ? 0.49 : phone ? 0.37 : 0.45)),
    );
  }
  target.copy(center);
  camera.position.copy(toward).multiplyScalar(radius).add(center);
  camera.fov = fov;
  camera.setViewOffset(width, height, 0, (0.5 - centerY) * height, width, height);
  camera.lookAt(target);
}
