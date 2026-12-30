import { navigation, preview, safari } from './pacing.js';
import './portfolio';
import { prepareStory } from './stories.js';
import { dialogs } from './dialogs.js';
import './base.css';
import './motion.css';
import './continuity.css';
import './playback.css';
import './opening.css';
import './study.css';
import './design.css';
import './signal.css';
import './sequel.css';
import './reader.css';
import './interactions.css';
import { reduced } from './opening.js';
import { clip as clamp, ease as ramp } from './interpolation.js';
import { startFrom, playingMove, rememberChapter } from './chapters.js';
import { opening } from './continuity.js';
import { signal, stops } from './signal.js';
import { sequel } from './sequel.js';
import { captureReturn, syncCinema } from './cinema.js';
document.getElementById('summary')?.remove();
const q = (s) => document.querySelector(s);
const all = (s) => Array.from(document.querySelectorAll(s));

const style = (el, key, v) => el.style.setProperty('--' + key, v);
const open = q('.open'),
  nav = q('.siteNav'),
  last = q('.last');
const work = q('.works'),
  xp = q('.xp');
const topLinks = all('.siteNav nav [data-go]');
let requested = 0,
  lastSection = '',
  autoRail = false;

// Ease discrete wheel notches on the short camera rail only. Native touch,
// precision trackpads, scrollbars and the rest of the document stay direct.
let wheelTime = -Infinity,
  lastScrollFrame = 0,
  played = 0;
addEventListener(
  'wheel',
  (event) => {
    if (!event.ctrlKey && (event.deltaMode !== 0 || Math.abs(event.deltaY) > 38))
      wheelTime = performance.now();
  },
  { passive: true },
);
for (const type of ['touchstart', 'pointerdown', 'keydown'])
  addEventListener(
    type,
    () => {
      wheelTime = -Infinity;
    },
    { passive: true },
  );
function onRail(raw, still) {
  const now = performance.now();
  let delta = now - lastScrollFrame;
  lastScrollFrame = now;
  const gap = raw - played;
  if (
    still ||
    now - wheelTime > 345 ||
    Math.abs(gap) < 0.00055 ||
    Math.abs(gap) > 0.56 ||
    scrollY > work.offsetTop * 1.05
  ) {
    return (played = raw);
  }
  if (delta > 90) delta = 16;
  // Let large wheel steps carry through the lamp without lagging behind a reversal.
  const lamp = ramp(raw, 0.48, 0.75) * (1 - ramp(raw, 0.86, 1));
  const lag = 0.136 + 0.062 * lamp;
  const follow = Math.exp(-Math.max(4, delta) / (54 + 13 * lamp));
  played = raw - Math.max(-lag, Math.min(lag, gap * follow));
  queue();
  return played;
}
let waterfront = false;
let previous = 0,
  lastMove = 0;
function waterfrontProgress(value) {
  const now = performance.now(),
    dt = now - lastMove;
  lastMove = now;
  const gap = previous - value;
  // Smooth short touch steps without extending a jump or holding either endpoint.
  if (value > 0 && value < 1 && dt < 70 && Math.abs(gap) > 0.001 && Math.abs(gap) < 0.14) {
    value += gap * Math.exp(-dt / 32);
    queue();
  }
  previous = value;
  return value;
}
function scrollFrame() {
  requested = 0;
  const h = window.innerHeight,
    w = window.innerWidth;
  const s = open.offsetHeight;
  const phone = w <= 720,
    still = reduced.matches;
  const span = work.offsetTop;
  const intro = onRail(clamp(scrollY / span), still);
  const tail = last.getBoundingClientRect();
  const raw = clamp(-tail.top / Math.max(1, tail.height - h));
  const travel = safari && phone && !still ? waterfrontProgress(raw) : raw;
  const current =
    travel > 0.56
      ? 'contact'
      : tail.top < h * 0.45
        ? 'garage'
        : xp.getBoundingClientRect().top < h * 0.37
          ? 'experience'
          : work.getBoundingClientRect().top < h * 0.37
            ? 'work'
            : 'home';
  // On phones the globe is still moving after the F40 has left the frame.
  // Keep the header blur and offscreen Garage out until the Work stop.
  const enteringWork = phone && span - scrollY > nav.offsetHeight;
  rememberChapter(current, span - scrollY, tail);
  nav.classList.toggle('away', scrollY > 38);
  nav.classList.toggle('filming', !still && (intro < 0.91 || enteringWork));
  if (lastSection !== current) {
    if (current === 'work' || current === 'experience') prepareStory();
    [...topLinks, ...all('#menu [data-go]')].forEach((link) => {
      if (link.dataset.go === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    lastSection = current;
  }

  if (work.inert !== (!still && intro < 0.83)) work.inert = !still && intro < 0.83;
  const atWater = safari && !still && tail.top <= 0 && intro === 1;
  let pose = null;
  // Settle the earlier sections once, then avoid measuring offscreen artwork on every swipe.
  if (!atWater || !waterfront) {
    pose = opening({ s, w, h, span, phone, still, intro });
    const bridge = signal(queue, autoRail || playingMove());
    sequel({ w, h, phone, still, tail, active: bridge.active });
  }
  waterfront = atWater;

  const scene = still ? 0 : ramp(travel, 0.04, 0.97);
  const approach = still ? 1 : clamp(1 - tail.top / h);
  style(last, 'ignition', still ? 1 : 0.16 + 0.84 * ramp(approach, 0.23, 0.84));
  style(last, 'dissolve', ramp(scene, 0.02, 0.8));
  style(last, 'show', 1 - ramp(scene, 0.07, 0.43));
  q('.garage').inert = scene > 0.43;
  style(last, 'close', still ? 1 : ramp(travel, 0.58, 0.93));
  if (pose) pose.automatic = autoRail;
  syncCinema(intro < 0.817, tail.top < h * 1.23, scene, pose, enteringWork);
}
function queue() {
  if (!requested) requested = requestAnimationFrame(scrollFrame);
}
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
addEventListener('pageshow', queue);
reduced.addEventListener('change', queue);
new ResizeObserver(queue).observe(q('main'));
history.scrollRestoration = 'manual';
startFrom(stops, scrollFrame);

let anim = 0;
function stop() {
  cancelAnimationFrame(anim);
  anim = 0;
  if (preview) navigation(false);
  autoRail = false;
}
['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) =>
  addEventListener(type, stop, { passive: true }),
);
async function navigate(key) {
  stop();
  const target = q('[data-key="' + key + '"]');
  const offset = key === 'work' || key === 'experience' ? nav.offsetHeight : 0;
  const end =
    key === 'home'
      ? 0
      : Math.max(
          0,
          Math.min(
            document.documentElement.scrollHeight - innerHeight,
            scrollY + target.getBoundingClientRect().top - offset,
          ),
        );
  const start = scrollY;
  const focus = () => target.focus({ preventScroll: true });
  if (reduced.matches) {
    window.scrollTo(0, end);
    focus();
    return;
  }
  if (key === 'home' && start > work.offsetTop + innerHeight * 0.23) {
    const bridge = q('#bridge');
    const stillFrame = bridge.querySelector('canvas');
    const fromWater = last.getBoundingClientRect().bottom < innerHeight * 1.12;
    captureReturn(stillFrame, fromWater);
    if (!fromWater) stillFrame.hidden = true;
    bridge.classList.toggle('poster', stillFrame.hidden);
    bridge.classList.add('crossing');
    const cover = bridge.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 210,
      fill: 'forwards',
      easing: 'ease-in-out',
    });
    await cover.finished;
    window.scrollTo(0, 0);
    scrollFrame();
    const ease = 'cubic-bezier(.24,.62,.19,1)';
    const zoom = innerWidth <= 720 ? 1.115 : 1.24;
    const sky = q('.film').animate(
      [
        { transform: 'scale(' + zoom + ')', transformOrigin: '50% 0%', offset: 0 },
        { transform: 'scale(' + (zoom - 0.01) + ')', transformOrigin: '50% 0%', offset: 0.27 },
        { transform: 'scale(1)', transformOrigin: '50% 0%', offset: 1 },
      ],
      { duration: 975, easing: 'ease-in-out' },
    );
    for (const el of [q('.identity'), q('.open .controls')]) {
      el.animate(
        [
          { opacity: 0, translate: '0 9px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 500, delay: 546, easing: ease, fill: 'backwards' },
      );
    }
    const clear = bridge.animate(
      [
        { opacity: 1, filter: 'brightness(1)', offset: 0 },
        { opacity: 1, filter: 'brightness(.94)', offset: 0.19 },
        { opacity: 0.83, filter: 'brightness(.47)', offset: 0.47 },
        { opacity: 0, filter: 'brightness(.72)', offset: 1 },
      ],
      { duration: 756, easing: 'ease-in-out' },
    );
    cover.cancel();
    await clear.finished;
    bridge.classList.remove('crossing');
    if (safari) stillFrame.width = 1;
    await sky.finished;
    focus();
    return;
  }
  const throughOpening = key === 'work' && start < innerHeight * 0.2;
  const comingBack = key === 'home' && start > work.offsetTop * 0.58;
  const transfer = throughOpening || comingBack;
  autoRail = transfer;
  if (preview) navigation(true);
  const pace = [2480, 2780, 2890, 2420, 2280][Number(open.dataset.cut)] || 2480;
  // Integrate a raised cosine at either end. The middle has a constant
  // velocity so the arc and the macro move do not speed up at the join.
  function cameraEase(p) {
    const edge = 0.185,
      cruise = 1 / (1 - edge * 0.68);
    const side = Math.min(p, 1 - p);
    const dist =
      side < edge
        ? cruise * (0.66 * side - 0.34 * (edge / Math.PI) * Math.sin((Math.PI * side) / edge))
        : cruise * (side - 0.34 * edge);
    return p < 0.5 ? dist : 1 - dist;
  }
  const duration = transfer
    ? (comingBack ? 0.8 : 1) * pace
    : Math.min(1250, 590 + Math.abs(start - end) * 0.17);
  const at = performance.now();
  let before = at,
    elapsed = 0;
  function step(now) {
    const dt = Math.max(0, now - before);
    before = now;
    // Absorb isolated GPU stalls. On sustained low frame rates recover
    // gradually, limiting the distance covered near the short lamp match.
    if (transfer) {
      const phase = elapsed / duration;
      const nearLamp = comingBack ? phase < 0.31 : phase > 0.65 && phase < 0.89;
      const advance = Math.min(dt, nearLamp ? 105 : 155);
      const catchup = Math.max(0, now - at - elapsed - 620);
      elapsed += Math.min(Math.max(advance, catchup), duration * (nearLamp ? 0.069 : 0.112));
    } else elapsed += dt;
    const p = clamp(elapsed / duration);
    const eased = transfer ? cameraEase(p) : p < 0.5 ? 4 * p * p * p : 1 - 4 * (1 - p) ** 3;
    window.scrollTo(0, start + (end - start) * eased);
    if (p >= 1) {
      if (preview) navigation(false);
      autoRail = false;
      requestAnimationFrame(focus);
    }
    anim = p < 1 ? requestAnimationFrame(step) : 0;
  }
  anim = requestAnimationFrame(step);
}
dialogs(navigate, queue);
