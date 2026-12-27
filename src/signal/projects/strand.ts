// The poster and live canvas use the same 1500 × 960 coordinate space.
export function offset(f: number, t: number) {
  const arc = Math.sin(f * Math.PI);
  return (
    arc * Math.sin(f * 3 + t * 2.5) * 68 +
    Math.pow(arc, 1.4) * t * 368 +
    Math.cos(f * 3.4 + t) * 64 * (1 - f) +
    t * (1 - f) * 60
  );
}

export function requestTraces() {
  return Array.from({ length: 60 }, (_, i) => {
    const t = (i / 59) * 2 - 1;
    return (
      'M' +
      Array.from({ length: 22 }, (_, n) =>
        [n * 55, Math.round(480 + offset(n / 21, t))].join(','),
      ).join(' ')
    );
  }).join('');
}
