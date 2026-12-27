import { cars } from './portfolio';
import { canvas, currentSurface, fixedSurfaces } from './surface.js';
import { reduced } from './opening.js';
const names = cars.map((car) => car.name);
const viewer = document.querySelector('#viewer'),
  final = document.querySelector('#finale');
const q = (s) => document.querySelector(s);
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const title = q('.carCopy h2'),
  status = q('#loading'),
  garage = q('.garage');
const cam = { car: 0, model: null, travel: 0, match: 0, inspect: 0, yaw: 0, lift: 0.15, zoom: 1 };
let switching = false,
  selection = 0,
  opened = false,
  scrollTravel = 0;
const models = new Map();
export function garageControls({ load, refresh, unavailable, ready }) {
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
  function makeSelection(n) {
    cam.car = n;
    cam.model = models.get(n) || null;
    title.textContent = names[n];
    garage.dataset.car = n;

    document.querySelectorAll('[data-car-pick]').forEach((b) => {
      b.setAttribute('aria-pressed', String(+b.dataset.carPick === n));
    });
    if (!reduced.matches)
      title.animate(
        [
          { opacity: 0, translate: '0 7px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 420 },
      );
  }
  async function pick(n, button) {
    if (switching || opened || n === cam.car) return;
    switching = true;
    const before = cam.car;
    button.setAttribute('aria-busy', 'true');
    try {
      await load();
      if (n && !models.has(n) && !unavailable()) {
        status.textContent = 'Loading ' + names[n] + '…';
        const { loadCar } = await import('./tracking.js');
        models.set(
          n,
          await loadCar(n, (p) => {
            status.textContent = 'Loading ' + Math.round(p * 100) + '%';
          }),
        );
      }
      status.textContent = '';
      if (unavailable() || reduced.matches) {
        makeSelection(n);
        q('.last').dataset.poster = String(n);
        return;
      }
      delete q('.last').dataset.poster;
      if (!before) await move(610, (u) => (cam.match = u));
      await frame();
      if (currentSurface() !== final) {
        makeSelection(n);
        cam.match = 0;
        refresh();
        return;
      }
      const cover = canvas.cloneNode();
      cover.removeAttribute('id');
      cover.getContext('2d').drawImage(canvas, 0, 0);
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
      if (!n) await move(680, (u) => (cam.match = 1 - u));
      else cam.match = 0;
    } catch (error) {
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

  const room = q('.room'),
    orbitCanvas = document.createElement('canvas');
  room.append(orbitCanvas);
  const viewPose = { yaw: 0, lift: 0.15, zoom: 1 };
  const resetPose = () => Object.assign(cam, viewPose);
  async function enterRoom() {
    if (switching || opened || selection) return false;
    selection = 1;
    if (unavailable()) {
      selection = 0;
      window.open('/?car=' + [0, 18, 20][cam.car], '_blank', 'noopener');
      return false;
    }
    if (!ready()) status.textContent = 'Preparing the model…';
    await load();
    status.textContent = '';
    selection = 0;
    if (!ready()) return false;
    opened = true;
    resetPose();
    viewer.querySelector('.viewNav span').textContent = names[cam.car];
    viewer.showModal();
    const start = q('.stage').getBoundingClientRect().top;
    const startTravel = scrollTravel;
    const opening = ++selection;
    refresh();
    if (!reduced.matches) {
      room.animate([{ transform: 'translateY(' + start + 'px)' }, { transform: 'translateY(0)' }], {
        duration: 560,
        easing: 'cubic-bezier(.2,.7,.27,1)',
      });
      viewer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 270 });
    }
    move(940, (t) => {
      if (opening === selection) {
        cam.inspect = t;
        cam.travel = startTravel * (1 - t);
      }
    });
    return true;
  }
  async function exitRoom() {
    if (!opened) return;
    ++selection;
    const old = { ...cam };
    const shortest = Math.atan2(Math.sin(old.yaw), Math.cos(old.yaw));
    await move(580, (t) => {
      cam.yaw = shortest * (1 - t);
      cam.lift = old.lift + (0.15 - old.lift) * t;
      cam.zoom = old.zoom + (1 - old.zoom) * t;
      cam.inspect = old.inspect * (1 - t);
      cam.travel = old.travel + (scrollTravel - old.travel) * t;
      viewer.style.opacity = String(Math.min(1, (1 - t) * 3));
    });
    viewer.close();
    viewer.style.opacity = '';
    opened = false;
    selection = 0;
    refresh();
  }
  function zoomBy(factor) {
    cam.zoom = clamp(cam.zoom * factor, 0.52, 1.65);
    refresh();
  }
  const points = new Map();
  let span = 0;
  room.onpointerdown = (e) => {
    room.setPointerCapture(e.pointerId);
    points.set(e.pointerId, [e.clientX, e.clientY]);
    span = 0;
  };
  room.onlostpointercapture = (e) => {
    points.delete(e.pointerId);
    span = 0;
  };
  room.onpointermove = (e) => {
    const prev = points.get(e.pointerId);
    if (!prev) return;
    points.set(e.pointerId, [e.clientX, e.clientY]);
    if (points.size === 2) {
      const [a, b] = [...points.values()];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (span && distance) zoomBy(span / distance);
      span = distance;
    } else {
      cam.yaw -= ((e.clientX - prev[0]) * 5.6) / room.clientWidth;
      cam.lift = clamp(cam.lift + ((e.clientY - prev[1]) * 2) / room.clientHeight, 0.035, 0.69);
      refresh();
    }
  };
  room.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoomBy(Math.exp(e.deltaY * 0.001));
    },
    { passive: false },
  );
  viewer.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-reset')) resetPose();
    if (btn.dataset.turn) cam.yaw += (Number(btn.dataset.turn) * Math.PI) / 6;
    if (btn.dataset.zoom) zoomBy(1 - Number(btn.dataset.zoom) * 0.15);
    refresh();
  });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      cam.yaw += e.key === 'ArrowRight' ? 0.18 : -0.18;
      e.preventDefault();
      refresh();
    }
  });
  return {
    cam,
    enterRoom,
    exitRoom,
    get opened() {
      return opened;
    },
    travel(progress) {
      scrollTravel = progress;
      if (opened || cam.travel === progress) return false;
      cam.travel = progress;
      return true;
    },
  };
}
