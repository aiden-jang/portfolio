import { saveData } from '../../hooks/saveData';
import { lightFinish, lightSettled, type FinishFormat } from './rear-finish-light';

const artwork = import.meta.glob('../../../wing-art/*/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>;
export const lastFrame = 12;
export const formats = {
  short: '(max-width: 599px) and (max-height: 779px)',
  phone: '(max-width: 599px)',
};

export function framePath(size: string, frame: number) {
  return artwork[`../../../wing-art/${size}-rear/${frame}.jpg`];
}

export function createFinishArt(stage: HTMLElement, redraw: () => void) {
  const canvas = stage.querySelector('canvas')!;
  const clay = stage.querySelector<HTMLImageElement>('.rear-clay img')!;
  const paint = stage.querySelector<HTMLImageElement>('.rear-paint img')!;
  const middle = new Map<number, HTMLImageElement>();
  const pending = new Set<number>();
  const decoded = new WeakSet<HTMLImageElement>();
  const anticipate = !saveData();
  let position = 0;
  let format: FinishFormat;
  let lastTime = -1;
  let ready = false;
  let waiting = false;

  function invalidate() {
    lastTime = -1;
    redraw();
  }
  function frame(index: number) {
    if (index === 0) return clay.naturalWidth ? clay : undefined;
    if (index === lastFrame) return paint;
    if (!middle.has(index)) {
      const image = new Image();
      middle.set(index, image);
      pending.add(index);
      image.src = framePath(format, index);
      void image.decode().then(
        () => {
          if (middle.get(index) !== image) return;
          pending.delete(index);
          decoded.add(image);
          if (position > 0 && position < lastFrame && Math.abs(position - index) < 1) invalidate();
        },
        () => {
          if (middle.get(index) !== image) return;
          pending.delete(index);
          if (Math.abs(position - index) < 1) invalidate();
        },
      );
    }
    const image = middle.get(index)!;
    return decoded.has(image) ? image : undefined;
  }
  paint.addEventListener('load', invalidate);
  return {
    draw(size: FinishFormat, time: number, progress: number) {
      if (format !== size) {
        format = size;
        middle.clear();
        pending.clear();
        ready = false;
        lastTime = -1;
      }
      // Only the contact text moves after the final lighting cue.
      time = Math.min(time, lightSettled);
      if (lastTime === time) return ready;
      const previous = position;
      position = progress * lastFrame;
      const canHold = ready && !waiting;
      waiting = false;
      ready = false;
      lastTime = time;
      const width = size === 'short' ? 375 : size === 'phone' ? 390 : 1440;
      // Size the backing store on approach, before the first moving frame.
      if (paint.naturalWidth === width && canvas.width !== width) {
        canvas.width = width;
        canvas.height = paint.naturalHeight;
      }
      if (!progress) {
        // Decode the first blend only once the visitor starts the clay-to-paint sweep.
        if (anticipate && time > 0) frame(1);
        stage.removeAttribute('data-lit');
        return;
      }
      if (progress < 1) {
        const low = Math.floor(position);
        const high = Math.ceil(position);
        const first = frame(low);
        const second = frame(high);
        if (anticipate && position !== previous) {
          const next = position > previous ? Math.ceil(position) + 1 : low - 1;
          if (next > 0 && next < lastFrame) frame(next);
        }
        // Bridge one missed frame. If scrolling outruns decoding, keep the light
        // moving on the endpoint photographs until the current pair catches up.
        waiting = !first && !second && (pending.has(low) || pending.has(high));
        if (canHold && waiting) {
          ready = true;
          return true;
        }
      }
      if (paint.naturalWidth !== width) {
        stage.removeAttribute('data-lit');
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      lightFinish(ctx, size, paint, frame, position, progress, time);
      stage.toggleAttribute('data-lit', progress < 1);
      ready = true;
      return ready;
    },
    dispose() {
      paint.removeEventListener('load', invalidate);
      middle.clear();
    },
  };
}
