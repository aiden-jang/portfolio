import { F40_INDEX } from './cars';
import type { ThemeName } from './types';

export const DEFAULT_LIGHTING = 'blue';
export const STUDIO_TALL_ASPECT = 0.43;
export const LIGHTING_MODES = ['studio', 'night', 'blue'] as const;
export const LIGHTING_LABELS: Record<ThemeName, string> = {
  studio: 'Studio',
  dusk: 'Studio',
  night: 'After Hours',
  blue: 'Blue Hour',
};

export function parseLighting(value: string | null): ThemeName {
  if (value === 'studio' || value === 'dusk') return 'studio';
  return value === 'night' ? 'night' : DEFAULT_LIGHTING;
}

export function readOpeningTheme() {
  const requested = new URLSearchParams(globalThis.location?.search).get('light');
  if (requested) return parseLighting(requested);
  try {
    return parseLighting(globalThis.sessionStorage?.getItem('portfolio-light'));
  } catch {
    return DEFAULT_LIGHTING;
  }
}

export function nextLighting(theme: ThemeName) {
  return theme === 'blue' ? 'studio' : theme === 'night' ? 'blue' : 'night';
}

export function lowLight(theme: string | null) {
  return theme === 'night' || theme === 'blue';
}

export function isOpeningStudio(state: {
  sectionIndex: number;
  isContactVisible: boolean;
  renderFinish: string | null;
}) {
  return state.sectionIndex === 0 && !state.isContactVisible && !state.renderFinish;
}

export function isOpeningLowLight(
  state: Parameters<typeof isOpeningStudio>[0] & { themeName: ThemeName },
) {
  return lowLight(state.themeName) && isOpeningStudio(state);
}

export function openingHeadlights(carIndex: number, theme: ThemeName) {
  return carIndex !== F40_INDEX || lowLight(theme);
}

export function openingLighting(
  state: { carIndex: number; themeName: ThemeName; headlightsRaised: boolean },
  themeName: ThemeName,
) {
  const usePreset = state.carIndex === F40_INDEX && themeName !== state.themeName;
  return {
    themeName,
    headlightsRaised: usePreset
      ? openingHeadlights(state.carIndex, themeName)
      : state.headlightsRaised,
  };
}
