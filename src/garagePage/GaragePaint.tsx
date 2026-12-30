import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { CARS } from '../cars';
import { paintChoices, paintFinish } from '../paint';
import { useAppStore } from '../store';
import { repaintStudio } from '../garageStudio/state';
import { showPanel, useCollection } from './collection';
import './garage-paint.css';

type Props = { id: number; waiting: boolean };
export function GaragePaint({ id, waiting }: Props) {
  const car = CARS[id];
  const active = useAppStore((s) => s.activeBodyColor);
  const ready = useAppStore((s) => s.hasBodyMaterial && s.carIndex === id);
  const open = useCollection((s) => !!s.panel);
  const enabled = !open && ready && !waiting && !car.fixedLivery;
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
  return (
    <button
      type="button"
      className="bay-paint-trigger"
      onClick={() => showPanel('paint')}
      disabled={!ready || waiting}
      title={`${finish.name} · Choose paint`}
      aria-label={'Paint: ' + finish.name + '. Choose paint'}
    >
      <span
        className="bay-paint-sample"
        data-heritage={(id === 18 && active === 'original') || undefined}
        style={{ '--paint': finish.hex } as CSSProperties}
      />
    </button>
  );
}

export function PaintSamples({ id, waiting }: Props) {
  const active = useAppStore((s) => s.activeBodyColor);
  const choices = paintChoices(CARS[id]);
  if (id === 18) choices.reverse();
  const sampling = useRef(false);
  const restore = useCallback(() => {
    if (!sampling.current) return;
    sampling.current = false;
    const app = useAppStore.getState();
    if (app.carIndex !== id) return;
    app.applyBodyColor(app.activeBodyColor, true);
    repaintStudio();
  }, [id]);
  useLayoutEffect(() => restore, [restore]);
  function sample(value: string) {
    const app = useAppStore.getState();
    if (waiting || app.carIndex !== id) return;
    sampling.current = true;
    app.applyBodyColor(value, true);
    repaintStudio();
  }
  const selected = choices.find((s) => s.value === active) ?? choices.find((s) => s.hex === active);
  return (
    <>
      {choices.map((choice) => (
        <button
          type="button"
          key={choice.value}
          aria-pressed={choice === selected}
          disabled={waiting}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') sample(choice.value);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') restore();
          }}
          onFocus={(e) => {
            if (e.currentTarget.matches(':focus-visible')) sample(choice.value);
          }}
          onBlur={restore}
          onClick={() => {
            sampling.current = false;
            useAppStore.getState().applyBodyColor(choice.value);
            repaintStudio();
          }}
        >
          <i
            aria-hidden="true"
            data-heritage={(id === 18 && choice.value === 'original') || undefined}
            style={{ '--paint': choice.hex } as CSSProperties}
          />
          <span>{choice.name}</span>
        </button>
      ))}
    </>
  );
}
