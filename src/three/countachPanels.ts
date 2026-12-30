import { Box3, BufferGeometry, Group, Mesh, Sphere, Vector3, type Object3D } from 'three';

// The OBJ was merged by material. These are zero-based mesh IDs and half-open
// triangle runs in the checked-in 5000 QV, before conversion to scene axes.
type Part = 'pod' | 'door' | 'jamb';
type Batch = [id: number, triangles: number, part: Part, first?: number, end?: number];
const batches: Batch[] = [
  [10, 1224, 'pod'], // reflectors
  [13, 11649, 'pod', 10601], // housings
  [14, 872, 'door'], // trim
  [17, 4399, 'door'], // painted panels, including both headlight lids
  [19, 1964, 'jamb', 0, 1664], // shares a red material with the tail lights
  [20, 964, 'door', 408], // side glass
  [21, 3916, 'door', 3870], // speaker grilles
  [25, 10159, 'door', 4251, 10147], // upholstery
  [26, 11795, 'door', 1948, 4302],
  [27, 14289, 'door', 4566, 4590],
  [28, 13014, 'door', 9597, 11521], // seals and hardware
  [31, 10492, 'door', 10352, 10408], // mirror glass
  [37, 5526, 'door'], // mirrors and intakes
];

const center = 25.7284;
function hinge(name: string, x: number, y: number, z: number) {
  const pivot = new Group();
  pivot.name = 'Countach ' + name;
  pivot.position.set(x, center + y, z);
  return pivot;
}

// Share vertex buffers and materials with the fixed shell. Only the index
// lists differ. Three's default bounds include unreferenced vertices.
function subset(source: BufferGeometry, indices: number[]) {
  const geo = new BufferGeometry();
  for (const [name, attribute] of Object.entries(source.attributes))
    geo.setAttribute(name, attribute);
  geo.setIndex(indices);
  const point = new Vector3();
  const bounds = new Box3();
  for (const i of indices)
    bounds.expandByPoint(point.fromBufferAttribute(source.attributes.position, i));
  geo.boundingBox = bounds;
  geo.boundingSphere = bounds.getBoundingSphere(new Sphere());
  return geo;
}

export function splitCountach(model: Object3D) {
  const meshes = batches.map(([id]) => model.getObjectByName('Object_' + (id + 2)) as Mesh);
  const parent = meshes[0]?.parent;
  if (
    !parent ||
    meshes.some(
      (m, i) => !m?.isMesh || m.parent !== parent || m.geometry.index?.count !== batches[i][1] * 3,
    )
  )
    return null;
  const left = hinge('left door', 5.105, -3.6, 3.36);
  const right = hinge('right door', 5.105, 3.6, 3.36);
  const lamps = hinge('headlights', 2.61, 0, 2.79);
  const jamb = new Group();
  const paint = meshes[batches.findIndex(([id]) => id === 17)].material;
  parent.add(left, right, lamps, jamb);
  const restore = meshes.map((mesh, k) => {
    const [id, count, part, first = 0, end = count] = batches[k];
    const source = mesh.geometry;
    const index = source.index!.array;
    const positions = source.attributes.position;
    const groups = new Map<Group, number[]>();
    const fixed: number[] = [];
    for (let t = 0; t < count; t++) {
      const a = index[3 * t];
      let list = fixed;
      if (t >= first && t < end) {
        const group =
          part === 'pod' || (id === 17 && positions.getX(a) < 3)
            ? lamps
            : part === 'jamb'
              ? jamb
              : positions.getY(a) < center
                ? left
                : right;
        if (!groups.has(group)) groups.set(group, []);
        list = groups.get(group)!;
      }
      list.push(a, index[3 * t + 1], index[3 * t + 2]);
    }
    for (const [pivot, indices] of groups) {
      const panel = new Mesh(subset(source, indices), pivot === jamb ? paint : mesh.material);
      panel.position.copy(pivot.position).negate();
      panel.name = mesh.name + ' ' + pivot.name;
      pivot.add(panel);
    }
    if (fixed.length) mesh.geometry = subset(source, fixed);
    else mesh.removeFromParent();
    return () => {
      if (mesh.geometry !== source) mesh.geometry.dispose();
      mesh.geometry = source;
      if (!mesh.parent) parent.add(mesh);
    };
  });
  return {
    left,
    right,
    lamps,
    paint,
    dispose() {
      const geometries = new Set<BufferGeometry>();
      for (const group of [left, right, lamps, jamb]) {
        for (const child of group.children)
          if (child instanceof Mesh) geometries.add(child.geometry);
        group.removeFromParent();
      }
      for (const geometry of geometries) geometry.dispose();
      for (const reset of restore) reset();
    },
  };
}
