import { easedProgress as ease } from '../../hooks/useScrollStudy';
import { lerp } from '../../math';
import { requestTiles } from './requestPrint';

type Circle = { x: number; y: number; radius: number };
type Print = { left: number; top: number; width: number; height: number };
const turn = 2 * Math.PI;
const perDigit = requestTiles.length / 3;

// Keep the winding and the nearest radial edge as each stroke changes direction.
const strokes = requestTiles
  .map((tile, i) => {
    const digit = Math.floor(i / perDigit);
    const phi = ((i % perDigit) / perDigit - 0.25) * turn;
    const [a, b, c, d] = tile;
    const dx = (b.x + c.x - a.x - d.x) * 960;
    const dy = (b.y + c.y - a.y - d.y) * 414;
    const flipped = dx * Math.cos(phi) + dy * Math.sin(phi) < 0;
    const reversed = (b.x - a.x) * (d.y - a.y) < (b.y - a.y) * (d.x - a.x);
    const corners = flipped
      ? reversed
        ? [b, a, d, c]
        : [c, d, a, b]
      : reversed
        ? [d, c, b, a]
        : tile;
    const vertices = corners.map((target, k) => {
      const side = k < 2 ? -1 : 1;
      const outer = k === 0 || k === 3;
      const r = outer ? 1.18 : 0.82;
      const angle = phi + side * 0.052;
      return {
        target,
        outer,
        offset: ((side * turn) / requestTiles.length) * 0.306,
        loopX: ([142, 395, 760][digit] + Math.cos(angle) * r * [86, 114, 142][digit]) / 960,
        loopY: (207 + Math.sin(angle) * r * [112, 132, 150][digit]) / 414,
      };
    });
    return { index: i / requestTiles.length, mint: i % 10 === 0, vertices };
  })
  .reverse();

function color(mint: boolean, t: number) {
  const red = lerp(mint ? 190 : 230, 225, t);
  const green = lerp(mint ? 238 : 183, 209, t);
  const blue = lerp(mint ? 226 : 125, 198, t);
  return `rgb(${Math.round(red)} ${Math.round(green)} ${Math.round(blue)})`;
}

export function paintRequestRing(
  ink: CanvasRenderingContext2D,
  globe: Circle,
  print: Print,
  t: number,
  compact: boolean,
) {
  const rotation = ease(t, 0.08, 0.89) * 0.7 - Math.PI * 1.63;
  for (const { index, mint, vertices } of strokes) {
    const rise = ease(t, 0.07 + index * 0.13, 0.265 + index * 0.09);
    if (!rise) continue;
    const start = 0.325 + 0.054 * index;
    const transfer = ease(t, start, start + 0.4);
    const fan = ease(t, 0.33 + 0.08 * index, 0.64 + 0.08 * index);
    const settle = ease(t, 0.54 + 0.055 * index, 0.816 + 0.055 * index);
    const lift = Math.sin(Math.PI * fan) * (compact ? 9 : 35);
    const arc = Math.sin(Math.PI * transfer);
    const base = globe.radius + (compact ? 9 : 18) - arc * (compact ? 24 : 73);
    const length = (compact ? 11 : 23) * rise * (1 + arc * 0.76);
    ink.globalAlpha = rise;
    const path = new Path2D();
    for (const { target, outer, offset, loopX, loopY } of vertices) {
      const theta = index * turn + rotation + offset;
      const radius = outer ? base : base + length;
      const x = globe.x + Math.cos(theta) * radius;
      const y = globe.y + Math.sin(theta) * radius;
      const u = lerp(x, print.left + loopX * print.width, fan) + Math.sin(theta) * lift;
      const v = lerp(y, print.top + loopY * print.height, fan) - Math.cos(theta) * lift;
      path.lineTo(
        lerp(u, print.left + target.x * print.width, settle),
        lerp(v, print.top + target.y * print.height, settle),
      );
    }
    path.closePath();
    if (transfer > 0.25) {
      const shade = (compact ? 2 : 4.9) * transfer;
      ink.save();
      ink.translate(shade, shade);
      ink.fillStyle = '#786d67';
      ink.fill(path);
      ink.restore();
    }
    ink.fillStyle = color(mint, transfer);
    ink.fill(path);
  }
}
