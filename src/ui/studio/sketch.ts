import { paintCat, pointCount } from '../showcase/catDrawing';
import type { Stroke } from '../showcase/playable/portrait';
import { colors } from './draft';

const inks = colors.map(({ color }) => color);
export function draw(pad: HTMLCanvasElement, strokes: Stroke[] | null) {
  const c = pad.getContext('2d')!;
  c.clearRect(0, 0, 960, 600);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  if (!strokes) {
    const [blue, r, g, v] = inks;
    paintCat(pad, pointCount, blue);
    c.lineWidth = 5;
    c.strokeStyle = blue;
    c.stroke(
      new Path2D(
        'M456 278 Q466 293 477 278 Q489 293 498 278 M477 278v-5 M587 464 Q735 454 732 350 C732 309 696 301 687 348 Q680 408 610 416',
      ),
    );
    c.strokeStyle = g;
    c.stroke(
      new Path2D('M366 338 Q441 368 590 340 M363 347 Q471 379 593 348 M472 359 a14 14 0 1 0 1 0'),
    );
    c.fillStyle = r;
    c.fill(
      new Path2D(
        'M467 266 L487 266 Q477 287 467 266 M714 142 C680 86 644 132 709 186 C783 164 766 104 714 142Z',
      ),
    );
    c.strokeStyle = r;
    c.stroke(
      new Path2D(
        'M677 100l-7-23M694 99l3-25 M711 105 722 85M364 293l4-10M374 295l4-10M383 296l4-10M561 293l4-10M571 295l4-10M580 296l4-10',
      ),
    );
    c.strokeStyle = v;
    c.stroke(
      new Path2D(
        'M212 183 Q216 215 234 217 Q214 218 212 239 Q210 218 190 217 Q210 215 212 183 M239 161v20M229 171h20M290 370l2 24M278 383l26-3M766 281l3 19M756 293l21-5',
      ),
    );
    c.strokeStyle = '#b8ac95';
    c.lineWidth = 3;
    c.stroke(new Path2D('M262 478q120 10 418-1 M357 490q91 2 229-1'));
    return;
  }
  c.lineWidth = 7;
  for (const s of strokes) {
    c.strokeStyle = c.fillStyle = inks[s.ink];
    c.beginPath();
    if (s.points.length === 1) {
      c.arc(...s.points[0], 3.5, 0, Math.PI * 2);
      c.fill();
      continue;
    }
    for (const pt of s.points) c.lineTo(...pt);
    c.stroke();
  }
}
