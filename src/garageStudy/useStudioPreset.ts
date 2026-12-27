import { standaloneGarage } from '../garagePage/standalone';
import { isGarageAfterHours } from '../garageStudio/lighting';
import { useGarageStudio } from '../garageStudio/state';
import { useAppStore } from '../store';
import { useGarageStudy } from './state';

export function useStudioPreset() {
  const look = useGarageStudy((state) => state.look);
  const theme = useAppStore((state) => state.themeName);
  const afterHours = useGarageStudio((state) => isGarageAfterHours(theme, state, look));
  if (!afterHours) return 'studio';
  return standaloneGarage && theme === 'blue' ? 'blue' : 'night';
}
