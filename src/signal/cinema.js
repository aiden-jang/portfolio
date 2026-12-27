import { checkpoint, preview, meter } from './pacing.js';
import { reduced, section } from './opening.js';
import * as surface from './surface.js';
import { garageControls } from './garage.js';
import { loadStudio, setShot, status3D, frameSize, openingReady, prepareAhead } from './startup.js';
import { timeline } from './edit.js';
const q = (s) => document.querySelector(s);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const film = q('#film'),
  final = q('#finale'),
  intro = q('.open');
const box = { x: 0, y: 0, w: 0, h: 0, current: false, phone: false };
let studio,
  setup,
  failed = false,
  hero = true,
  near = false;
let active = true,
  playing = !reduced.matches,
  scheduled = 0,
  last = 0,
  time = 0,
  dirty = true,
  rate = 1;
// Film time only advances on the rooftop. Scroll is a reversible extension
// of the last rendered frame, including its fractional position in the cut.
let matchPose = null,
  quietFrame = 0;
export function captureReturn(target, visible) {
  surface.snapshot(
    target,
    final,
    (!preview || visible) && final.classList.contains('ready') && !reduced.matches,
  );
  time = 0;
  last = 0;
  dirty = true;
  setShot(edit.at(time));
}
function display() {
  const button = q('[data-toggle]');
  button.classList.toggle('paused', !playing);
  button.setAttribute('aria-label', playing ? 'Pause film' : 'Play film');
}

let early = false,
  slowFrames = 0,
  lightPass = false;
const garage = garageControls({ load, refresh, unavailable: () => failed });
const edit = timeline();
const filmHost = film.parentNode;
function load() {
  if (!setup)
    setup = loadStudio()
      .then((engine) => {
        studio = engine;
        last = 0;
        dirty = true;
        status3D('3D ready', true);
        if (preview && !hero && !near) stageGarage();
        else start();
        return engine;
      })
      .catch((error) => {
        console.warn('Using the still photographs', error);
        failed = true;
        intro.classList.add('unavailable');
        status3D('3D unavailable');
        playing = false;
        display();
        q('[data-toggle]').hidden = true;
      });
  return setup;
}
function earlyProgress(t) {
  const u = clamp((t - 0.065) / 0.7, 0, 1);
  const eased = u * u * (3 - 2 * u);
  filmHost.style.setProperty('--early', 1 - clamp((t - 0.58) / 0.225, 0, 1));
  filmHost.style.setProperty('--dusk', eased * 0.98);
  filmHost.style.setProperty('--ember', 0.47 * Math.exp(-(((t - 0.71) / 0.077) ** 2)));
}
// Lock the choice for this scroll gesture. Never swap a partly revealed globe
// for a newly loaded car, even when startup completes during the gesture.
function enterApproach() {
  early = !studio;
  intro.dataset.medium = early ? 'early' : 'live';
}
function leaveApproach() {
  early = false;
  last = 0;
  intro.dataset.medium = studio ? 'live' : 'poster';
}
frameSize();
if (!reduced.matches) {
  status3D('Loading 3D');
  if (!section) load();
} else status3D('Reduced motion');

function start() {
  if (!scheduled && active && !document.hidden && studio) scheduled = requestAnimationFrame(paint);
}
// Sample the next paint opportunity, not the interval between input events.
// A person pausing on a detail should not cause a resolution drop.
function watchBudget(now) {
  if (lightPass) return;
  requestAnimationFrame(() => {
    if (!matchPose || document.hidden || !hero) return;
    const ms = performance.now() - now;
    slowFrames = ms > 39 ? slowFrames + (ms > 95 ? 2 : 1) : Math.max(0, slowFrames - 1);
    // Reallocating a WebGL surface stalls the render queue. Keep dimensions
    // locked through the push and thin the blur kernel on slower screens.
    if (slowFrames >= 4) lightPass = true;
  });
}
// Once the film is fully obscured, use a pause in scrolling to draw the
// first waterfront frame at its final size. A reversal cancels the handoff.
let staging = false;
let stageHeight = 0;
async function stageGarage() {
  if (staging || !studio || surface.currentSurface() === final || reduced.matches) return;
  staging = true;
  await checkpoint();
  staging = false;
  if (!hero && !near && !scheduled && surface.currentSurface() !== final)
    paint(performance.now(), true);
}
function paint(now, stillFrame = false) {
  scheduled = 0;
  if (document.hidden || !active || !studio) return;
  const isOpening = hero;
  if (!isOpening && ((!near && !stillFrame) || reduced.matches)) return;
  if (isOpening && early) return;
  if (isOpening && !playing && !film.classList.contains('ready') && !matchPose && reduced.matches)
    return;
  if (!dirty && (!isOpening || !playing)) return;
  dirty = false;
  const target = isOpening ? film : final;
  const w = target.clientWidth,
    h = surface.buffered && !isOpening ? target.parentElement.clientHeight : target.clientHeight;
  if (!w || !h) return;
  const first = !surface.currentSurface();
  surface.present(target);
  let shot = 0,
    fraction = 0;
  if (isOpening) {
    // The animation frame timestamp can predate a blocking first draw.
    // Read the clock here, and exclude the wait for newly compiled materials.
    const clock = performance.now();
    const dt = last ? clock - last : 0;
    if (playing && !matchPose && dt > 0) {
      time = edit.advance(time, dt > 900 ? 90 : dt);
      slowFrames = dt > 40 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    }
    last = playing && !matchPose ? clock : 0;
    const cut = edit.at(time);
    box.angle = cut.name;
    shot = cut.id;
    fraction = (time - cut.start) / (cut.end - cut.start);
    if (
      !matchPose &&
      playing &&
      slowFrames >= 5 &&
      rate > 0.7 &&
      intro.dataset.angle !== cut.name
    ) {
      // Delay any resize until a cut, never during one continuous move.
      rate = Math.max(0.695, rate * (slowFrames >= 11 ? 0.7 : 0.83));
      slowFrames = 0;
    }
  }
  const scale = surface.renderScale(w, h, isOpening, rate);
  box.moving = !stillFrame && isOpening && (!!matchPose || playing);
  box.light = !!matchPose && lightPass;
  box.phone = innerWidth <= 720 && h > w;
  box.w = Math.round(w * scale);
  box.h = Math.round(h * scale);
  surface.fitStudio(studio, box, target, scale);
  const primed =
    first && isOpening && !matchPose && shot === 0 && fraction === 0 && openingReady(box);
  if (isOpening) {
    const shotFrame = primed ? null : studio.draw(shot, fraction, [box], 0, matchPose);
    if (matchPose && shotFrame) {
      if (!stillFrame) watchBudget(now);
      film.dataset.x = shotFrame.x;
      film.dataset.y = shotFrame.y;
      film.dataset.distance = shotFrame.dist;
    }
    setShot({ id: shot, name: box.angle });
    if (!matchPose) {
      if (!film.classList.contains('ready') && !reduced.matches) {
        intro.classList.add('arriving');
        setTimeout(() => intro.classList.remove('arriving'), 285);
      }
      intro.dataset.medium = 'live';
    }
    if (playing && !matchPose) start();
  } else {
    stageHeight = h;
    const lamp = studio.finale(box, garage.cam);
    if (lamp) {
      final.dataset.lampX = lamp.x;
      final.dataset.lampY = lamp.y;
    }
  }
  if (!primed) surface.publish(target, box.w, box.h);
  if (isOpening) prepareAhead(studio, time, playing, matchPose);
  meter?.(isOpening, playing && !matchPose && !stillFrame, time, garage.cam.travel);
  if (isOpening && last && performance.now() - last > 350) last = performance.now();
  if (!surface.canvas.classList.contains('ready')) surface.canvas.classList.add('ready');
  if (!target.classList.contains('ready')) target.classList.add('ready');
}
function refresh() {
  studio?.rest();
  dirty = true;
  start();
}
export function syncCinema(showHero, showFinal, progress, pose) {
  if (pose && !matchPose) enterApproach();
  if (early && pose) earlyProgress(pose.t);
  else if (early && !showHero) earlyProgress(1);
  if (!pose && showHero && (matchPose || !hero || early)) leaveApproach();
  if (pose || matchPose) {
    clearTimeout(quietFrame);
    if (pose && studio && !early && !pose.automatic && pose.t < 0.6)
      quietFrame = setTimeout(() => {
        if (pose === matchPose && hero && active && !document.hidden) {
          dirty = true;
          paint(performance.now(), true);
        }
      }, 310);
    last = 0;
    dirty = true;
    if (!pose) {
      lightPass = false;
      slowFrames = 0;
    }
    matchPose = pose;
  }
  if (hero !== showHero) {
    last = 0;
    hero = showHero;
    dirty = true;
  }
  if (near !== showFinal) {
    if (!showFinal) studio?.rest();
    dirty = true;
    near = showFinal;
  }
  // A toolbar resize and a scroll can land together. Draw their combined pose once.
  const moved =
    garage.travel(progress) ||
    (surface.buffered && near && stageHeight !== final.parentElement.clientHeight);
  if (moved) dirty = true;
  if (preview && !hero && !near) stageGarage();
  if (!studio && !failed && ((hero && (playing || (pose && !early))) || (near && !reduced.matches)))
    load();
  if (((hero && pose) || (preview && near && moved)) && studio && active && !document.hidden) {
    if (scheduled) cancelAnimationFrame(scheduled);
    paint(performance.now());
  } else if (hero || near) start();
}
export function pauseForLayer(value) {
  active = !value;
  last = 0;
  refresh();
}
document.addEventListener('visibilitychange', () => {
  last = 0;
  refresh();
});
addEventListener('pageshow', () => {
  last = 0;
  refresh();
});
new ResizeObserver(() => {
  frameSize();
  refresh();
}).observe(intro);
reduced.addEventListener('change', () => {
  playing = !reduced.matches;
  if (!playing) {
    film.classList.remove('ready');
    surface.canvas.classList.remove('ready');
    time = 0;
    delete intro.dataset.cut;
  }

  if (playing && hero) load();
  display();
  refresh();
});
q('[data-toggle]').onclick = () => {
  playing = !playing;
  last = 0;
  display();

  if (playing) load();
  refresh();
};
display();
