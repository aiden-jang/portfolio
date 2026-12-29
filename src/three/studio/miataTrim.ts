import {
  type BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// The lenses wrap around the rear quarters. Use each open perimeter for the seal
// so the trim follows the curve and remains flush when viewed in profile.
function seals(geometry: BufferGeometry) {
  const { position, uv } = geometry.attributes;
  const { index } = geometry;
  if (!index || !uv) return [];
  const edges = new Map<number, number>();
  for (let i = 0; i < index.count; i += 3) {
    const row = uv.getY(index.getX(i)) * 1024;
    if (row < 400 || row > 620) continue;
    for (let j = 0; j < 3; j++) {
      const a = index.getX(i + j);
      const b = index.getX(i + ((j + 1) % 3));
      if (!edges.delete(b * position.count + a)) edges.set(a * position.count + b, b);
    }
  }
  const next = new Map<number, number>();
  for (const [key, b] of edges) next.set(Math.floor(key / position.count), b);
  const rings: TubeGeometry[] = [];
  for (const start of next.keys()) {
    const rim: Vector3[] = [];
    let vertex = start;
    while (next.has(vertex)) {
      rim.push(new Vector3().fromBufferAttribute(position, vertex));
      const end = next.get(vertex)!;
      next.delete(vertex);
      vertex = end;
    }
    if (vertex === start && rim.length >= 3) {
      rings.push(new TubeGeometry(new CatmullRomCurve3(rim, true), 72, 0.0025, 6, true));
    }
  }
  return rings;
}

export function miataTrim(lenses: BufferGeometry) {
  const parts: BufferGeometry[] = [];
  const add = (geometry: BufferGeometry, color: number) => {
    const rgb = new Color(color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    parts.push(geometry);
  };
  for (const rim of seals(lenses)) add(rim, 0x101112);

  // The model's centre line is offset in the lens mesh, with +Y facing back.
  const centre = -0.01637;
  const plate = (w: number, h: number, depth: number, y: number) =>
    mergeVertices(new RoundedBoxGeometry(w, depth, h, 1, depth * 0.46))
      .rotateX(0.066)
      .translate(centre, y, -0.021);
  add(plate(0.205, 0.103, 0.008, 1.291), 0x202228);
  add(plate(0.199, 0.097, 0.004, 1.295), 0x989ca2);
  for (const x of [-0.067, 0.067]) {
    add(
      new CylinderGeometry(0.0021, 0.0039, 0.0018, 8).translate(centre + x, 1.295, 0.012),
      0x575c61,
    );
  }

  // A rolled metal lip with a recessed, soot-darkened bore.
  const pipe = (profile: number[][]) =>
    new LatheGeometry(
      profile.map(([r, y]) => new Vector2(r, y)),
      36,
    ).translate(-0.303, 0, -0.291);
  add(
    pipe([
      [0.018, 1.1],
      [0.018, 1.245],
      [0.02, 1.256],
    ]),
    0x141518,
  );
  add(
    pipe([
      [0.02, 1.256],
      [0.02, 1.286],
      [0.0197, 1.292],
      [0.0176, 1.293],
      [0.0169, 1.29],
    ]),
    0x85868a,
  );
  add(
    pipe([
      [0.0169, 1.29],
      [0.0169, 1.23],
      [0, 1.23],
    ]),
    0x050506,
  );

  const shape = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return new Mesh(
    shape,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.31, metalness: 0.62 }),
  );
}
