import { expect, it } from 'vitest';
import { F40_INDEX } from './cars';
import { isOpeningLowLight, nextLighting, openingHeadlights, parseLighting } from './lighting';

it('opens in Blue Hour, preserves legacy links and cycles through three distinct looks', () => {
  expect(parseLighting(null)).toBe('blue');
  expect(parseLighting('dusk')).toBe('studio');
  expect(parseLighting('night')).toBe('night');
  expect(parseLighting('blue')).toBe('blue');
  expect(nextLighting('blue')).toBe('studio');
  expect(nextLighting('studio')).toBe('night');
  expect(nextLighting('night')).toBe('blue');
});

it('keeps both low-light camera presets and the Ferrari lamps in sync', () => {
  for (const themeName of ['blue', 'night', 'studio'] as const) {
    const state = { themeName, sectionIndex: 0, isContactVisible: false, renderFinish: null };
    expect(isOpeningLowLight(state)).toBe(themeName !== 'studio');
    expect(openingHeadlights(F40_INDEX, themeName)).toBe(themeName !== 'studio');
    expect(isOpeningLowLight({ ...state, sectionIndex: 1 })).toBe(false);
  }
});
