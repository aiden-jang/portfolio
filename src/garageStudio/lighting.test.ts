// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { parseStudioLighting, saveStudioLighting } from './lighting';

it('keeps the Blue Hour horizon in shared walkarounds without changing other presets', () => {
  const walk = { active: true, chapter: 'walk', study: null } as const;
  const params = new URLSearchParams();
  saveStudioLighting(params, 'blue', walk, null);
  expect(params.get('light')).toBe('blue');
  expect(parseStudioLighting(params.get('studioLook'), 'walk')).toBe('night');
  saveStudioLighting(params, 'blue', walk, 'studio');
  expect(params.get('light')).toBe('studio');
  expect(params.get('studioLook')).toBe('studio');
  saveStudioLighting(params, 'night', walk, null);
  expect(params.get('light')).toBe('studio');
  expect(params.get('studioLook')).toBe('night');
});
