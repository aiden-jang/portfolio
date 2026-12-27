const q = (selector) => document.querySelector(selector);
const open = q('.open'),
  work = q('.works'),
  orbit = q('.orbit');
const planet = q('.orbit .planet');
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.max(0, Math.min(1, t));
function ramp(t, from, to) {
  const u = clamp((t - from) / (to - from));
  return u * u * (3 - 2 * u);
}
function set(node, values) {
  for (const [key, value] of Object.entries(values)) node.style.setProperty('--' + key, value);
}
const scene = q('.openingTrack');

const playControls = q('.open .controls');
let released = false;

const d = (px) => px + 'px';
// The film and its physical push-in use the same canvas. The first overlap
// with the next section happens only once the frame is entirely prismatic glass.
export function opening({ s, w, span, phone, still, intro }) {
  // Past the handoff every active transform is neutral. Avoid reading layout
  // while the globe and editor are changing under the same sticky parent.
  const t = still ? 0 : intro;
  if (t === 1 && released) return null;
  released = t === 1;
  const release = phone ? 0.932 : 0.945;
  const reveal = still ? 1 : ramp(t, 0.733, 0.865);
  const land = still ? 1 : ramp(t, 0.803, release);
  const caption = still ? 1 : ramp(t, 0.809, 0.906);
  const frame = orbit.getBoundingClientRect();
  const naturalX = frame.left + planet.offsetLeft + planet.offsetWidth * Number(planet.dataset.px);
  const naturalY = frame.top + planet.offsetTop + planet.offsetHeight * Number(planet.dataset.py);
  const endY = naturalY + scrollY - release * span;
  const anchorX = phone ? w * 0.495 : Math.max(0.25 * w, Math.min(0.76 * w, naturalX));
  const anchorY = Math.max(0.436 * s, Math.min(s * 0.564, endY + 0.1 * s));
  const darken = ramp(t, 0.07, 0.393);
  const home = 1 - ramp(t, 0.008, 0.134);
  set(open, {
    linger: d(-s * (phone ? 0.063 : 0.048) * ramp(t, 0, 0.296)),
    heading: 1 - 0.039 * ramp(t, 0, 0.308),
    typeFade: 1 - ramp(t, 0.084, 0.257),
    bioFade: 1 - ramp(t, 0.016, 0.137),
    lightness: 1 - ramp(t, 0.758, 0.814),
    labels: home,
    shade: 1 - darken,
    shadeLift: 1 - ramp(t, 0.112, 0.455),
    cx: d(anchorX),
    cy: d(anchorY),
    prox: ramp(t, 0.27, 0.561) * (1 - ramp(t, 0.68, 0.779)),
  });
  const phase = clamp((t - 0.802) / (release - 0.802));
  const bridgeSpan = (release - 0.802) * span;
  const releaseY =
    mix(anchorY, endY, phase * phase * (3 - 2 * phase)) + bridgeSpan * phase * phase * (1 - phase);
  const shiftY = still || t >= release ? 0 : releaseY - naturalY;
  // The Work layer is fully transparent until the end of the push.
  // Leave its masked artwork stationary until it can contribute pixels.
  if (still || t > 0.698)
    set(planet, {
      globeX: d((anchorX - naturalX) * (1 - land)),
      globeY: d(shiftY),
      size: still ? 1 : 1 + 0.153 * (1 - ramp(t, 0.718, release)),
      surface: reveal,
      halo: still ? 1 : ramp(t, 0.732, 0.863),
      rings: still ? 1 : ramp(t, 0.796, 0.92),
      point: still ? 1 : ramp(t, 0.748, 0.799),
      beacon: 1 + (still ? 0 : 0.54 * (1 - ramp(t, 0.765, 0.841))),
      rimStrength: 0,
    });
  set(scene, {
    titleLift: d(still || t <= 0.698 ? 0 : Math.min(0, shiftY)),
    sheetOn: still ? 1 : ramp(t, 0.789, 0.861),
    readyWork: still ? 1 : ramp(t, 0.698, 0.744),
    indexOn: still ? 1 : ramp(t, 0.812, 0.9),
    readOn: caption,
    textY: phone ? '0px' : d(-s * (1 - caption) * 0.09),
  });
  if (playControls.inert !== t > 0.134) playControls.inert = t > 0.134;
  if (reveal > 0.94) work.classList.add('ping');
  else if (reveal < 0.25) work.classList.remove('ping');
  if (still || t <= 0 || t >= 0.817) return null;
  return { x: anchorX / w, y: anchorY / s, t };
}
