import { clip, ease, mix } from './interpolation.js';
const ctx = document.querySelector('.pulse').getContext('2d');
function light(x, y, rx, ry, red, alpha) {
  if (rx <= 0 || ry <= 0 || alpha <= 0.001) return;
  const c = ctx;
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, red);
  grad.addColorStop(0.18, '#ff5529ab');
  grad.addColorStop(0.53, '#f8371a32');
  grad.addColorStop(1, '#ed281200');
  c.globalAlpha = clip(alpha);
  c.fillStyle = grad;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
const TAU = 2 * Math.PI;
function beam(c, x, y, r, span, w, color, alpha, from = 0, to = 1) {
  if (alpha < 0.001 || r < 0.1) return;
  c.globalAlpha = clip(alpha);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(x, y, r, Math.PI / 2 + span * (1 - 2 * to), Math.PI / 2 + span * (1 - 2 * from));
  c.stroke();
}
export function trace(p, g, x, y, r, line, fold, lock, ghost) {
  const { w, h, phone, width } = g,
    c = ctx;
  c.clearRect(0, 0, w, h);
  c.globalCompositeOperation = 'lighter';
  const k = ease(p, 0.105, 0.36),
    peak = ease(p, 0.2, 0.54) * (1 - ease(p, 0.56, 0.85));
  const core = 1 - ease(p, 0.37, 0.53),
    s = Math.min(w, h),
    small = phone ? 0.78 : 1;
  const thickness = (0.82 + peak * 0.9) * small;
  const radius = Math.max(1, r);
  const len = mix(
    Math.max(1.4 * w, TAU * radius * 0.5 * (1 - ease(p, 0.41, 0.54))),
    width * 0.5,
    lock,
  );
  const angle = Math.min(Math.PI, len / radius);
  const halo = clampRadius(s * 0.27 * k, 30, 240);
  light(x, y, halo, halo, '#ffae6a', core * 0.55);
  if (core > 0.001) {
    light(x, y, (0.08 + 0.19 * k) * w, 5 + 11 * k, '#ffd096', 0.55 * core);
    light(x, y, 13 + k * 31, 13 + k * 31, '#ffe6ae', 0.84 * core);
    c.globalAlpha = core;
    c.beginPath();
    c.arc(x, y, (3.6 + 3.4 * k) * small, 0, TAU);
    c.fillStyle = '#ffe5a5';
    c.fill();
  }
  // Secondary pressure waves have a different parallax to the sharp lower edge.
  const field = ghost * (1 - ease(p, 0.46, 0.647));
  if (field > 0.001) {
    for (let j = 1; j <= 6; j++) {
      const rr = radius * (1 + 0.24 * j) + s * 0.011 * j;
      beam(
        c,
        x,
        y,
        rr,
        Math.PI,
        j === 1 ? 1.1 : 0.75,
        j % 2 ? '#ff805d' : '#ecc8aa',
        field * (0.29 / (0.43 + j * 0.59)),
      );
      if (j === 2 || j === 4) {
        const a = p * 0.6 + j * 0.08;
        beam(c, x, y, rr, Math.PI, 1.45, '#ffb282', field * 0.72, a, a + 0.052);
        beam(c, x, y, rr, Math.PI, 1.25, '#ffad87', field * 0.66, a - 0.51, a - 0.45);
      }
    }
    // The ticks never overlap. One path per opacity avoids 96 separate strokes.
    const inner = radius * 1.16;
    c.lineWidth = 0.8;
    c.strokeStyle = '#ffd4b7';
    for (const major of [false, true]) {
      const outer = inner + (major ? 7 : 2.3) * small;
      c.globalAlpha = field * (major ? 0.47 : 0.19);
      c.beginPath();
      for (let j = 0; j < 96; j++) {
        if ((j % 8 === 0) !== major) continue;
        const a = (j * TAU) / 96,
          dx = Math.cos(a),
          dy = Math.sin(a);
        c.moveTo(x + dx * inner, y + dy * inner);
        c.lineTo(x + dx * outer, y + dy * outer);
      }
      c.stroke();
    }
  }
  const arc = ease(p, 0.04, 0.185) * (0.57 + 0.39 * k) * (1 - ease(p, 0.866, 0.976));
  const accent = ease(p, 0.29, 0.54) * (1 - ease(p, 0.62, 0.87));
  if (accent > 0.01) light(x, line, w * 0.53, h * 0.123, '#ff6337', accent * 0.39);
  for (const [size, a] of [
    [42, 0.025],
    [22, 0.051],
    [11, 0.085],
    [5, 0.17],
    [2.4, 0.32],
    [1, 0.96],
  ]) {
    beam(c, x, y, radius, angle, thickness * size, size <= 1 ? '#ff9a64' : '#ff4722', arc * a);
  }
  if (peak > 0.004) {
    // Glint rolls along the lower tangent, then comes to rest under the edit.
    const drift = 0.26 * Math.sin((p - 0.514) * 10) * (1 - lock);
    const offset = drift * Math.min(1.42, angle);
    const X = x + Math.sin(offset) * r,
      Y = y + Math.cos(offset) * r;
    const f = s * 0.103 * small;
    light(X, Y, f * 2.9, f * 0.14, '#ff9960', peak * 0.47);
    light(X, Y, f * 0.6, f * 0.57, '#ffdb98', peak * 0.49);
  }
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
}
function clampRadius(n, a, b) {
  return Math.min(b, Math.max(a, n));
}
