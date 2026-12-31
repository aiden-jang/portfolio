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
  const from = path.getPointAtLength(start);
  const tip = path.getPointAtLength(traveled);
  path.style.strokeDasharray = traveled - start + ' ' + (length + 1);
  path.style.strokeDashoffset = -start;
  path.style.opacity = String(0.84 * fade);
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
const call = editor.querySelector('.editrow mark');
const identifier = editor.querySelector('.identifier');
const label = xp.querySelector('.sectionLine .label');
const actions = xp.querySelector('.experience-actions');
const controls = editor.querySelector('.status');

const bench = source.querySelector('.bench');
let carry = 0;
function thread({ ax, ay, cx, cy, stacked, w, scroll, heading, turn, row }) {
  if (!stacked) {
    const lane = cx - w * 0.036;
    // A short, wide screen puts the editor in the right column. Leave it
    // between its status and Undo before turning toward the chart.
    if (row.left > w * 0.25) {
      const mid = row.left + row.width * 0.5;
      const foot = turn + row.height;
      const bend = heading + (cy - heading) * 0.35;
      return `M${ax} ${ay}
        C${ax + 32} ${ay} ${mid} ${ay + (turn - ay) * 0.48} ${mid} ${turn}
        V${foot - 6}
        C${mid} ${foot + 38} ${lane} ${heading - 12} ${lane} ${bend}
        C${lane} ${cy - 20} ${cx - 64} ${cy} ${cx} ${cy}`;
    }
    const elbow = Math.min(heading, cy - 60);
    return `M${ax} ${ay}
      C${ax + w * 0.078} ${ay} ${lane} ${ay + (elbow - ay) * 0.36} ${lane} ${elbow}
      C${lane} ${elbow + (cy - elbow) * 0.55} ${cx - w * 0.11} ${cy} ${cx} ${cy}`;
  }
  // Cross the divider in the actual gap between the label and its links.
  const left = label.getBoundingClientRect();
  const right = actions.getBoundingClientRect();
  const lane = (left.right + right.left) / 2;
  const neck = right.bottom + scroll;
  const r = Math.min(22, cx * 0.58);
  const bend = Math.min(16, (turn - ay) * 0.25);
  return `M${ax} ${ay}
    C${ax + bend} ${ay} ${ax + bend} ${ay + bend * 0.62} ${ax} ${ay + bend}
    C${ax - (ax - lane) * 0.28} ${ay + bend * 2} ${lane + 42} ${turn - bend} ${lane + 28} ${turn + bend}
    C${lane + 7} ${turn + bend * 4} ${lane} ${heading - 32} ${lane} ${heading}
    V${neck}
    C${lane} ${neck + (cy - neck) * 0.45} ${cx - r} ${cy - r * 2.2} ${cx - r} ${cy - r}
    Q${cx - r} ${cy} ${cx} ${cy}`;
}
function clear() {
  carry = 0;
  bench.style.removeProperty('--carry');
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
  const bar = nav.getBoundingClientRect().height;
  const start = source.getBoundingClientRect().top + scroll - bar;
  const heading = xp.getBoundingClientRect().top + scroll;
  const atExperience = heading - bar;
  const origin = (call.textContent ? call : identifier).getBoundingClientRect();
  const row = controls.getBoundingClientRect();
  const bottom = row.bottom + scroll - carry;
  const ax = origin.right,
    ay = origin.bottom + scroll - carry - 0.5;
  const stacked = chart.width > w * 0.65;
  const stageBox = stage.getBoundingClientRect();
  const parked = tail.top + scroll;
  const ferrari = garage.dataset.car === '0';
  const lx =
    stageBox.left + stageBox.width * (Number(final.dataset.lampX) || (phone ? 0.691 : 0.837));
  const ly = parked + stageBox.height * (Number(final.dataset.lampY) || (phone ? 0.597 : 0.585));
  // Keep both subjects in view while the first strands open. Short screens
  // need more travel before the chart has cleared the bottom of the viewport.
  const startY = Math.max(start, ay - h * 0.72);
  const span = Math.max(1, atExperience - startY);
  const entryY = Math.min(startY + span * 0.74, Math.max(startY + span * 0.44, cy - h * 0.89));
  const mergeY = startY + span * 0.89;
  const landing = parked - Math.max(0, Math.min(h * 0.116, h * 0.91 - (ly - parked)));
  const flow = glide(scroll, startY + span * 0.02, entryY);
  const fan = glide(scroll, entryY, mergeY);
  const bridge = glide(scroll, atExperience, landing);
  const entrance = ramp(flow, 0, 0.078) * (1 - ramp(fan, 0.08, 0.89));
  const fade = 1 - ramp(scroll, landing, parked);
  const outlet = ramp(bridge, 0, 0.058) * fade * (ferrari ? 1 : 1 - ramp(bridge, 0.5, 0.69));
  const side = chart.right + (w - chart.right) * 0.53;
  // Slow the editor slightly while it shares the frame with the chart.
  // Use only the space below the controls, retaining their native touch targets.
  const room = Math.max(0, heading - bottom - Math.min(32, h * 0.045));
  const offset = Math.min(h * 0.092, room) * ramp(scroll, startY, startY + span * 0.68);
  const line =
    entrance > 0.001
      ? thread({
          ax,
          ay: ay + offset,
          cx,
          cy,
          stacked,
          w,
          scroll,
          heading,
          row,
          turn: bottom - row.height + offset,
        })
      : '';
  if (line) {
    reach(lead, line, flow, entrance, fan < 0.045, Infinity);
  } else lead.style.opacity = '0';
  if ((!line || fan >= 0.045) && outlet <= 0.001) dot.style.opacity = '0';
  carry = offset;
  set(bench, '--carry', px(carry));
  // WebKit paints even fully transparent gradient strokes. Keep the chart's
  // geometry available for the incoming line without drawing the 120 paths.
  stream.classList.toggle('waiting', fan === 0);
  const x = 475 * fan;
  const band = 'translate(' + coord(x + 145 * ramp(bridge, 0, 0.14)) + ',0)';
  if (glow.getAttribute('gradientTransform') !== band) glow.setAttribute('gradientTransform', band);
  set(metric, '--meeting', ramp(fan, 0.91, 1).toFixed(3));
  const warmth = ramp(fan, 0.62, 1);
  set(metric, '--heat', Math.round(56 + 44 * warmth) + '%');
  set(metric, '--arrow', (0.58 + 0.42 * warmth).toFixed(3));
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
