import { useGarageExhibit } from '../garageExhibits/state';
import { applyF40HeadlightPreset, isGarageAfterHours } from '../garageStudio/lighting';
import { repaintStudio, useGarageStudio } from '../garageStudio/state';
import { useAppStore } from '../store';
import { useGarageStudy } from './state';

export function StudioLightControl({
  waiting,
  onChoose,
}: {
  waiting: boolean;
  onChoose?: () => void;
}) {
  const look = useGarageStudy((state) => state.look);
  const theme = useAppStore((state) => state.themeName);
  const afterHours = useGarageStudio((state) => isGarageAfterHours(theme, state, look));
  const chapter = useGarageStudio((state) => state.chapter);
  const exhibit = useGarageExhibit((state) => state.exhibit);
  if (chapter === 'light') {
    return (
      <button
        className="studio-exhibit-exit"
        type="button"
        onClick={(event) => {
          if (onChoose) onChoose();
          else
            event.currentTarget
              .closest('.studio-rail')
              ?.querySelector<HTMLButtonElement>('.studio-gallery-trigger')
              ?.focus({ preventScroll: true });
          useGarageStudio.getState().select('walk');
          repaintStudio();
        }}
      >
        Back to Walkaround
      </button>
    );
  }
  if (chapter !== 'walk' || exhibit !== 'free') return null;

  function select(preset: 'studio' | 'night') {
    onChoose?.();
    if (
      (look === null || look === 'studio' || look === 'night') &&
      (preset === 'night') === afterHours
    )
      return;
    useGarageStudy.setState({ look: preset });
    applyF40HeadlightPreset(preset);
    repaintStudio();
  }

  return (
    <div className="studio-preset-switch" role="group" aria-label="Garage lighting">
      <button
        type="button"
        disabled={waiting}
        aria-pressed={!afterHours}
        onClick={() => select('studio')}
      >
        Studio
      </button>
      <button
        type="button"
        disabled={waiting}
        aria-pressed={afterHours}
        onClick={() => select('night')}
      >
        After Hours
      </button>
    </div>
  );
}
