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
const models = new Map();
const portrait = matchMedia('(orientation: portrait)');
const layout = () => (portrait.matches ? 'tall' : 'wide');
const stills = import.meta.glob('./assets/{d4,d5,p4,p5,roof-*,contact-*}.webp', {
  eager: true,
  import: 'default',
});

async function decodeStills(n, size) {
  const pair = n
    ? [`roof-${n}-${size}`, `contact-${n}-${size}`]
    : size === 'tall'
      ? ['p4', 'p5']
      : ['d4', 'd5'];
  await Promise.all(
    pair.map((name) => {
      const image = new Image();
      image.src = stills[`./assets/${name}.webp`];
      return image.decode();
    }),
  );
}

export function garageControls({ load, refresh, unavailable }) {
  const link = q('#inspect');
  const last = q('.last');
  const buttons = [...document.querySelectorAll('[data-car-pick]')];
  const loading = new Map();
  let destination = 0;
  let revision = 0;
  let transition = Promise.resolve();
  const preload = prepareGarage(link, () => cars[destination].id);

  function target(n) {
    destination = n;
    preload.schedule();
    link.href = '/garage/?car=' + cars[n].id + '&light=blue';
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(+button.dataset.carPick === n));
      button.removeAttribute('aria-busy');
    }
  }

  async function frameFerrari(to) {
    const from = cam.match;
    const duration = Math.abs(to - from) * (to ? 610 : 680);
    if (!duration) return;
    const start = performance.now();
    while (cam.match !== to) {
      const now = await frame();
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      cam.match =
        reduced.matches || cam.travel >= 0.96 || t === 1
          ? to
          : from + (to - from) * t * t * (3 - 2 * t);
      refresh();
      if (to && destination === 0) return;
    }
  }
  function makeSelection(n, animate = true) {
    cam.car = n;
    cam.model = models.get(n) || null;
    title.textContent = names[n];
    garage.dataset.car = n;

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
    if (n !== destination) return;
    if (!loading.has(n)) {
      const pending = loadCar(
        n,
        (p) => {
          if (destination !== n) return;
          status.textContent =
            p >= 1 ? preparing(n) : 'Loading ' + names[n] + ' · ' + Math.floor(p * 100) + '%';
        },
        () => destination === n,
      )
        .then((model) => {
          if (model) models.set(n, model);
        })
        .finally(() => loading.delete(n));
      loading.set(n, pending);
    }
    await loading.get(n);
  }

  async function show(n, ticket) {
    if (ticket !== revision) return;
    if (last.hasAttribute('data-poster') || currentSurface() !== final) {
      makeSelection(n, false);
      cam.match = 0;
      refresh();
      await frame();
      if (ticket === revision) delete last.dataset.poster;
      return;
    }
    if (n === cam.car) {
      if (!n) await frameFerrari(0);
      return;
    }
    if (!cam.car && cam.travel < 0.96) await frameFerrari(1);
    await frame();
    if (ticket !== revision) return;
    if (currentSurface() !== final) {
      makeSelection(n);
      cam.match = 0;
      refresh();
      return;
    }
    const source = fixedSurfaces ? final : canvas;
    const cover = source.cloneNode();
    cover.removeAttribute('id');
    cover.getContext('2d').drawImage(source, 0, 0);
    source.after(cover);
    try {
      makeSelection(n);
      cam.match = 1;
      refresh();
      await frame();
      await frame();
      await cover.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 570,
        easing: 'ease-in-out',
      }).finished;
    } finally {
      cover.remove();
      if (buffered) cover.width = 1;
    }
    if (!n && destination === 0) await frameFerrari(0);
    else if (n) cam.match = 0;
  }

  function preparing(n) {
    return 'Preparing ' + names[n] + '…';
  }

  async function pick(n, restore = false) {
    const button = buttons[n];
    if (!restore && destination === n && (button.hasAttribute('aria-busy') || !status.textContent))
      return;
    const ticket = ++revision;
    let failure = '';
    target(n);
    button.setAttribute('aria-busy', 'true');
    status.textContent =
      n && !reduced.matches && !unavailable() && !models.has(n)
        ? 'Loading ' + names[n] + '…'
        : preparing(n);
    try {
      if (reduced.matches) {
        const size = layout();
        await decodeStills(n, size);
        if (ticket !== revision || !reduced.matches || size !== layout()) return;
        document.documentElement.dataset.stills = size;
      }
      if (reduced.matches || unavailable() || restore) {
        makeSelection(n, false);
        cam.match = 0;
        if (reduced.matches || unavailable() || n) last.dataset.poster = String(n);
        else delete last.dataset.poster;
        if (reduced.matches || unavailable() || !n) return;
      }
      // Fetch immediately. Only the camera and the temporary crossfade surface are shared.
      await Promise.all([load(), loadSelection(n)]);
      if (ticket !== revision) return;
      status.textContent = preparing(n);
      if (unavailable() || reduced.matches) {
        makeSelection(n, false);
        last.dataset.poster = String(n);
        return;
      }
      const change = transition.then(() => show(n, ticket));
      transition = change.catch(() => {});
      await change;
    } catch (error) {
      if (ticket !== revision) return;
      target(cam.car);
      if (!reduced.matches && !cam.car && cam.match)
        transition = transition.then(() => frameFerrari(0));
      failure = 'Couldn’t load this car. Tap to retry.';
      console.warn(error);
    } finally {
      if (ticket === revision) {
        button.removeAttribute('aria-busy');
        status.textContent = failure;
      }
    }
  }
  for (const button of buttons) button.onclick = () => pick(+button.dataset.carPick);

  const params = new URLSearchParams(location.search);
  const model = ['garage', 'experience'].includes(params.get('start')) ? params.get('model') : null;
  const startCar = model === 'gt3rs' ? 18 : model === '300sl' ? 1 : 0;
  const selected = cars.findIndex((c) => c.id === (returnPoint()?.car ?? startCar));
  // Hold the displayed pair through a rotation until both new crops are decoded.
  const root = document.documentElement;
  if (reduced.matches) root.dataset.stills = layout();
  if (selected > 0) void pick(selected, true);
  portrait.addEventListener('change', () => {
    if (reduced.matches) void pick(destination, true);
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) root.dataset.stills = layout();
    else delete root.dataset.stills;
    void pick(destination, true);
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
