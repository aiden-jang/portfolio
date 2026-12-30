import { readFileSync } from 'node:fs';
import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { expect, it } from 'vitest';
import { CARS } from '../../cars';
import { collection } from '../../garagePage/collection';
import { applyGarageMaterials, bindOcclusion } from './garageMaterials';

// Shared Miata shots still use their original visibility map.
const withLegacy = [...collection, 10];

it.each(withLegacy)('matches baked visibility to the shipped geometry for car %i', async (id) => {
  const bytes = readFileSync(new URL(`../../../public/models/${CARS[id].file}`, import.meta.url));
  // Keep the actual mesh names, transforms and vertex order without decoding textures in Node.
  const end = 20 + bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.toString('utf8', 20, end));
  json.materials = json.materials.map(({ name }: { name: string }) => ({ name }));
  bytes.fill(32, 20, end);
  bytes.write(JSON.stringify(json), 20);
  const { scene } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(Uint8Array.from(bytes).buffer, '');
  const data = JSON.parse(readFileSync(new URL(`./occlusion/${id}.json`, import.meta.url), 'utf8'));
  bindOcclusion(scene, data);
  const names: string[] = [];
  scene.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const attribute = part.geometry.getAttribute('garageOcclusion');
    if (!attribute) return;
    expect(attribute.normalized).toBe(true);
    expect(attribute.count).toBe(part.geometry.getAttribute('position').count);
    expect(attribute.array.some((value: number) => value < 255)).toBe(true);
    names.push(part.name);
  });
  expect(names.length).toBeGreaterThan(0);
  expect(names.sort()).toEqual(Object.keys(data).sort());
});

it('keeps paint visible if the optional map is unavailable or belongs to an older mesh', () => {
  const material = new MeshStandardMaterial({ color: '#e21710' });
  material.name = 'Metallic';
  const panel = new Mesh(new BoxGeometry(), material);
  panel.name = 'paint';
  bindOcclusion(panel, { paint: 'AA==' });
  applyGarageMaterials(panel, 0);
  const visibility = panel.geometry.getAttribute('garageOcclusion');
  expect(visibility.count).toBe(panel.geometry.getAttribute('position').count);
  expect(visibility.getX(0)).toBe(1);
  expect(material.color.getHexString()).toBe('e21710');
});
