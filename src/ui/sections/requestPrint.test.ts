import { expect, it, vi } from 'vitest';
import { createRequestPrint } from './requestPrint';

it('keeps the final digit on the canvas until the artwork changes or resizes', () => {
  vi.stubGlobal('window', { devicePixelRatio: 2 });
  try {
    const ink = {
      clearRect: vi.fn(),
      resetTransform() {},
      setTransform() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      closePath() {},
      fill() {},
    };
    let width = 720;
    const print = createRequestPrint({
      getContext: () => ink,
      getBoundingClientRect: () => ({ width, height: 350 }),
    } as unknown as HTMLCanvasElement)!;
    print.resize();
    print.paint(0.97);
    print.paint(1);
    print.resize();
    print.paint(1);
    expect(ink.clearRect).toHaveBeenCalledTimes(1);
    width = 740;
    print.resize();
    print.paint(1);
    print.paint(0.8);
    expect(ink.clearRect).toHaveBeenCalledTimes(3);
  } finally {
    vi.unstubAllGlobals();
  }
});
