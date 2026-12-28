import { useReducedMotion } from '../hooks/reducedMotion';
import { useAppStore } from '../store';
import { resetShowroomCamera, useOpeningPlayback } from '../three/openingPlayback';
import { ControlIcon } from './ControlIcon';
import './opening-loop-control.css';

export function OpeningLoopControl() {
  const disabled = useAppStore((state) => state.isCarLoading || !!state.carLoadError);
  const manual = useAppStore((state) => state.hasManualView);
  const playback = useOpeningPlayback((state) => state.playback);
  const reduced = useReducedMotion();

  const label = reduced
    ? 'Restore default view'
    : manual || disabled || playback === 'off'
      ? 'Restart camera'
      : 'Replay camera';

  return (
    <button
      className="opening-loop-control"
      type="button"
      aria-label={label}
      title={label}
      data-idle-reset={reduced && !manual ? '' : undefined}
      disabled={disabled}
      onClick={resetShowroomCamera}
    >
      <ControlIcon name="reset" />
      {label.split(' ')[0]}
    </button>
  );
}
