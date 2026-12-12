import { expect, test, vi } from 'vitest';
import { pointCount } from '../catDrawing';
import { paintDrawing, type Stroke } from './portrait';
import { roomCamera } from './sheetGeometry';

test('a cropped drawing stays aligned at takeoff and settles squarely on the wall', () => {
  const source = { x: 232, y: 326, width: 432 };
  const wall = { x: 94, y: 179, width: 144 };
  for (const width of [390, 1440]) {
    const start = roomCamera(source, wall, width, 0);
    const [a, b, c, d, x, y] = start.matrix;
    expect(a * wall.width).toBe(source.width);
    expect(a * wall.x + c * wall.y + x).toBeCloseTo(source.x);
    expect(b * wall.x + d * wall.y + y).toBeCloseTo(source.y);
    const middle = roomCamera(source, wall, width, 0.5);
    expect(middle.light).toBeGreaterThan(0);
    expect(middle.matrix[1]).toBeLessThan(0);
    const end = roomCamera(source, wall, width, 1);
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
