import { lerp } from '../../math';
import { requestTiles } from '../sections/requestPrint';
import { requestGrid } from './requestGrid';

type Point = { x: number; y: number };
type Box = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

function step(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function fill(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  ink: string | CanvasGradient,
  depth = 0,
) {
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (const p of points) ctx.lineTo(p.x + depth * 0.85, p.y + depth);
  ctx.closePath();
  ctx.fill();
}

const traceInk = [
  [160, 188, 251],
  [160, 188, 251],
  [160, 188, 251],
];

function paint(ctx: CanvasRenderingContext2D, from: Box, to: Box, time: number) {
  const lift = from.width < 440 ? 24 : 58;
  requestTiles.forEach((tile, index) => {
    const t = step((time - 0.04 - (0.16 * index) / (requestTiles.length - 1)) / 0.68);
    const row = requestGrid[index];
    const wave = Math.sin(t * Math.PI) * lift * Math.sin(0.019 * index + 1);
    const taper = step((t - 0.65) / 0.35);
    const points = tile.map((v, k) => {
      const x =
        (row.x + row.width / 2 + (k === 1 || k === 2 ? 1 : -1) * lerp(row.width / 2, 9, taper)) /
        960;
      const y = (row.y + row.height / 2 + (k > 1 ? 1 : -1) * lerp(row.height / 2, 6, taper)) / 240;
      return {
        x: lerp(from.left + v.x * from.width, to.left + x * to.width, t) + wave * 0.62,
        y: lerp(from.top + v.y * from.height, to.top + y * to.height, t) - wave,
      };
    });
    const depth = (from.width / 960) * 13 * (1 - t);
    if (depth > 0.3) {
      fill(ctx, points, '#090e10', depth);
      fill(ctx, points, '#38544d', depth * 0.7);
      fill(ctx, points, '#71978a', depth * 0.4);
    }
    const [a, b] = points;
    const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    const tone = 0.5 + 0.5 * Math.cos(index * 0.21);
    const warm = index === 119 || index === 56 || index === 32;
    const colors = warm
      ? [
          [228, 116, 61],
          [255, 190, 103],
          [255, 249, 196],
        ]
      : [
          [40 + 25 * tone, 100 + 42 * tone, 88 + 32 * tone],
          [124 + 70 * tone, 194 + 32 * tone, 170 + 28 * tone],
          [247, 248, 221],
        ];

    colors.forEach((color, j) => {
      const channels = color.map((v, k) => Math.round(lerp(v, traceInk[j][k], t)));
      gradient.addColorStop([0, 0.63, 1][j], 'rgb(' + channels.join(',') + ')');
    });
    fill(ctx, points, gradient);
  });
}

export function drawRequestPoster(canvas: HTMLCanvasElement | null) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  const bounds = { left: 0, top: 0, width: canvas.width, height: canvas.height };
  ctx.clearRect(0, 0, bounds.width, bounds.height);
  paint(ctx, bounds, bounds, 0);
  canvas.dataset.drawn = '';
}

export function animateRequests(from: DOMRect) {
  const trace = document.querySelector('.request-grid');
  if (
    !trace ||
    !from.width ||
    from.top >= innerHeight ||
    from.bottom <= 0 ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  const to = trace.getBoundingClientRect();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scale = Math.min(2, devicePixelRatio);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  canvas.className = 'request-transfer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  ctx.scale(scale, scale);
  const start = performance.now();
  let raf = 0;
  const clear = () => {
    cancelAnimationFrame(raf);
    canvas.remove();
    window.removeEventListener('resize', clear);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', clear);
    document.removeEventListener('pointerdown', clear, true);
    document.removeEventListener('keydown', clear, true);
  };
  const onScroll = () => {
    if (scrollY > 1) clear();
  };
  function tick(now: number) {
    const t = (now - start) / 755;
    if (t >= 1) return clear();
    ctx!.clearRect(0, 0, innerWidth, innerHeight);
    ctx!.globalAlpha = 1 - step((t - 0.725) / 0.185);
    paint(ctx!, from, to, t);
    raf = requestAnimationFrame(tick);
  }
  window.addEventListener('resize', clear);
  window.addEventListener('scroll', onScroll);
  document.addEventListener('visibilitychange', clear);
  document.addEventListener('pointerdown', clear, true);
  document.addEventListener('keydown', clear, true);
  tick(start);
  return clear;
}
