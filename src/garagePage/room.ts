import { useGarageStudy } from '../garageStudy/state';
import { isGarageAfterHours } from '../garageStudio/lighting';
import { useGarageStudio } from '../garageStudio/state';
import { useGarageExhibit } from '../garageExhibits/state';
import { standaloneGarage } from './standalone';
import { useAppStore } from '../store';

export function bayLighting() {
  if (!standaloneGarage) return null;
  const studio = useGarageStudio.getState();
  const theme = useAppStore.getState().themeName;
  if (
    useGarageExhibit.getState().exhibit !== 'free' ||
    !isGarageAfterHours(theme, studio, useGarageStudy.getState().look)
  )
    return null;
  return theme === 'blue' ? 'blue' : 'night';
}

export function useBayLighting() {
  const free = useGarageExhibit((s) => s.exhibit === 'free');
  const theme = useAppStore((s) => s.themeName);
  const look = useGarageStudy((s) => s.look);
  const lit = useGarageStudio((s) => isGarageAfterHours(theme, s, look));
  return standaloneGarage && free && lit ? (theme === 'blue' ? 'blue' : 'night') : null;
}
