import { clip, ease, mix } from './interpolation.js';

const xp = document.querySelector('.xp');
const rows = xp.querySelector('.rows');
const story = xp.querySelector('.metric .line');
const garage = document.querySelector('.last .garage');
const stage = document.querySelector('.last .stage');
const last = stage.parentElement;
const wash = stage.querySelector('.wash');
const range = document.createRange();
const px = (v) => v.toFixed(2) + 'px';
let projection, redraw;

// A model can finish loading, or the camera can reframe, after the last scroll event.
export function locateLights(car, lights) {
  projection = { car, lights };
  redraw?.();
}

function poster(car, w, h) {
  const tall = matchMedia('(orientation: portrait)').matches;
  // The still is cropped about its lens on X and the camera's framing point on Y.
  const ratio = tall ? 560 / 1344 : 1440 / 1000;
  const anchor = tall ? 0.598 : car === 0 ? 0.588 : 0.56;
  const [x, y] = tall
    ? [
        [0.6956, 0.5979],
        [0.8582, 0.5943],
        [0.6423, 0.638],
      ][car]
    : [
        [0.8325, 0.5878],
        [0.897, 0.551],
        [0.7451, 0.6571],
      ][car];
  return [{ x, y: anchor + (y - anchor) * Math.max(1, w / (ratio * h)) }];
}

// Grid cells stretch to fill the row. Only the actual text needs clearance.
function letterEdge(element) {
  range.selectNodeContents(element);
  return range.getBoundingClientRect().right;
}

function lane(box) {
  let left = box.left,
    right = box.right;
  for (const row of rows.querySelectorAll('.role, details[open] .roleYear')) {
    const title = row.querySelector('.position');
    if (!row.matches('details[open] summary')) left = Math.max(left, letterEdge(title));
    right = Math.min(right, row.querySelector('.years').getBoundingClientRect().left);
  }
  return (left + right) / 2;
}

function departure(x, y, stacked, box, scroll, w) {
  const rail = lane(box);
  const foot = box.bottom + scroll;
  const top = box.top + scroll;
  const elbow = Math.min((w - x) * 0.83, (top - y) * 0.74);
  const action = stacked && story.getBoundingClientRect();
  const join = action ? Math.max(rail, action.right + 12) : rail;
  const bend = Math.min((top - y) * 0.28, 0.15 * w);
  const neck = action ? Math.max(top - bend, action.bottom + scroll - 4) : top;
  const turn = action ? Math.min(top + 14, neck + bend) : top;
  return {
    rail,
    foot,
    path: `M${x} ${y}
      C${x + elbow} ${y} ${join} ${neck - bend} ${join} ${neck}
      ${stacked ? `C${join} ${mix(neck, turn, 0.48)} ${rail} ${mix(neck, turn, 0.55)} ${rail} ${turn}` : ''}
      V${foot}`,
  };
}

function glint(lights, car, p, box) {
  const [start, middle, end] = lights;
  const flare = ease(p, 0.636, 0.734) * (1 - ease(p, 0.75, 0.91));
  const portrait = box.width <= 720 && box.height > box.width;
  const size = portrait ? (box.width * 0.53) / 390 : box.width / 1440;
  const style = wash.style;
  style.setProperty('--spark', flare.toFixed(3));
  if (!flare) {
    style.removeProperty('--glint');
    return;
  }
  const u = ease(p, 0.721, 0.882);
  const bar = car === 1 && end;
  // Interpolate along the projected arc of the Porsche strip. The SL has a separate chrome edge.
  const sample = (axis) => {
    if (!end) return start[axis];
    if (!bar) return mix(middle[axis], end[axis], u);
    return (
      mix(start[axis], end[axis], u) +
      4 * u * (1 - u) * (middle[axis] - (start[axis] + end[axis]) / 2)
    );
  };
  const x = sample('x') * box.width;
  const y = sample('y') * box.height;
  style.setProperty('--sparkX', px(bar ? x : start.x * box.width));
  style.setProperty('--sparkY', px(bar ? y : start.y * box.height));
  style.setProperty('--glintX', px(x));
  style.setProperty('--glintY', px(y));
  style.setProperty('--glint', end ? (flare * ease(p, 0.7, 0.754)).toFixed(3) : 0);
  style.setProperty('--lens', px(size * [296, 145, 100][car]));
  style.setProperty('--strip', px(size * (bar ? 119 : 76)));
}

export function releaseArrival() {
  if (!redraw) return;
  redraw = undefined;
  xp.style.removeProperty('--history');
  for (const key of ['--lift', '--ignition', '--captionIn', '--pickerIn'])
    last.style.removeProperty(key);
  garage.classList.remove('entering');
  wash.style.removeProperty('--spark');
  wash.style.removeProperty('--glint');
}

export function arrival({ chart, cy, stacked, heading, atExperience, tail, w, h, scroll, queue }) {
  const parked = scroll + tail.top;
  const distance = Math.min(h, parked - atExperience);
  const p = clip(1 - tail.top / distance);
  const car = Number(garage.dataset.car);
  const box = stage.getBoundingClientRect();
  const history = rows.getBoundingClientRect();
  const lights =
    projection?.car === car && !last.hasAttribute('data-poster')
      ? projection.lights
      : poster(car, box.width, box.height);
  const target = lights[0];
  const lift = tail.top * (1 - 0.7 * (1 - p) ** 0.65) * ease(p, 0, 0.21);
  const landing = parked - distance * 0.272;
  const u = clip((scroll - atExperience) / Math.max(1, landing - atExperience));
  const brake = clip((u - 0.82) / 0.18);
  const t = u + 0.18 * brake * brake * (1 - brake);
  const x = box.left + box.width * target.x;
  const y = parked - lift + box.height * target.y;
  const visible = target.x > 0 && target.x < 1;
  const fade = visible ? 1 - ease(p, 0.722, 0.792) : 1 - ease(t, 0.68, 0.95);
  let line = '';
  if (t > 0 && fade > 0) {
    const start = chart.left + (chart.width * 475) / 600;
    const { path, rail, foot } = departure(start, cy, stacked, history, scroll, w);
    const depth = y - foot;
    const curl = Math.min((w - x) * 0.63, w * 0.18, car === 1 ? 62 : 115);
    const bend = Math.min(depth * 0.34, h * (car === 1 ? 0.08 : 0.16));
    line = path + ` C${rail} ${foot + depth * 0.42} ${x + curl} ${y - bend} ${x} ${y}`;
  }
  redraw = queue;
  xp.style.setProperty('--history', px(history.bottom + scroll - heading));
  last.style.setProperty('--lift', px(-lift));
  last.style.setProperty(
    '--ignition',
    (ease(p, 0, 0.37) * (0.74 + 0.26 * ease(p, 0.68, 0.755))).toFixed(3),
  );
  last.style.setProperty('--captionIn', ease(p, 0.723, 0.92).toFixed(3));
  last.style.setProperty('--pickerIn', ease(p, 0.81, 0.982).toFixed(3));
  garage.classList.toggle('entering', p < 0.81);
  glint(lights, car, visible ? p : 0, box);
  return { line, t, fade, trail: Math.min(w * 0.55, h * 0.4) * (1 - ease(p, 0.728, 0.81)) };
}
