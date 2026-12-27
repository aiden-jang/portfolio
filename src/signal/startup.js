import { checkpoint, preview, progressive, safari } from './pacing.js';
import { warmLens } from './signal.js';
import { reduced } from './opening.js';
import { buffered, canvas, publish, renderScale } from './surface.js';
import { warm } from './warm.js';
const q = (s) => document.querySelector(s),
  intro = q('.open'),
  film = q('#film'),
  state = q('.state');
export function status3D(label, ready = false) {
  state.textContent = label;
  state.dataset.ready = ready ? 'yes' : 'no';
  intro.dataset.ready = state.dataset.ready;
  q('[data-toggle]').disabled = !ready;
}
export function setShot(cut) {
  if (intro.dataset.cut !== String(cut.id)) intro.dataset.cut = cut.id;
  if (intro.dataset.angle !== cut.name) intro.dataset.angle = cut.name;
}
export function frameSize() {
  const ratio = film.clientWidth / Math.max(1, film.clientHeight);
  const phone = innerWidth <= 720 && ratio < 1;
  if (intro.dataset.tall !== String(phone)) intro.dataset.tall = String(phone);
  return phone;
}
// Schedule from film time, so a hidden tab, scroll or pause cannot outrun
// the edit. The current shot and its scroll path are warm before first use.
export function prepareAhead(studio, time, playing, matchPose) {
  if (time < 2450 || intro.dataset.macro || !playing || matchPose) return;
  intro.dataset.macro = 'starting';
  studio.prepareMacro().then(
    () => (intro.dataset.macro = 'ready'),
    () => (intro.dataset.macro = 'on-demand'),
  );
}

let primed;
export function openingReady(box) {
  return primed && primed.w === box.w && primed.h === box.h && primed.phone === box.phone;
}

async function prepareWarm(engine) {
  const phone = frameSize();
  const w = film.clientWidth || innerWidth,
    h = film.clientHeight || innerHeight;
  const density = renderScale(w, h, true);
  const size = { phone, w: Math.round(w * density), h: Math.round(h * density), canvas };
  // WebKit can discard its WebGL drawing buffer as soon as this task ends.
  const show = buffered ? () => publish(film, size.w, size.h) : undefined;
  const complete = await warm(
    engine,
    size,
    (n) => (intro.dataset.warm = Math.round(n * 100)),
    show,
  );
  if (safari && complete) primed = size;
}

export async function loadStudio() {
  const mod = await import('./studio.js');
  if (preview) await checkpoint();
  const engine = await mod.studio(canvas, progressive ? warmLens : undefined);
  if (!reduced.matches) {
    try {
      await prepareWarm(engine);
      if (preview) intro.dataset.macro = 'ready';
    } catch (error) {
      console.warn('Could not prepare every camera', error);
      intro.dataset.warm = 'partial';
    }
  }
  return engine;
}
