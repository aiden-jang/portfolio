import { CARS, F40_INDEX } from '../config';
import { useAppStore } from '../store';
import { ControlIcon } from './ControlIcon';

export function HeadlightButton({
  studio = false,
  waiting = false,
  onChange,
  label = 'Lights',
}: {
  studio?: boolean;
  waiting?: boolean;
  onChange?: () => void;
  label?: string;
}) {
  const carIndex = useAppStore((state) => state.carIndex);
  const raised = useAppStore((state) => state.headlightsRaised);
  const loading = useAppStore((state) => state.isCarLoading);
  const available = useAppStore((state) => state.hasPopupHeadlights);
  const toggle = useAppStore((state) => state.toggleHeadlights);
  if (carIndex !== F40_INDEX && !CARS[carIndex].popupHeadlights) return null;
  const action = raised ? 'Lower headlights' : 'Raise headlights';
  return (
    <button
      type="button"
      onClick={() => {
        toggle();
        onChange?.();
      }}
      disabled={loading || waiting || !available}
      aria-label="Pop-up headlights"
      role={studio ? 'switch' : undefined}
      aria-checked={studio ? raised : undefined}
      aria-pressed={studio ? undefined : raised}
      title={action}
      className={studio ? 'studio-lights-switch' : 'scene-control-button'}
    >
      {!studio && <ControlIcon name="headlights" />}
      <span>{label}</span>
      {studio && <span className="studio-switch-track" aria-hidden="true" />}
    </button>
  );
}
