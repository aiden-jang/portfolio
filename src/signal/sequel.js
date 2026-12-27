import { prepare } from './requests.js';
// One continuous point of light. Scroll position is its only clock.
const q = (selector) => document.querySelector(selector);
const stream = q('.xp .stream'),
  metric = q('.xp .metric');
const xp = q('.xp'),
  nav = q('.siteNav');
const garage = q('.last .garage'),
  last = q('.last'),
  stage = q('.last .stage');
const final = q('#finale'),
  editor = q('.source .editor'),
  source = q('.source');
const lead = q('#editTrace'),
  exit = q('#lampTrace'),
  dot = q('#head');
const clamp = (x) => Math.max(0, Math.min(1, x));
function ramp(x, a, b) {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
}
function glide(x, a, b) {
  const u = clamp((x - a) / Math.max(1, b - a));
  return u * (0.62 + 0.38 * u * (3 - 2 * u));
}
const px = (v) => v.toFixed(2) + 'px';
const set = (el, k, v) => {
  if (el.style.getPropertyValue(k) !== String(v)) el.style.setProperty(k, v);
};
const coord = (p) => p.toFixed(2);
let activeLast = false;
const { glow, trails } = prepare(stream, metric, lead, exit, coord);
function reach(path, d, t, fade, showDot, trail) {
  if (fade <= 0.001 || t <= 0.001) {
    path.style.opacity = '0';
    return;
  }
  if (path.getAttribute('d') !== d) path.setAttribute('d', d);
  const length = path.getTotalLength();
  const traveled = t * length;
  const start = Math.max(0, traveled - trail);
  path.style.strokeDasharray = traveled - start + ' ' + (length + 1);
  path.style.strokeDashoffset = -start;
  path.style.opacity = String(0.84 * fade);
  const from = path.getPointAtLength(start);
  const tip = path.getPointAtLength(traveled);
  const shade = trails.get(path);
  shade.setAttribute('x1', from.x);
  shade.setAttribute('y1', from.y);
  shade.setAttribute('x2', tip.x);
  shade.setAttribute('y2', tip.y);
  if (showDot) {
    dot.setAttribute('cx', tip.x);
    dot.setAttribute('cy', tip.y);
    dot.style.opacity = String(fade);
  }
}
function clear() {
  lead.style.opacity = exit.style.opacity = dot.style.opacity = '0';
  set(last, '--spark', 0);
}
export function sequel({ w, h, phone, still, tail, active = true }) {
  if (!active || still) {
    if (activeLast || still) clear();
    activeLast = false;
    return;
  }
  activeLast = true;
  if (tail.top <= 0) {
    clear();
    return;
  }
  const scroll = window.scrollY;
  const chart = stream.getBoundingClientRect();
  const cy = scroll + chart.top + chart.height / 2;
  const cx = chart.left;
  const start = editor.querySelector('.originMark')?.getBoundingClientRect();
  let ax = start?.left,
    ay = start?.top + scroll;
  if (!start || editor.classList.contains('restored') || !Number.isFinite(ax)) {
    // If the edit has been undone, continue from the end of the restored line.
    const line = editor.querySelector('.editrow');
    const r = document.createRange();
    r.selectNodeContents(line);
    const b = r.getBoundingClientRect();
    ax = b.right;
    ay = b.bottom + scroll;
  }
  const home = source.getBoundingClientRect().top + scroll;
  const stageBox = stage.getBoundingClientRect();
  const parked = tail.top + scroll;
  const ferrari = garage.dataset.car === '0';
  const lx =
    stageBox.left + stageBox.width * (Number(final.dataset.lampX) || (phone ? 0.691 : 0.837));
  const ly = parked + stageBox.height * (Number(final.dataset.lampY) || (phone ? 0.597 : 0.585));
  const startY = Math.max(home - h * 0.029, ay - h * 0.625);
  // A visitor using the Experience navigation link must also see the
  // fully assembled chart. Short viewports can park the chart below the fold.
  const atExperience = xp.getBoundingClientRect().top + scroll - nav.offsetHeight - 3;
  const exitY = Math.max(startY + h * 0.31, Math.min(atExperience, cy - h * 0.414));
  const entryY = Math.max(startY + h * 0.13, Math.min(exitY - h * 0.23, cy - h * 0.71));
  const landing = parked - Math.max(0, Math.min(h * 0.116, h * 0.91 - (ly - parked)));
  const flow = glide(scroll, startY, entryY);
  const fan = glide(scroll, entryY, exitY);
  const bridge = glide(scroll, exitY, landing);
  const entrance = ramp(flow, 0, 0.11) * (1 - ramp(fan, 0.01, 0.31));
  const fade = 1 - ramp(scroll, landing, parked);
  const outlet = ramp(bridge, 0, 0.058) * fade * (ferrari ? 1 : 1 - ramp(bridge, 0.5, 0.69));
  const side = chart.right + (w - chart.right) * 0.53;
  dot.style.opacity = '0';
  if (entrance > 0.001) {
    let line;
    if (phone) {
      // Run through the outer gutter, then turn below the case-study link.
      const mid = cy - chart.height * 0.5 - 9;
      const r = Math.min(22, chart.height * 0.17);
      const edge = cx * 0.48;
      line =
        'M' +
        ax +
        ' ' +
        ay +
        ' C' +
        (ax + 35) +
        ' ' +
        ay +
        ' ' +
        side +
        ' ' +
        ay +
        ' ' +
        side +
        ' ' +
        (ay + 50) +
        'V' +
        (mid - r) +
        'Q' +
        side +
        ' ' +
        mid +
        ' ' +
        (side - r) +
        ' ' +
        mid +
        'H' +
        (edge + r) +
        'Q' +
        edge +
        ' ' +
        mid +
        ' ' +
        edge +
        ' ' +
        (mid + r) +
        'V' +
        (cy - edge) +
        'Q' +
        edge +
        ' ' +
        cy +
        ' ' +
        cx +
        ' ' +
        cy;
    } else {
      // Enter the fan horizontally, avoiding the experience title.
      const g = cx - w * 0.036;
      const shoulder = Math.max(g, ax + w * 0.083);
      line =
        'M' +
        ax +
        ' ' +
        ay +
        ' C' +
        shoulder +
        ' ' +
        ay +
        ' ' +
        g +
        ' ' +
        (ay + (cy - ay) * 0.24) +
        ' ' +
        g +
        ' ' +
        (ay + (cy - ay) * 0.55) +
        'S' +
        (g - w * 0.017) +
        ' ' +
        cy +
        ' ' +
        cx +
        ' ' +
        cy;
    }
    reach(lead, line, flow, entrance, fan < 0.016, Math.min(540, h * 0.51));
  } else lead.style.opacity = '0';
  const x = 475 * fan;
  const band = 'translate(' + coord(x + 145 * ramp(bridge, 0, 0.14)) + ',0)';
  if (glow.getAttribute('gradientTransform') !== band) glow.setAttribute('gradientTransform', band);
  set(metric, '--meeting', ramp(fan, 0.91, 1).toFixed(3));
  set(metric, '--heat', Math.round(66 + 34 * fan) + '%');
  set(metric, '--outbound', ramp(bridge, 0, 0.078).toFixed(3));
  if (outlet > 0.001) {
    const join = cx + (chart.width * 475) / 600;
    const radius = Math.min(42, (side - join) * 0.52);
    const rounding = Math.max(
      45,
      Math.min(ly - cy - radius - 8, stageBox.height * (phone ? 0.14 : 0.19)),
    );
    const near = ly - rounding;
    const line =
      'M' +
      join +
      ' ' +
      cy +
      'H' +
      (side - radius) +
      'Q' +
      side +
      ' ' +
      cy +
      ' ' +
      side +
      ' ' +
      (cy + radius) +
      'V' +
      near +
      'C' +
      side +
      ' ' +
      (ly - rounding * 0.37) +
      ' ' +
      (lx + (side - lx) * 0.59) +
      ' ' +
      ly +
      ' ' +
      lx +
      ' ' +
      ly;
    reach(exit, line, bridge, outlet, true, Math.min(490, h * 0.45));
  } else exit.style.opacity = '0';
  const spark = ferrari ? ramp(bridge, 0.935, 1) * fade : 0;
  if (spark > 0.001) {
    set(last, '--sparkX', px(lx - stageBox.left));
    set(last, '--sparkY', px(ly - parked));
  }
  set(last, '--spark', spark.toFixed(3));
}
