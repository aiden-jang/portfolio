import { render, tried, prepareLens } from './projection.js';
import { clip, ease, mix } from './interpolation.js';
import { trace } from './pulse.js';
import { wireEditor } from './projects.js';
// Both the upward and downward camera move are a pure function of scroll.
// No delayed callbacks own a frame. Interruptions immediately change direction.
const $ = (s) => document.querySelector(s);
const px = (v) => v.toFixed(3) + 'px';
const frame = $('.passage'),
  work = $('.works'),
  nav = $('.siteNav'),
  band = $('.passage>.sectionLine');
const orbit = $('.orbit'),
  planet = $('.orbit .planet'),
  pin = $('.planet i:nth-child(4)'),
  geo = $('.geo');
const readings = $('.readings'),
  copy = $('.orbit .copy');
const source = $('.source'),
  heading = $('.source .copy'),
  bench = $('.bench'),
  box = $('.source .editor');
const file = box.querySelector('.file'),
  status = box.querySelector('.status'),
  mark = box.querySelector('mark');
const pulse = $('.pulse'),
  world = $('.world'),
  ctx = pulse.getContext('2d'),
  media = matchMedia('(prefers-reduced-motion: reduce)');
let frameData,
  previous = -2,
  lastWidth = 0,
  lastHeight = 0,
  lastTime = 0,
  soft = 0,
  release = 0;
let live = false,
  dirty = true;
const notify = () => {
  dirty = true;
  window.dispatchEvent(new Event('scroll'));
};
export const warmLens = prepareLens(world, notify);
function invalidate() {
  lastWidth = 0;
  notify();
}
document.fonts.ready.then(invalidate);
new ResizeObserver(() => {
  if (frameData && (source.offsetHeight !== frameData.sh || orbit.offsetHeight !== frameData.oh))
    invalidate();
}).observe(source);
media.addEventListener('change', invalidate);
wireEditor(box, invalidate, notify);
const set = (node, key, v) => node.style.setProperty('--' + key, v);
const fade = (node, n) => {
  const v = n.toFixed(4);
  if (node.style.opacity !== v) node.style.opacity = v;
};
const gate = (node, off) => {
  if (node.inert !== off) node.inert = off;
};
const place = (node, x, y, s = 1) => {
  node.style.transform = 'translate3d(' + px(x) + ',' + px(y) + ',0) scale(' + s.toFixed(6) + ')';
};
const opt = { passive: true };
addEventListener(
  'wheel',
  (ev) => {
    if (!ev.ctrlKey && (ev.deltaMode || Math.abs(ev.deltaY) > 34))
      release = performance.now() + 300;
  },
  opt,
);
for (const t of ['pointerdown', 'touchstart', 'keydown'])
  addEventListener(t, () => (release = 0), opt);
function measure(w, h, still) {
  work.classList.toggle('tracking', !still);
  lastWidth = w;
  lastHeight = h;
  previous = -2;
  if (still) {
    frameData = null;
    return;
  }
  const phone = w <= 720 || h <= 530;
  const H = h,
    N = nav.getBoundingClientRect().height;
  set(work, 'glass', px(H));
  const A = orbit.offsetHeight + band.offsetHeight;
  // On a short screen, give the first project its natural reading length.
  const stick = Math.min(N, H - A),
    inset = N - stick;
  set(work, 'inset', px(inset));
  const sh = source.offsetHeight;
  const deck = Math.ceil(Math.max(sh + inset, H - stick));
  const ride = Math.round(
    Math.max(phone ? 655 : 900, Math.min(phone ? 1090 : 1760, H * (phone ? 1.075 : 1.42))),
  );
  set(work, 'stick', px(stick));
  set(work, 'deck', px(deck));
  const hold = Math.round(Math.max(160, Math.min(260, H * 0.25)));
  set(work, 'hold', px(hold));
  set(work, 'ride', px(ride));
  const kept = bench.style.transform;
  bench.style.transform = 'none';
  const pr = frame.getBoundingClientRect(),
    or = orbit.getBoundingClientRect(),
    br = bench.getBoundingClientRect();
  const restored = box.classList.contains('restored');
  const mr = (restored ? box.querySelector('.inkAnchor') : mark).getBoundingClientRect();
  const width = restored
    ? parseFloat(getComputedStyle(box.querySelector('.editrow')).fontSize) * 2.1
    : mr.width;
  const tx = mr.x + width * (restored ? -0.5 : 0.5),
    ty = stick + mr.bottom - pr.top + (restored ? 2 : -0.5);
  const bx = tx - br.left,
    by = ty - (stick + br.top - pr.top);
  bench.style.transform = kept;
  frameData = {
    w,
    h: H,
    sh,
    oh: orbit.offsetHeight,
    ride,
    hold,
    stick,
    phone,
    restored,
    bx,
    by,
    tx,
    ty,
    width,
    sx: or.left + planet.offsetLeft + planet.offsetWidth * 0.5,
    sy: stick + or.top - pr.top + planet.offsetTop + planet.offsetHeight * 0.24,
    radius: planet.offsetWidth * 0.75,
    scale: Math.min(2, devicePixelRatio || 1, Math.sqrt(2320000 / (w * H))),
    glscale: Math.min(phone ? 1.65 : 1.32, devicePixelRatio || 1, Math.sqrt(1420000 / (w * H))),
  };
  const d = frameData.scale;
  if (pulse.width !== Math.round(w * d) || pulse.height !== Math.round(H * d)) {
    pulse.width = Math.round(w * d);
    pulse.height = Math.round(H * d);
  }
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
export function layout() {
  const w = innerWidth,
    h =
      w <= 720 && innerHeight > innerWidth
        ? Math.min(innerHeight, $('.open').offsetHeight)
        : innerHeight;
  const tracking = !media.matches;
  if (w !== lastWidth || h !== lastHeight || Boolean(frameData) !== tracking)
    measure(w, h, media.matches);
  return frameData;
}
export function stops() {
  const d = layout(),
    first = scrollY + work.getBoundingClientRect().top - nav.getBoundingClientRect().height;
  if (!d)
    return {
      first,
      start: first,
      end: scrollY + source.getBoundingClientRect().top - nav.offsetHeight,
    };
  const start = work.offsetTop - d.stick + d.hold;
  return { first, start, end: start + d.ride };
}
function settled(t) {
  const done = t === 1;
  gate(source, !done);
  gate(orbit, done);
  gate(band, done);
  source.classList.toggle('on', done);
  source.style.opacity = done ? '1' : '0';
  orbit.style.visibility = done ? 'hidden' : '';
  for (const el of [copy, readings, band, geo, pin, planet, heading, file, status, bench]) {
    el.style.removeProperty('opacity');
    el.style.removeProperty('transform');
    el.style.removeProperty('translate');
  }
  if (done) fade(band, 0);
  copy.style.removeProperty('--lift');
  bench.style.removeProperty('will-change');
  planet.style.removeProperty('scale');
  world.style.opacity = pulse.style.opacity = '0';
  for (const key of ['breath', 'underline', 'row', 'context', 'chrome', 'soften'])
    source.style.removeProperty('--' + key);
  for (const key of ['shadow', 'stars']) orbit.style.removeProperty('--' + key);
  if (!done) source.style.removeProperty('opacity');
}
export function signal(queue, auto) {
  const g = layout();
  if (!g) {
    if (previous !== -3) {
      settled(0);
      source.classList.remove('on');
      gate(source, false);
      gate(orbit, false);
      gate(band, false);
      previous = -3;
    }
    return { p: 0, active: true };
  }
  const { w, h, sy, sx, tx, ty, ride, stick, phone, radius } = g;
  const raw = clip((scrollY - work.offsetTop + stick - g.hold) / ride);
  if (!tried && scrollY > work.offsetTop - h * 0.78) warmLens();
  const now = performance.now(),
    dt = Math.min(50, now - lastTime);
  lastTime = now;
  if (
    !auto &&
    now < release &&
    Math.abs(raw - soft) < 0.46 &&
    Math.abs(raw - soft) > 0.0008 &&
    raw > 0 &&
    raw < 1
  ) {
    const gap = (raw - soft) * Math.exp(-dt / 60);
    soft = raw - Math.max(-0.19, Math.min(0.19, gap));
    queue();
  } else soft = raw;
  const p = soft < 0.001 ? 0 : soft > 0.999 ? 1 : soft;
  if (p === previous && !dirty) return { p, active: p === 1 };
  dirty = false;
  previous = p;
  frame.dataset.progress = p.toFixed(4);
  if (p === 1 || p === 0) {
    settled(p);
    return { p, active: p === 1 };
  }
  gate(source, p < 0.9);
  orbit.style.visibility = p > 0.695 ? 'hidden' : '';
  const exit = ease(p, 0.012, 0.208),
    lift = ease(p, 0, 0.31);
  gate(orbit, exit === 1);
  gate(band, exit === 1);
  fade(band, 1 - exit);
  fade(copy, 1 - exit);
  fade(readings, 1 - exit);
  fade(geo, 1 - ease(p, 0.038, 0.242));
  fade(pin, 1 - ease(p, 0.02, 0.132));
  copy.style.setProperty('--lift', px(-lift * h * 0.14));
  set(orbit, 'shadow', 1 - ease(p, 0, 0.2));
  set(orbit, 'stars', 1 - ease(p, 0.055, 0.34));
  const rise = ease(p, 0, 0.354),
    focus = ease(p, 0.134, 0.613);
  const zoom = Math.exp(lift * 0.183 + focus * 2.29),
    lock = ease(p, 0.646, 0.91);
  const x = mix(sx, tx, ease(p, 0.554, 0.91)),
    pinY = mix(sy, h * (phone ? 0.458 : 0.467), rise);
  const f = ease(p, 0.09, 0.714);
  const r =
    (phone ? 12 : 16) +
    (Math.min(w * 0.96, h) * (0.048 * f + 0.855 * Math.pow(f, 3.9))) / (1.033 - f * f);
  const catchUp = ease(p, 0.27, 0.496),
    toEditor = ease(p, 0.595, 0.943);
  const line = mix(mix(pinY + r, h * (phone ? 0.547 : 0.573), catchUp), ty, toEditor),
    y = line - r;
  const ink = ease(p, 0.341, 0.632),
    depart = ease(p, 0.478, 0.69);
  if (p > 0.065 && p < 0.627 && render) {
    live = render(w, h, g.glscale, x, y, radius * zoom, focus, ink);
  } else if (!render) live = false;
  const blend = live ? ease(p, 0.065, 0.219) : 0;
  fade(world, blend * (1 - ease(p, 0.488, 0.627)));
  if (!live || p < 0.225) {
    const z = live ? zoom : Math.min(zoom, 3.6);
    planet.style.scale = String(z);
    planet.style.translate = px(x - sx) + ' ' + px(y - sy);
  }
  fade(planet, (1 - blend) * (1 - ease(p, 0.29, 0.55)));
  fade(pulse, ease(p, 0.017, 0.12) * (1 - ease(p, 0.923, 0.98)));
  if (p > 0.017 && p < 0.98) trace(p, g, x, y, r, line, depart, lock, ease(p, 0.12, 0.295));
  // Work from the live inline box, so the underline sits on the glyphs at any
  // screen width, font setting or zoom. The text itself stays selectable.
  const present = ease(p, 0.554, 0.743),
    enter = ease(p, 0.756, 0.984);
  source.classList.toggle('on', p > 0.535);
  fade(source, present);
  if (p <= 0.535) return { p, active: false };
  set(source, 'breath', ease(p, 0.58, 0.93));
  set(source, 'chrome', 0.16 * ease(p, 0.855, 0.954));
  set(source, 'row', enter);
  set(source, 'context', 0.66 * ease(p, 0.769, 0.947));
  set(source, 'soften', px((phone ? 2.1 : 3.5) * (1 - ease(p, 0.591, 0.787))));
  set(source, 'underline', ease(p, 0.835, 0.94));
  fade(heading, enter);
  place(heading, 0, -(1 - enter) * h * 0.046);
  fade(file, ease(p, 0.856, 0.956));
  fade(status, ease(p, 0.844, 0.956));
  const z = 1 + (phone ? 2.85 : 2.1) * Math.pow(1 - ease(p, 0.543, 0.958), 1.6);
  bench.style.willChange = 'transform';
  place(bench, x - tx + (1 - z) * g.bx, line - ty + (1 - z) * g.by, z);
  return { p, active: false };
}
