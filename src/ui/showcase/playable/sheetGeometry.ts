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

export function measureFlight(
  face: HTMLCanvasElement,
  sheet: SheetGeometry,
  art: HTMLCanvasElement,
  field: HTMLElement,
) {
  const origin = field.getBoundingClientRect();
  const layer = art.parentElement!;
  const native = layer.offsetParent as HTMLElement;
  const wall = {
    x: native.offsetLeft + layer.offsetLeft + art.offsetLeft + art.offsetWidth / 2,
    y: native.offsetTop + layer.offsetTop + art.offsetTop + art.offsetHeight / 2,
    width: Math.min(art.offsetWidth, (art.offsetHeight * W) / H),
  };
  const rect = face.getBoundingClientRect();
  const ratio = sheet.screen.scale / sheet.print.scale;
  const x = rect.left + sheet.screen.x - sheet.print.x * ratio;
  const y = rect.top + sheet.screen.y - sheet.print.y * ratio;
  const source = {
    x: x + (W * ratio) / 2 - origin.left,
    y: y + (H * ratio) / 2 - origin.top,
    width: W * ratio,
  };
  const ray = layer.querySelector<HTMLElement>('.room-ray')!;
  const shade = field.querySelector<HTMLElement>('.room-shade')!;
  return { source, wall, ray, shade };
}

type Frame = { x: number; y: number; width: number };

export function roomCamera(source: Frame, wall: Frame, progress: number) {
  const q = easedProgress(progress, 0, 1);
  const light = q === 1 ? 0 : Math.sin(Math.PI * q);
  const scale = (source.width / wall.width) ** (1 - q);
  // Interpolate the print center, not the room origin, so custom ink stays registered.
  const x = lerp(source.x, wall.x, q);
  const y = lerp(source.y, wall.y, q);
  return {
    matrix: [scale, 0, 0, scale, x - scale * wall.x, y - scale * wall.y],
    ray: wall.width * lerp(-0.86, 1.56, q),
    light,
  };
}
