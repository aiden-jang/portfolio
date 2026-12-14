import { expect, it } from 'vitest';
import { projectDestinations } from '../data/projectDestinations';
import {
  isPersonalId,
  personalAtPath,
  personalHref,
  personalIds,
  playableHref,
} from './personalRoutes';

it('gives every playable project a distinct, reloadable page from Work', () => {
  const projects = projectDestinations.filter(({ featured }) => !featured);
  expect(projects.map(({ id }) => id)).toEqual(personalIds);
  for (const { id, reader, demo } of projects) {
    const slug = id === 'platform' ? 'shared-sign-in' : id;
    expect(reader).toBe('/cases/' + slug + '/');
    for (const path of [reader, reader + 'index.html', reader.slice(0, -1)]) {
      expect(personalAtPath(path)).toBe(id);
    }
    expect(isPersonalId(id)).toBe(true);
    if (isPersonalId(id)) {
      expect(personalHref(id)).toBe(reader);
      expect(playableHref(id)).toBe(demo);
    }
  }
  expect(projects.map(({ demo }) => demo)).toEqual([
    '/work/studio/#project-bloomnote',
    '/work/studio/#project-iguess',
    '/work/studio/#project-mrrp',
    '/work/dinner/#project-wherever',
    '/work/dinner/#project-owewell',
    '/work/dinner/#project-worth',
    undefined,
  ]);
});

it('keeps unknown, nested and existing engineering URLs out of the project reader', () => {
  for (const path of [
    '/cases/meanwhile/',
    '/cases/iguess/foo',
    '/cases/platform/',
    '/cases/constructor/',
    '/work/studio/',
  ]) {
    expect(personalAtPath(path)).toBeUndefined();
  }
  expect(isPersonalId('toString')).toBe(false);
});
