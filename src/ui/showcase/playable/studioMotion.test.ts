import { expect, test, vi } from 'vitest';
import { pointCount } from '../catDrawing';
import { paintDrawing, type Stroke } from './portrait';
import { roomCamera } from './sheetGeometry';

test('a cropped drawing stays aligned at takeoff and settles squarely on the wall', () => {
  const wall = { x: 94, y: 179, width: 144 };
  for (const source of [
    { x: 232, y: 326, width: 432 },
    { x: 720, y: 385, width: 960 },
  ]) {
    const start = roomCamera(source, wall, 0);
    const [a, b, c, d, x, y] = start.matrix;
    expect(a * wall.width).toBe(source.width);
    expect(a * wall.x + c * wall.y + x).toBeCloseTo(source.x);
    expect(b * wall.x + d * wall.y + y).toBeCloseTo(source.y);
    const middle = roomCamera(source, wall, 0.5);
    expect(middle.light).toBeGreaterThan(0);
    expect(middle.matrix[1]).toBe(0);
    const end = roomCamera(source, wall, 1);
    expect(end.light).toBe(0);
    end.matrix.forEach((n, i) => expect(n).toBeCloseTo([1, 0, 0, 1, 0, 0][i]));
  }
});

test('scrubbing the leaf back and forth reveals original marks without trimming the saved drawing', () => {
  const moves: number[] = [];
  const ctx = {
    beginPath: vi.fn(),
    moveTo: (x: number) => moves.push(x),
    lineTo: vi.fn(),
    stroke: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
  const empty = {} as HTMLCanvasElement;
  const marks: Stroke[] = [
    {
      ink: 2,
      points: [
        [56, 32],
        [100, 40],
      ],
    },
    {
      ink: 0,
      points: [
        [130, 90],
        [160, 120],
      ],
    },
  ];
  for (const visible of [pointCount / 2, 0, pointCount]) {
    paintDrawing(ctx, marks, empty, empty, visible);
  }
  expect(moves).toEqual([56, 56, 130]);
  expect(ctx.lineTo).toHaveBeenLastCalledWith(160, 120);
});

test('the print follows a straight path without a dead start or sideways rebound', () => {
  const source = { x: 720, y: 385, width: 960 };
  const wall = { x: 520, y: 178, width: 120 };
  let previousScale = source.width / wall.width;
  for (let i = 1; i <= 40; i++) {
    const [a, b, c, d, x, y] = roomCamera(source, wall, i / 40).matrix;
    expect(a).toBeLessThan(previousScale);
    previousScale = a;
    expect(b).toBe(0);
    expect(c).toBe(0);
    const horizontal = (a * wall.x + x - wall.x) / (source.x - wall.x);
    const vertical = (d * wall.y + y - wall.y) / (source.y - wall.y);
    expect(horizontal).toBeCloseTo(vertical);
  }
});
