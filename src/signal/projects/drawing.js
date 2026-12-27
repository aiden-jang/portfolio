import { offset } from './strand';
export function stars(canvas, phone) {
  canvas.width = phone ? 780 : 1860;
  canvas.height = phone ? 1648 : 1236;
  const c = canvas.getContext('2d');
  if (!c) return;
  let seed = 74137;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < (phone ? 183 : 318); i++) {
    const x = rand() * canvas.width,
      y = rand() * canvas.height;
    const r = 0.35 + Math.pow(rand(), 7) * 1.8;
    c.fillStyle = 'rgba(212,226,255,' + (0.09 + rand() * 0.56) + ')';
    if (r > 1.4) {
      c.shadowColor = '#84c6ff';
      c.shadowBlur = 6;
    }
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
  }
}
export function fibers(canvas, after) {
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  if (!ctx) return false;
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  const cx = w * 0.77,
    cy = h * 0.5;
  function flash(x, y, r, color, alpha) {
    ctx.globalAlpha = alpha;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(0.36, color + '4a');
    glow.addColorStop(1, color + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  flash(cx, cy, 305, '#ff350c', 0.38);
  flash(cx, cy, 82, '#ff430f', 0.85);
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#7295ff00');
  grad.addColorStop(0.14, '#909fff');
  grad.addColorStop(0.4, '#fa5635');
  grad.addColorStop(0.65, '#f95322');
  grad.addColorStop(0.77, '#ffd19a');
  grad.addColorStop(1, '#ff582700');
  const traceCount = after ? 1 : 120;
  for (let i = 0; i < traceCount; i++) {
    let t = after ? 0 : (i / 119) * 2 - 1;
    const orbit = t * Math.PI,
      amt = Math.cos(orbit * 2.2);
    ctx.strokeStyle = grad;
    ctx.globalAlpha = after ? 0.94 : 0.21 + (0.22 * (1 + Math.cos(i * 0.65))) / 2;
    ctx.lineWidth = after ? 5 : 1.05 + amt * 0.29;
    ctx.beginPath();
    const point = (f) => {
      const x = cx * f;
      return [x, cy + (after ? 0 : offset(f, t))];
    };
    for (let n = 0; n <= 140; n++) {
      const p = point(n / 140);
      if (n === 0) ctx.moveTo(...p);
      else ctx.lineTo(...p);
    }
    ctx.stroke();
    if (!after && i % 3 === 0) {
      const u = 0.15 + ((i * 71) % 113) / 152;
      const [x, y] = point(u);
      flash(x, y, 11, '#ff5e31', 0.39);
      flash(x, y, 3, '#ffcf92', 0.94);
    }
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(w, cy);
  ctx.lineWidth = 3;
  ctx.strokeStyle = grad;
  ctx.globalAlpha = 0.92;
  ctx.stroke();
  flash(cx, cy, 26, '#ff9c47', 1);
  flash(cx, cy, 11, '#ffffd1', 1);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  return true;
}
