import { migrationSteps } from './migrationTransaction';

export function fan(count: number, path: (t: number, i: number) => string) {
  return Array.from({ length: count }, (_, i) => path(i / (count - 1) - 0.5, i));
}

export const upper = fan(
  32,
  (t) =>
    'M68 182 C' +
    (267 + 125 * t) +
    ' ' +
    (182 + t * 180) +
    ' ' +
    (270 + 165 * t) +
    ' ' +
    (76 - t * 246) +
    ' 531 76',
);
export const lower = fan(
  32,
  (t) =>
    'M68 182 C' +
    (263 - 71 * t) +
    ' ' +
    (182 + t * 160) +
    ' ' +
    (367 + 205 * t) +
    ' ' +
    (280 + t * 198) +
    ' 531 280',
);
export const independent = fan(
  23,
  (t) => 'M286 280 C330 ' + (280 - t * 92) + ' 415 ' + (280 + t * 173) + ' 531 280',
);

export const transferRows = migrationSteps.map(({ label }, i) => {
  const y = 76 + i * 125;
  const rise = (i - 1) * 104;
  const roads = fan(
    21,
    (t) =>
      'M73 ' +
      (201 + rise * 0.34) +
      ' C164 ' +
      (201 + rise * 0.34 + 198 * t) +
      ' 170 ' +
      (y + 112 * t) +
      ' 251 ' +
      y,
  );
  return { label, roads, y, origin: 201 + rise * 0.34 };
});
