import { stageStudioCut } from '../garageStudio/studioCut';
import { standaloneGarage } from '../garagePage/standalone';
import { useStudioPreset } from './useStudioPreset';
import { LIGHTING_LABELS, LIGHTING_MODES } from '../lighting';
import { useGarageExhibit } from '../garageExhibits/state';
import { applyF40HeadlightPreset } from '../garageStudio/lighting';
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
  const active = useStudioPreset();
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

  function select(preset: 'studio' | 'night' | 'blue') {
    onChoose?.();
    if (
      (standaloneGarage || look === null || look === 'studio' || look === 'night') &&
      preset === active
    )
      return;
    function apply() {
      if (standaloneGarage) useAppStore.getState().setThemeName(preset);
      useGarageStudy.setState({ look: preset === 'blue' ? 'night' : preset });
      applyF40HeadlightPreset(preset);
      repaintStudio();
    }
    if (standaloneGarage) {
      stageStudioCut(apply, false);
      repaintStudio();
    } else apply();
  }

  return (
    <div className="studio-preset-switch" role="group" aria-label="Garage lighting">
      {standaloneGarage && (
        <span className="bay-light-name" key={active} aria-hidden="true">
          {LIGHTING_LABELS[active]}
        </span>
      )}
      {LIGHTING_MODES.filter((mode) => standaloneGarage || mode !== 'blue').map((mode) => (
        <button
          key={mode}
          type="button"
          disabled={waiting}
          title={LIGHTING_LABELS[mode]}
          aria-pressed={mode === active}
          onClick={() => select(mode)}
        >
          {LIGHTING_LABELS[mode]}
        </button>
      ))}
    </div>
  );
}
