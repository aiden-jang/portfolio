import { checkpoint, preview, progressive } from './pacing.js';
import { warmLens } from './signal.js';
import { reduced } from './opening.js';
import { canvas, renderScale } from './surface.js';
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
function prepareWarm(engine) {
  const phone = frameSize();
  const w = film.clientWidth || innerWidth,
    h = film.clientHeight || innerHeight;
  const density = renderScale(w, h, true);
  const size = { phone, w: Math.round(w * density), h: Math.round(h * density), canvas };
  return warm(engine, size, (n) => (intro.dataset.warm = Math.round(n * 100)));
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
