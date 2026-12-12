import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { paintRequestRing } from './requestRing';
import { requestTiles } from './requestPrint';

class Stroke {
  points: [number, number][] = [];
  lineTo(x: number, y: number) {
    this.points.push([x, y]);
  }
  closePath() {}
}
beforeEach(() => {
  vi.stubGlobal('Path2D', Stroke);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const globe = { x: 180, y: 290, radius: 150 };
const print = { left: 24, top: 528, width: 342, height: 240 };
function faces(t: number) {
  const result: Stroke['points'][] = [];
  const ink = {
    fillStyle: '',
    save() {},
    restore() {},
    translate() {},
    fill(path: Stroke) {
      if (this.fillStyle.startsWith('rgb')) result.push(path.points);
    },
  };
  paintRequestRing(ink as unknown as CanvasRenderingContext2D, globe, print, t, true);
  return result;
}

it('builds a segmented rim outside the globe and rewinds without leftover marks', () => {
  expect(faces(0)).toEqual([]);
  const ring = faces(0.32);
  expect(ring).toHaveLength(120);
  for (const stroke of ring) {
    const radii = stroke.map(([x, y]) => Math.hypot(x - globe.x, y - globe.y));
    expect(Math.min(...radii)).toBeGreaterThan(globe.radius);
    expect(Math.max(...radii)).toBeLessThan(globe.radius + 22);
  }
  faces(0.76);
  expect(faces(0.32)).toEqual(ring);
  expect(faces(0)).toEqual([]);
});

it('lands all 120 strokes exactly on the batching print before the crossfade ends', () => {
  const strokes = faces(0.91).reverse();
  expect(strokes).toHaveLength(120);
  requestTiles.forEach((tile, i) => {
    const corners = strokes[i];
    for (const { x, y } of tile) {
      const dx = print.left + x * print.width;
      const dy = print.top + y * print.height;
      expect(corners.some(([u, v]) => Math.hypot(dx - u, dy - v) < 0.001)).toBe(true);
    }
  });
});
