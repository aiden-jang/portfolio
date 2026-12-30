// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { useGarageStudy } from '../garageStudy/state';
import { useAppStore } from '../store';
import {
  applyPopupPreset,
  restoreStudioParts,
  saveStudioLighting,
  setVehicleLights,
} from './lighting';

vi.mock('../garagePage/standalone', () => ({ standaloneGarage: true }));

afterEach(() => {
  useGarageStudy.setState(useGarageStudy.getInitialState());
  useAppStore.setState(useAppStore.getInitialState());
  history.replaceState(null, '', '/');
});

it('keeps the switch independent of the room and moves both sets of pop-ups', () => {
  useAppStore.setState({ carIndex: 0, themeName: 'blue' });
  applyPopupPreset();
  expect(useAppStore.getState().headlightsRaised).toBe(true);
  setVehicleLights(false);
  expect(useAppStore.getState().headlightsRaised).toBe(false);
  useAppStore.setState({ carIndex: 10, headlightsRaised: true });
  applyPopupPreset('night');
  expect(useAppStore.getState().headlightsRaised).toBe(false);
  setVehicleLights(true);
  applyPopupPreset('studio');
  expect(useAppStore.getState().headlightsRaised).toBe(true);
});

it('restores older Miata shots without treating an F1 wing position as a light switch', () => {
  useAppStore.setState({ carIndex: 10, themeName: 'blue' });
  restoreStudioParts(new URLSearchParams('part=down'), true);
  expect(useGarageStudy.getState().lamps).toBe(false);
  expect(useAppStore.getState().headlightsRaised).toBe(false);
  useAppStore.setState({ carIndex: 15 });
  restoreStudioParts(new URLSearchParams('part=down'), true);
  expect(useGarageStudy.getState().lamps).toBeNull();
});

it('shares the rain light and DRS independently', () => {
  useAppStore.setState({ carIndex: 15 });
  const params = new URLSearchParams('part=up&lamps=off');
  restoreStudioParts(params, true);
  expect(useAppStore.getState().drsOpen).toBe(true);
  expect(useGarageStudy.getState().lamps).toBe(false);
  setVehicleLights(true);
  saveStudioLighting(params, 'studio', { active: true, chapter: 'walk', study: null }, null);
  expect(params.get('lamps')).toBe('on');
  expect(params.get('light')).toBe('studio');
  expect(useAppStore.getState().drsOpen).toBe(true);
});
