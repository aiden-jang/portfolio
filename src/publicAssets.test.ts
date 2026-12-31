import { statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { CARS } from './cars';
import { collection } from './garagePage/collection';
import { LIGHTING_MODES } from './lighting';

function check(path: string) {
  const file = statSync(join('public', path), { throwIfNoEntry: false });
  expect(file?.isFile() && file.size > 0, path).toBe(true);
}

it('ships a model and fallback thumbnail for every shareable car', () => {
  for (const { file } of CARS) {
    check('models/' + file);
    check('cars/' + file.replace(/\.glb$/, '.jpg'));
  }
});

it('ships each visible car in every collection lighting preset', () => {
  for (const id of collection) {
    for (const preset of LIGHTING_MODES) {
      check('/showroom/collection/photo-' + preset + '-' + id + '.jpg');
    }
  }
});

it('ships both sizes of the satellite terrain and rooftop and waterfront plates', () => {
  for (const suffix of ['', '-small']) check('/projects/satellite-terrain' + suffix + '.webp');
  for (const scene of ['roof', 'water']) {
    for (const size of ['desktop', 'phone']) check('/dusk/' + scene + '-' + size + '.webp');
  }
});
