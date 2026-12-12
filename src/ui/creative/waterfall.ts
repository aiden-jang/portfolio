// The two totals are measured outcomes. The stagger of individual requests is illustrative.
export const beforeSeconds = 60;
export const afterSeconds = 2;
const count = 120;
export const waterfallRows = Array.from({ length: count }, (_, i) => {
  const offset = i / (count - 1);
  const x =
    i === 0 ? 0 : Math.max(0, 812 * offset + Math.sin(i * 0.74) * 6 + Math.cos(i * 0.23) * 10);
  const width =
    i === count - 1
      ? 960 - x
      : Math.min(
          958 - x,
          50 +
            49 * (0.5 + 0.5 * Math.sin(i * 0.19)) +
            38 * Math.pow(Math.cos(i * 4), 4) +
            12 * (i % 3),
        );
  return { x: Math.round(x), y: +(12 + 1.8 * i).toFixed(1), width: Math.round(width) };
});

export function elapsedLabel(seconds: number) {
  const status =
    seconds < afterSeconds
      ? 'Both loading'
      : seconds < beforeSeconds
        ? 'Batched response ready'
        : 'Both ready';
  return seconds + ' seconds. ' + status;
}
