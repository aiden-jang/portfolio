import { easedProgress as ease } from '../../hooks/useScrollStudy';
import { lerp } from '../../math';

// Markers are in source pixels. The same object-fit crop positions the photograph and its light.
const shots = {
  desktop: {
    x: 1010,
    y: 513,
    scale: 1,
    roof: [893, 375],
    lamps: [
      [1101, 635],
      [1289, 552],
    ],
  },
  phone: {
    x: 205,
    y: 480,
    scale: 0.475,
    roof: [154, 420],
    lamps: [
      [250, 539],
      [340, 504],
    ],
  },
  short: {
    x: 195,
    y: 452,
    scale: 0.45,
    roof: [150, 388],
    lamps: [
      [238, 502],
      [324, 472],
    ],
  },
};
export type FinishFormat = keyof typeof shots;
type Stops = [number, string][];
export const lightSettled = 0.849;
type Frame = (index: number) => HTMLImageElement | undefined;

export function lightFinish(
  ctx: CanvasRenderingContext2D,
  size: FinishFormat,
  painted: HTMLImageElement,
  frame: Frame,
  position: number,
  progress: number,
  time: number,
) {
  const { x, y, scale, roof, lamps } = shots[size];
  const { width, height } = ctx.canvas;
  const travel = lerp(-477, 499, progress);
  const center = x + travel * scale;
  // The gradient travels 300 source pixels per unit and shifts left half a pixel per row.
  const leftEdge = (offset: number) =>
    Math.max(0, Math.floor(center + offset * scale - (height - y) / 2) - 1);
  const rightEdge = (offset: number) =>
    Math.min(width, Math.ceil(center + offset * scale + y / 2) + 1);
  const band = (stops: Stops, mode: GlobalCompositeOperation, left = 0, right = width) => {
    const gradient = ctx.createLinearGradient(
      x + (travel - 120) * scale,
      y - 60 * scale,
      x + (travel + 120) * scale,
      y + 60 * scale,
    );
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, 0, right - left, height);
    ctx.clip();
    ctx.globalCompositeOperation = mode;
    ctx.fillStyle = gradient;
    ctx.fillRect(left, 0, right - left, height);
    ctx.restore();
  };

  function pool(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    angle: number,
    stops: Stops,
    opacity: number,
    shade = false,
  ) {
    if (!opacity) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.globalCompositeOperation = shade ? 'source-over' : 'screen';
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(rx * scale, ry * scale);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    ctx.fillStyle = gradient;
    const extent = shade ? 8 : 1;
    ctx.fillRect(-extent, -extent, extent * 2, extent * 2);
    ctx.restore();
  }

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  if (progress < 1) {
    // Only the lit edge uses the intermediate finishes. Either still can stand alone while decoding.
    const low = Math.floor(position);
    const first = frame(low);
    const second = frame(low + 1);
    if (first || second) {
      const left = leftEdge(-75);
      const right = rightEdge(60);
      const strip = (image: HTMLImageElement) => {
        const span = right - left;
        if (span > 0) ctx.drawImage(image, left, 0, span, height, left, 0, span, height);
      };
      strip(first ?? second!);
      if (first && second && position !== low) {
        ctx.globalAlpha = position - low;
        strip(second);
        ctx.globalAlpha = 1;
      }
      band(
        [
          [0.25, 'transparent'],
          [0.52, '#000b'],
          [0.7, 'transparent'],
        ],
        'destination-in',
        left,
        right,
      );
    }
    ctx.globalCompositeOperation = 'destination-over';
    const end = rightEdge(48);
    ctx.drawImage(painted, 0, 0, end, height, 0, 0, end, height);
    // Erase only the fading edge, including any fringe of the wider intermediate strip.
    band(
      [
        [0.34, 'black'],
        [0.5, '#0008'],
        [0.66, 'transparent'],
      ],
      'destination-in',
      leftEdge(-48),
      rightEdge(60),
    );
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = ease(progress, 0.92, 1);
    if (ctx.globalAlpha) ctx.drawImage(painted, 0, 0);
  }
  const beam = ease(time, 0.065, 0.258) * (1 - ease(time, 0.57, 0.766));
  if (beam) {
    ctx.globalAlpha = beam;
    band(
      [
        [0, '#03020427'],
        [0.37, '#03020400'],
        [0.61, '#05030900'],
        [1, '#06040a4b'],
      ],
      'source-over',
    );
    const top = y + travel * 0.49 * scale;
    pool(
      center,
      top,
      73,
      202,
      0.465,
      [
        [0, '#fff4d79a'],
        [0.26, '#ffd99255'],
        [1, '#ffb97400'],
      ],
      beam,
    );
    pool(
      center,
      top,
      36,
      216,
      0.465,
      [
        [0, '#fff3cb70'],
        [1, '#ffaa5500'],
      ],
      beam,
    );
  }
  pool(
    roof[0],
    roof[1],
    117,
    36,
    -0.22,
    [
      [0, '#fffde8'],
      [0.16, '#ffdfb798'],
      [1, '#ff923800'],
    ],
    ease(time, 0.25, 0.34) * (1 - 0.76 * ease(time, 0.35, 0.49)),
  );

  const on = ease(time, 0.59, 0.678) * (1 - 0.35 * ease(time, 0.695, 0.819));
  pool(
    x,
    y,
    580,
    354,
    0.31,
    [
      [0, '#04051000'],
      [0.49, '#0304080a'],
      [0.91, '#0303076b'],
      [1, '#02030692'],
    ],
    ease(time, 0.571, lightSettled),
    true,
  );
  for (const [lx, ly] of lamps) {
    pool(
      lx,
      ly,
      93,
      76,
      -0.37,
      [
        [0, '#ff7045'],
        [0.12, '#ff1300d4'],
        [0.43, '#f007004d'],
        [1, '#d8120000'],
      ],
      on,
    );
    pool(
      lx,
      ly,
      12,
      15,
      0.32,
      [
        [0, '#fffde3'],
        [0.45, '#ffb852'],
        [1, '#fe310000'],
      ],
      on,
    );
    pool(
      lx - 9 * scale,
      ly + 188 * scale,
      42,
      93,
      0.42,
      [
        [0, '#ff4225a6'],
        [0.44, '#e4160061'],
        [1, '#ba080000'],
      ],
      on,
    );
  }
  pool(
    lamps[0][0] + 80 * scale,
    lamps[0][1] + 141 * scale,
    222,
    60,
    -0.5,
    [
      [0, '#ff24005b'],
      [0.35, '#ff18003f'],
      [1, '#ff220000'],
    ],
    on,
  );
  ctx.restore();
}
