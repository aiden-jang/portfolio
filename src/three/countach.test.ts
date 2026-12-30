import { readFileSync } from 'node:fs';
import { Group, Mesh, MeshStandardMaterial, Vector3, type BufferGeometry } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { expect, it, vi } from 'vitest';
import { CARS } from '../cars';
import { prepareModelHeadlights } from './popupHeadlights';

vi.mock('../garagePage/standalone', () => ({ standaloneGarage: true }));

// Keep the actual meshopt topology, skipping image decoding in Node.
async function fixture() {
  const buffer = readFileSync(
    new URL('../../public/models/lamborghini-countach-5000qv.glb', import.meta.url),
  );
  const end = 20 + buffer.readUInt32LE(12);
  const json = JSON.parse(buffer.toString('utf8', 20, end));
  json.materials = json.materials.map(({ name }: { name: string }) => ({ name }));
  buffer.fill(32, 20, end);
  buffer.write(JSON.stringify(json), 20);
  const { scene } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(Uint8Array.from(buffer).buffer, '');
  return scene;
}

function triangles(root: Group) {
  let count = 0;
  root.traverse((node) => {
    if (node instanceof Mesh && node.name !== 'Countach lens')
      count += node.geometry.index.count / 3;
  });
  return count;
}

it('raises both Countach headlight pods before lighting all four lenses and cuts the beams on closure', async () => {
  const scene = await fixture();
  const rig = prepareModelHeadlights(scene, [], CARS[19]);
  expect(rig).toBeTruthy();
  const pod = scene.getObjectByName('Countach headlights')!;
  const lenses = pod.children.filter(
    (m): m is Mesh<BufferGeometry, MeshStandardMaterial> =>
      m instanceof Mesh && m.material instanceof MeshStandardMaterial && m.name === 'Countach lens',
  );
  expect(lenses).toHaveLength(4);
  rig!.setRaised(false, true);
  rig!.setRaised(true);
  rig!.update(0.35, 1, true);
  expect(pod.rotation.y).toBeGreaterThan(0.2);
  expect(rig!.beam).toBe(0);
  expect(lenses.every((l) => l.material.emissiveIntensity === 0)).toBe(true);
  rig!.update(0.5, 1, true);
  expect(pod.rotation.y).toBeCloseTo(0.97);
  expect(rig!.beam).toBe(1);
  expect(lenses.every((l) => l.material.emissiveIntensity > 1)).toBe(true);
  rig!.setRaised(false);
  rig!.update(0.05, 1, true);
  expect(rig!.beam).toBe(0);
  rig!.setRaised(false, true);
  expect(pod.rotation.y).toBe(0);
  rig!.dispose();
});

it('articulates both complete Countach doors, reverses mid-swing and restores the source meshes', async () => {
  const scene = await fixture();
  const count = triangles(scene);
  const rig = prepareModelHeadlights(scene, [], CARS[19]);
  expect(rig?.setDoors).toBeDefined();
  expect(triangles(scene)).toBe(count);
  const doors = ['left', 'right'].map((side) =>
    scene.getObjectByName('Countach ' + side + ' door')!,
  );
  for (const door of doors) expect(door.children).toHaveLength(10);
  const handle = doors.map((_, i) => new Vector3(5, i ? 0.2 : -0.2, 0));
  rig!.setDoors!(true);
  rig!.update(0.45);
  const angle = doors[0].quaternion.angleTo(new Group().quaternion);
  expect(angle).toBeGreaterThan(0);
  rig!.setDoors!(false);
  rig!.update(0.1);
  expect(doors[0].quaternion.angleTo(new Group().quaternion)).toBeLessThan(angle);
  rig!.setDoors!(true, true);
  expect(rig!.doorLift).toBe(1);
  const tips = doors.map((door, i) => handle[i].applyQuaternion(door.quaternion));
  expect(tips[0].z).toBeGreaterThan(4.4);
  expect(tips[1].z).toBeCloseTo(tips[0].z);
  expect(tips[0].y).toBeCloseTo(-tips[1].y);
  expect(tips[1].y).toBeGreaterThan(0.2);
  rig!.setDoors!(false, true);
  expect(rig!.doorLift).toBe(0);
  expect(doors.every((d) => d.quaternion.w === 1)).toBe(true);
  rig!.dispose();
  expect(scene.getObjectByName('Countach left door')).toBeUndefined();
  expect(triangles(scene)).toBe(count);
});
