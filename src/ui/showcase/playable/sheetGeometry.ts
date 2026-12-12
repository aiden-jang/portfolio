import { easedProgress } from '../../../hooks/useScrollStudy';
import { lerp } from '../../../math';
import { H, W, type Stroke, type XY } from './portrait';

export type Projection = { scale: number; x: number; y: number };
export type SheetGeometry = { screen: Projection; print: Projection; first?: XY };
export const identity: Projection = { scale: 1, x: 0, y: 0 };

function bounds(strokes: Stroke[]) {
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  for (const stroke of strokes) {
    for (const [x, y] of stroke.points) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return { left, right, top, bottom };
}

export function screenProjection(width: number, height: number, strokes: Stroke[]): Projection {
  let scale = Math.min(width / (width < 740 ? 790 : 900), height / 820);
  const center = { x: width / 2, y: height * 0.475 };
  if (strokes.length) {
    // Rotation or a shorter window must keep marks made at the old edges in reach.
    const b = bounds(strokes);
    const halfWidth = Math.max(W / 2 - b.left, b.right - W / 2, 1) + 5;
    const top = Math.max(H / 2 - b.top, 1) + 5;
    const bottom = Math.max(b.bottom - H / 2, 1) + 5;
    scale = Math.min(scale, center.x / halfWidth, center.y / top, (height - center.y) / bottom);
  }
  return {
    scale,
    x: center.x - (W / 2) * scale,
    y: center.y - (H / 2) * scale,
  };
}

export function printProjection(strokes: Stroke[]): Projection {
  if (!strokes.length) return identity;
  const b = bounds(strokes);
  const scale = Math.min(
    1.55,
    (W - 110) / (b.right - b.left + 12),
    (H - 72) / (b.bottom - b.top + 12),
  );
  return {
    scale,
    x: W / 2 - ((b.left + b.right) / 2) * scale,
    y: H / 2 - ((b.top + b.bottom) / 2) * scale,
  };
}

export function inkPoint(face: HTMLCanvasElement, p: Projection, x: number, y: number): XY {
  const r = face.getBoundingClientRect();
  return [(x - r.left - p.x) / p.scale, (y - r.top - p.y) / p.scale];
}

export function printedAreaOnScreen(face: HTMLCanvasElement, sheet: SheetGeometry) {
  const rect = face.getBoundingClientRect();
  const ratio = sheet.screen.scale / sheet.print.scale;
  const x = rect.left + sheet.screen.x - sheet.print.x * ratio;
  const y = rect.top + sheet.screen.y - sheet.print.y * ratio;
  return {
    x: x + (W * ratio) / 2,
    y: y + (H * ratio) / 2,
    width: W * ratio,
    height: H * ratio,
  };
}

type Frame = { x: number; y: number; width: number };

export function roomCamera(source: Frame, wall: Frame, width: number, progress: number) {
  const q = easedProgress(progress, 0.094, 1);
  const light = q === 1 ? 0 : Math.sin(Math.PI * q);
  const scale = (source.width / wall.width) ** (1 - q);
  const compact = width < 740;
  const roll = -(compact ? 0.035 : 0.066) * light;
  const a = scale * Math.cos(roll);
  const b = scale * Math.sin(roll);
  const x = lerp(source.x, wall.x, q) + light * (compact ? -6 : 72);
  const y = lerp(source.y, wall.y, q) + light * 5;
  // Rotate around the ink, including when the visitor drew off-center.
  return {
    matrix: [a, b, -b, a, x - a * wall.x + b * wall.y, y - b * wall.x - a * wall.y],
    ray: wall.width * lerp(-0.86, 1.56, q),
    light,
  };
}
