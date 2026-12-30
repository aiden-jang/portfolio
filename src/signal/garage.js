import { prepareGarage } from './prepareGarage.js';
import { rememberVisit, returnPoint } from '../garagePage/visit';
import { cars } from './portfolio';
import { buffered, canvas, currentSurface, fixedSurfaces, snapshot } from './surface.js';
import { reduced } from './opening.js';
const names = cars.map((car) => car.name);
const final = document.querySelector('#finale');
const q = (s) => document.querySelector(s);
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const title = q('.carCopy h2'),
  status = q('#loading'),
  garage = q('.garage');
const cam = { car: 0, model: null, travel: 0, match: 0 };
let switching = false;
const models = new Map();
export function garageControls({ load, refresh, unavailable }) {
  const link = q('#inspect');
  let destination = 0;
  const preload = prepareGarage(link, () => cars[destination].id);
  function target(n) {
    destination = n;
    preload.schedule();
    link.href = '/garage/?car=' + cars[n].id + '&light=blue';
  }
  async function move(duration, step) {
    if (reduced.matches) {
      step(1);
      refresh();
      return;
    }
    const startTime = performance.now();
    let t = 0;
    while (t < 1) {
      t = Math.min(1, ((await frame()) - startTime) / duration);
      step(t * t * (3 - 2 * t));
      refresh();
    }
  }
  function makeSelection(n, animate = true) {
    target(n);
    cam.car = n;
    cam.model = models.get(n) || null;
    title.textContent = names[n];
    garage.dataset.car = n;

    document.querySelectorAll('[data-car-pick]').forEach((b) => {
      b.setAttribute('aria-pressed', String(+b.dataset.carPick === n));
    });
    if (animate && !reduced.matches)
      title.animate(
        [
          { opacity: 0, translate: '0 7px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 420 },
      );
  }
  async function loadSelection(n) {
    if (!n || models.has(n) || unavailable()) return;
    const { loadCar } = await import('./tracking.js');
    const model = await loadCar(n, (p) => {
      status.textContent = 'Loading ' + names[n] + ' · ' + Math.round(p * 100) + '%';
    });
    models.set(n, model);
  }
  async function pick(n, button, restore = false) {
    if (switching || (n === cam.car && !restore && !status.textContent)) return;
    target(n);
    if (restore || reduced.matches || unavailable()) {
      makeSelection(n, false);
      q('.last').dataset.poster = String(n);
      if (reduced.matches || unavailable() || n === 0) return;
    }
    switching = true;
    const before = cam.car;
    button.setAttribute('aria-busy', 'true');
    status.textContent = 'Loading ' + names[n] + '…';
    try {
      // Returning from Explore Garage can require both the renderer and a second car.
      await Promise.all([load(), loadSelection(n)]);
      status.textContent = '';
      if (unavailable() || reduced.matches) {
        makeSelection(n);
        q('.last').dataset.poster = String(n);
        return;
      }
      if (restore) {
        makeSelection(n, false);
        refresh();
        await frame();
        delete q('.last').dataset.poster;
        return;
      }
      delete q('.last').dataset.poster;
      if (!before && cam.travel < 0.96) await move(610, (u) => (cam.match = u));
      await frame();
      if (currentSurface() !== final) {
        makeSelection(n);
        cam.match = 0;
        refresh();
        return;
      }
      const source = buffered ? final : canvas;
      const cover = source.cloneNode();
      cover.removeAttribute('id');
      cover.getContext('2d').drawImage(source, 0, 0);
      if (fixedSurfaces) final.after(cover);
      else canvas.after(cover);
      makeSelection(n);
      cam.match = 1;
      refresh();
      await frame();
      await frame();
      await cover.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 570,
        easing: 'ease-in-out',
      }).finished;
      cover.remove();
      if (buffered) cover.width = 1;
      if (!n && cam.travel < 0.96) await move(680, (u) => (cam.match = 1 - u));
      else cam.match = 0;
    } catch (error) {
      target(cam.car);
      status.textContent = 'Couldn’t load this car. Tap to retry.';
      console.warn(error);
    } finally {
      switching = false;
      button.removeAttribute('aria-busy');
    }
  }
  document
    .querySelectorAll('[data-car-pick]')
    .forEach((b) => (b.onclick = () => pick(+b.dataset.carPick, b)));

  const params = new URLSearchParams(location.search);
  const model = params.get('start') === 'garage' ? params.get('model') : null;
  const startCar = model === 'gt3rs' ? 18 : model === '300sl' ? 1 : 0;
  const selected = cars.findIndex((c) => c.id === (returnPoint()?.car ?? startCar));
  if (selected > 0) void pick(selected, q('[data-car-pick="' + selected + '"]'), true);
  reduced.addEventListener('change', () => {
    if (reduced.matches) q('.last').dataset.poster = String(cam.car);
    else if (cam.car) void pick(cam.car, q('[data-car-pick="' + cam.car + '"]'), true);
    else delete q('.last').dataset.poster;
  });
  link.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    preload.depart();
    rememberVisit(link, garage, cars[destination].id);
    if (
      destination !== cam.car ||
      cam.frame?.car !== destination ||
      !final.classList.contains('ready') ||
      reduced.matches ||
      currentSurface() !== final
    )
      return;
    // Pass the displayed frame to this tab only. The studio takes over after its first GPU draw.
    const began = Date.now();
    const origin = cam.frame.cx * 100 + '% ' + cam.frame.cy * 100 + '%';
    const active = buffered ? final : canvas;
    const motion = active.animate?.(
      [
        { scale: 1, transformOrigin: origin },
        { scale: 1.054, transformOrigin: origin },
      ],
      { duration: 5000, easing: 'cubic-bezier(.23,.44,.42,1)', fill: 'forwards' },
    );
    const restore = () => motion?.cancel();
    window.addEventListener('pagehide', restore, { once: true });
    setTimeout(restore, 5500);
    const plate = document.createElement('canvas');
    try {
      snapshot(plate, final, true);
      if (!plate.width || !plate.height) return;
      sessionStorage.setItem(
        'signal:waterfront',
        JSON.stringify({
          url: link.href,
          time: began,
          pose: cam.frame,
          image: plate.toDataURL('image/jpeg', 0.94),
        }),
      );
    } catch {
      // A blocked snapshot should never keep a visitor on the waterfront.
    } finally {
      plate.width = 1;
    }
  });
  return {
    cam,
    travel(progress) {
      if (cam.travel === progress) return false;
      cam.travel = progress;
      return true;
    },
  };
}
