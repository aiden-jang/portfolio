export const clip = (t) => Math.max(0, Math.min(1, t));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t, a, b) => {
  const x = clip((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
