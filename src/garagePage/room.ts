import { useGarageStudy } from '../garageStudy/state';
import { isGarageAfterHours } from '../garageStudio/lighting';
import { useGarageStudio } from '../garageStudio/state';
import { useGarageExhibit, type Exhibit } from '../garageExhibits/state';
import { standaloneGarage } from './standalone';
import { useAppStore } from '../store';

const inBay = (exhibit: Exhibit) => ['free', 'lamps', 'wings', 'brakes'].includes(exhibit);

export function bayLighting() {
  if (!standaloneGarage) return null;
  const studio = useGarageStudio.getState();
  const theme = useAppStore.getState().themeName;
  if (
    !inBay(useGarageExhibit.getState().exhibit) ||
    !isGarageAfterHours(theme, studio, useGarageStudy.getState().look)
  )
    return null;
  return theme === 'blue' ? 'blue' : 'night';
}

export function useBayLighting() {
  const visible = useGarageExhibit((s) => inBay(s.exhibit));
  const theme = useAppStore((s) => s.themeName);
  const look = useGarageStudy((s) => s.look);
  const lit = useGarageStudio((s) => isGarageAfterHours(theme, s, look));
  return standaloneGarage && visible && lit ? (theme === 'blue' ? 'blue' : 'night') : null;
}
