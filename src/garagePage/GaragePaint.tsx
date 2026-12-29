import { useEffect, type CSSProperties } from 'react';
import { CARS } from '../cars';
import { paintChoices, paintFinish } from '../paint';
import { useAppStore } from '../store';
import { repaintStudio } from '../garageStudio/state';
import { StudioToolDialog } from '../garageStudio/StudioToolDialog';
import './garage-paint.css';

function chip(hex: string) {
  return (
    <span
      className="bay-paint-sample"
      aria-hidden="true"
      style={{ '--paint': hex } as CSSProperties}
    />
  );
}

export function GaragePaint({ id, waiting }: { id: number; waiting: boolean }) {
  const car = CARS[id];
  const active = useAppStore((s) => s.activeBodyColor);
  const ready = useAppStore((s) => s.hasBodyMaterial && s.carIndex === id);
  const enabled = ready && !waiting && !car.fixedLivery;
  useEffect(() => {
    if (!enabled) return;
    const cycle = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() !== 'c' ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.repeat ||
        e.defaultPrevented ||
        document.querySelector('dialog[open]') ||
        (e.target instanceof HTMLElement &&
          e.target.matches('input,textarea,select,[contenteditable]'))
      )
        return;
      useAppStore.getState().cycleBodyColor();
      repaintStudio();
    };
    window.addEventListener('keydown', cycle);
    return () => window.removeEventListener('keydown', cycle);
  }, [enabled]);
  if (car.fixedLivery) return null;
  const finish = paintFinish(car, active);
  const choices = paintChoices(car);
  const selected = choices.some((c) => c.value === active)
    ? active
    : choices.find((c) => c.hex === active)?.value;
  return (
    <StudioToolDialog
      title="Paint"
      trigger={chip(finish.hex)}
      triggerLabel={'Paint: ' + finish.name + '. Choose paint'}
      disabled={!enabled}
      triggerClass="bay-paint-trigger"
      panelClass="bay-paint-panel"
    >
      {() => (
        <div className="bay-finishes" role="group" aria-label="Paint colors">
          {choices.map(({ hex, name, value }) => (
            <button
              type="button"
              key={value}
              disabled={!enabled}
              aria-pressed={selected === value}
              onClick={() => {
                useAppStore.getState().applyBodyColor(value);
                repaintStudio();
              }}
            >
              {chip(hex)}
              <span>{name}</span>
            </button>
          ))}
        </div>
      )}
    </StudioToolDialog>
  );
}
