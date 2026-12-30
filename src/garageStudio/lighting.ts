import { standaloneGarage } from '../garagePage/standalone';
import { CARS, F40_INDEX } from '../config';
import { useAppStore } from '../store';
import { useGarageStudy, type StudioLighting } from '../garageStudy/state';
import type { Exhibit } from '../garageExhibits/state';
import { lowLight, isOpeningLowLight, isOpeningStudio } from '../lighting';
import type { ThemeName } from '../types';
import type { useGarageStudio } from './state';

type StudioView = Pick<ReturnType<typeof useGarageStudio.getState>, 'active' | 'chapter' | 'study'>;

export function usesVehicleLampPreset(
  app: Parameters<typeof isOpeningStudio>[0],
  studio: StudioView,
  exhibit: Exhibit,
) {
  if (app.isContactVisible || app.renderFinish) return false;
  if (!studio.active) return isOpeningStudio(app);
  const { look, lamps } = useGarageStudy.getState();
  if (standaloneGarage && lamps !== null && (exhibit === 'wings' || exhibit === 'brakes'))
    return studio.chapter === 'walk' || studio.chapter === 'detail';
  return (
    studio.chapter === 'walk' &&
    exhibit === 'free' &&
    (!studio.study || studio.study === 'finished') &&
    look !== 'dusk' &&
    look !== 'blackout'
  );
}

export function isGarageAfterHours(
  theme: ThemeName,
  studio: StudioView,
  look: StudioLighting | null,
) {
  return (
    studio.active &&
    (studio.chapter === 'walk' || (standaloneGarage && studio.chapter === 'detail')) &&
    (!studio.study || studio.study === 'finished') &&
    lowLight(look ?? theme)
  );
}

export function useBlueHour() {
  const theme = useAppStore((state) => state.themeName);
  const look = useGarageStudy((state) => state.look);
  return theme === 'blue' && lowLight(look ?? theme);
}

export function isAfterHoursScene(
  app: Parameters<typeof isOpeningLowLight>[0],
  studio: StudioView,
) {
  if (app.isContactVisible || app.renderFinish) return false;
  return studio.active
    ? isGarageAfterHours(app.themeName, studio, useGarageStudy.getState().look)
    : isOpeningLowLight(app);
}

export function saveStudioLighting(
  params: URLSearchParams,
  theme: ThemeName,
  studio: StudioView,
  look: StudioLighting | null,
) {
  const preset = isGarageAfterHours(theme, studio, look) ? 'night' : look;
  params.set('light', theme === 'blue' && preset === 'night' ? 'blue' : 'studio');
  if (preset) params.set('studioLook', preset);
  else params.delete('studioLook');
  const { lamps, doorsOpen } = useGarageStudy.getState();
  if (standaloneGarage && doorsOpen && useAppStore.getState().carIndex === 19)
    params.set('doors', 'open');
  else params.delete('doors');
  if (standaloneGarage && lamps !== null) params.set('lamps', lamps ? 'on' : 'off');
  else params.delete('lamps');
}

export function parseStudioLighting(look: string | null, chapter: StudioView['chapter']) {
  if (look === 'studio' || look === 'dusk' || look === 'blackout') return look;
  return (chapter === 'walk' || (standaloneGarage && chapter === 'detail')) && look === 'night'
    ? look
    : null;
}

function hasPopups(id: number) {
  return id === F40_INDEX || (standaloneGarage && (id === 19 || !!CARS[id].popupHeadlights));
}

export function applyPopupPreset(look: string | null = null) {
  const { carIndex, themeName } = useAppStore.getState();
  const preset = look ?? themeName;
  if (!hasPopups(carIndex) || (preset !== 'studio' && !lowLight(preset))) return;
  useAppStore.setState({ headlightsRaised: useGarageStudy.getState().lamps ?? lowLight(preset) });
}

export function restoreStudioParts(params: URLSearchParams, walk: boolean) {
  const part = params.get('part');
  if (part !== null)
    useAppStore.setState({ drsOpen: part === 'up', headlightsRaised: part === 'up' });
  const popup =
    standaloneGarage &&
    walk &&
    !params.has('exhibit') &&
    hasPopups(useAppStore.getState().carIndex);
  if (standaloneGarage) {
    const requested = params.get('lamps');
    let lamps = requested === 'on' || requested === 'off' ? requested === 'on' : null;
    // Older F40 and Miata shots only stored the position of the lamp housings.
    if (lamps === null && popup && (part === 'up' || part === 'down')) lamps = part === 'up';
    useGarageStudy.setState({
      lamps,
      doorsOpen: useAppStore.getState().carIndex === 19 && params.get('doors') === 'open',
    });
  }
  if (walk && (part === null || popup)) applyPopupPreset(useGarageStudy.getState().look);
}

export function setVehicleLights(on: boolean) {
  useGarageStudy.setState({ lamps: on });
  const url = new URL(location.href);
  url.searchParams.set('lamps', on ? 'on' : 'off');
  if (hasPopups(useAppStore.getState().carIndex)) {
    useAppStore.setState({ headlightsRaised: on });
    if (url.searchParams.has('part')) url.searchParams.set('part', on ? 'up' : 'down');
  }
  history.replaceState(history.state, '', url);
}
