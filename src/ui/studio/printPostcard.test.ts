import { PNG } from 'pngjs';
import { describe, expect, it, vi } from 'vitest';
import { printPostcard } from './printPostcard';

function postcard(result: Blob | null, pixels?: Uint8ClampedArray) {
  const noop = () => {};
  const context = {
    drawImage: vi.fn(),
    getImageData: () => ({ width: 2, height: 2, data: pixels }),
    fillText: vi.fn(),
    measureText: (text: string) => ({ width: text.length * 30 }),
    fillRect: noop,
    beginPath: noop,
    ellipse: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
  };
  const card = {
    getContext: () => context,
    toBlob: vi.fn((encode: BlobCallback) => encode(result)),
  };
  const room = {} as HTMLCanvasElement;
  return { context, card: card as unknown as HTMLCanvasElement, room };
}

describe('Studio postcard', () => {
  it('prints the room with the whole note wrapped in the space left of the postmark', async () => {
    const png = new Blob(['picture'], { type: 'image/png' });
    const { card, room, context } = postcard(png);
    const note = 'You noticed the little things. You made a rainy walk feel like home.';
    expect(await printPostcard(card, room, note)).toBe(png);
    expect(card.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/png');
    expect(context.drawImage).toHaveBeenCalledWith(room, 46, 46, 1708, 963);
    const lines = context.fillText.mock.calls.filter(([, , y]) => y > 1009);
    expect(lines).toHaveLength(2);
    expect(lines.map(([line]) => line).join(' ')).toBe(note);
    expect(lines.every(([, x, , limit]) => x + limit < 1464)).toBe(true);
  });

  it('exports intact RGBA scanlines when native encoding is unavailable', async () => {
    const pixels = new Uint8ClampedArray([
      30, 20, 10, 255, 70, 60, 50, 128, 90, 80, 75, 0, 10, 0, 245, 255,
    ]);
    const { card, room } = postcard(null, pixels);
    const result = await printPostcard(card, room, 'For Bean');
    expect(result.type).toBe('image/png');
    const image = PNG.sync.read(Buffer.from(await result.arrayBuffer()));
    expect([image.width, image.height]).toEqual([2, 2]);
    expect([...image.data]).toEqual([...pixels]);
  });
});
