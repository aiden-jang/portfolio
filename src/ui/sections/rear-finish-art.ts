import { lightFinish, type FinishFormat } from './rear-finish-light';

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
  const middle = new Map<number, HTMLImageElement | null>();
  let format: FinishFormat;
  let lastTime = -1;
  let ready = false;

  function invalidate() {
    lastTime = -1;
    redraw();
  }
  function frame(index: number) {
    if (index === 0) return clay.naturalWidth ? clay : undefined;
    if (index === lastFrame) return paint;
    if (!middle.has(index)) {
      const size = format;
      const image = new Image();
      middle.set(index, null);
      image.src = framePath(size, index);
      void image.decode().then(
        () => {
          if (size === format) {
            middle.set(index, image);
            invalidate();
          }
        },
        () => {
          // A missing middle frame leaves both endpoint photographs usable.
        },
      );
    }
    return middle.get(index) ?? undefined;
  }
  paint.addEventListener('load', invalidate);
  return {
    draw(size: FinishFormat, time: number, progress: number) {
      if (format !== size) {
        format = size;
        middle.clear();
        lastTime = -1;
      }
      if (lastTime === time) return ready;
      ready = false;
      lastTime = time;
      if (!progress) {
        stage.removeAttribute('data-lit');
        return;
      }
      const position = progress * lastFrame;
      if (progress < 1) {
        frame(Math.floor(position));
        frame(Math.ceil(position));
      }
      const width = size === 'short' ? 375 : size === 'phone' ? 390 : 1440;
      if (paint.naturalWidth !== width) {
        stage.removeAttribute('data-lit');
        return;
      }
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = paint.naturalHeight;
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
