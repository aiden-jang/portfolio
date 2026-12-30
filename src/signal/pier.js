import * as T from 'three';

const gap = 2.632;
// End the deck on a post. The return rail shares this post with the long run.
export const westEnd = 0.51 - 28 * gap;

export function makeRail(set) {
  const concrete = new T.MeshStandardMaterial({ color: 0x5a504d, roughness: 0.98 });
  const metal = new T.MeshStandardMaterial({ color: 0x18202e, roughness: 0.51, metalness: 0.61 });
  const curb = new T.InstancedMesh(new T.BoxGeometry(1, 0.135, 0.26), concrete, 2);
  const rail = new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.028, 1, 12), metal, 2);
  const length = 220 - westEnd;
  const depth = 220 + 4.55;
  const m = new T.Matrix4();
  curb.setMatrixAt(0, m.makeScale(length, 1, 1).setPosition(westEnd + length / 2, 0.057, -4.53));
  curb.setMatrixAt(
    1,
    m
      .makeRotationY(-Math.PI / 2)
      .scale(new T.Vector3(depth, 1, 1))
      .setPosition(westEnd, 0.057, depth / 2 - 4.55),
  );
  rail.setMatrixAt(
    0,
    m
      .makeRotationZ(-Math.PI / 2)
      .scale(new T.Vector3(1, length, 1))
      .setPosition(westEnd + length / 2, 0.59, -4.55),
  );
  rail.setMatrixAt(
    1,
    m
      .makeRotationX(Math.PI / 2)
      .scale(new T.Vector3(1, depth, 1))
      .setPosition(westEnd, 0.59, depth / 2 - 4.55),
  );
  const steps = Math.ceil(length / gap);
  const count = steps + Math.floor(depth / gap);
  const posts = new T.InstancedMesh(new T.CylinderGeometry(0.027, 0.03, 0.49, 10), metal, count);
  for (let i = 0; i < count; i++) {
    const dx = i < steps ? i * gap : 0;
    const dz = i < steps ? 0 : (i - steps + 1) * gap;
    posts.setMatrixAt(i, m.makeTranslation(westEnd + dx, 0.35, -4.55 + dz));
  }
  set.add(curb, rail, posts);
}

// A single L-shaped river keeps the reflection and the Contact mask on the same shore.
export function harborWater() {
  const water = new T.BufferGeometry();
  water.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-230, 0, -216, -230, 0, 220, westEnd, 0, 220, westEnd, 0, -4, 230, 0, -4, 230, 0, -216],
      3,
    ),
  );
  water.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]);
  return water;
}
