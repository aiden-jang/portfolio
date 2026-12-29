import type { HTMLAttributes } from 'react';
import { CARS } from '../cars';
import { canPrefetchModels } from '../three/modelPrefetch';
import { garageDownloadSignal } from './standalone';

type Network = Navigator & { connection?: { effectiveType?: string; saveData?: boolean } };
const warmed = new Set<number>();
let warming = false;
let intent = 0;

function warm(id: number) {
  if (document.hidden || warmed.has(id) || warming) return;
  warming = true;
  const signal = garageDownloadSignal(AbortSignal.timeout(22000));
  void fetch('/models/' + CARS[id].file, { signal, priority: 'low' })
    .then(async (response) => {
      if (!response.ok) return;
      // Drain the stream into the browser cache without decoding or retaining a second model.
      if (response.body) await response.body.pipeTo(new WritableStream());
      warmed.add(id);
    })
    .catch(() => {})
    .finally(() => {
      warming = false;
    });
}

export function hintGarageCar(id: number) {
  clearTimeout(intent);
  const network = (navigator as Network).connection;
  if (!canPrefetchModels(network)) return;
  intent = window.setTimeout(() => warm(id), 350);
}

export function cancelCarHint() {
  clearTimeout(intent);
}

export function carIntent(id: number, disabled: boolean): HTMLAttributes<HTMLButtonElement> {
  if (disabled) return {};
  return {
    // Opening the collection can put a different car under a stationary pointer.
    onPointerMove: (event) => {
      if (event.pointerType === 'mouse' && !event.buttons) hintGarageCar(id);
    },
    onFocus: (event) => {
      if (event.currentTarget.matches(':focus-visible')) hintGarageCar(id);
    },
    onPointerLeave: cancelCarHint,
    onPointerDown: cancelCarHint,
    onBlur: cancelCarHint,
    onKeyDown: cancelCarHint,
  };
}
