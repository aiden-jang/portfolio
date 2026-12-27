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
