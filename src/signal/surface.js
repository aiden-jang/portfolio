import { stagedMotion, frameContinuity } from './pacing.js';
const film = document.querySelector('#film');
let mounting = null;
export const currentSurface = () => mounting;
// WebKit can lose the displayed GPU layer when a live canvas is reparented.
export const fixedSurfaces =
  /AppleWebKit/.test(navigator.userAgent) &&
  (!/Chrome|Chromium|Edg\//.test(navigator.userAgent) ||
    /iP(hone|ad|od)/.test(navigator.userAgent));
export const buffered = frameContinuity && fixedSurfaces;
export const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
canvas.className = 'imageSurface';
const water = document.querySelector('#finale');
let visibleHeight;
// A toolbar animation changes dvh on every step. Reserve the tallest surface once,
// then clip it to the sticky stage while retaining the exact visible camera aspect.
if (buffered) water.style.height = 'max(100%, 100lvh)';
export function fitStudio(studio, box, target, scale) {
  const reserved =
    buffered && target === water ? Math.max(box.h, Math.round(target.clientHeight * scale)) : box.h;
  if (canvas.width !== box.w || canvas.height !== reserved) studio.resize(box.w, reserved);
}
// WebKit needs fixed presentation surfaces even while the backing
// buffer changes resolution. Reparenting or resizing a visible GL layer
// on a sticky section can leave it showing only the poster.
export function present(target) {
  if (fixedSurfaces) {
    mounting = target;
    return;
  }
  if (mounting === target) return;
  if (!stagedMotion && mounting && mounting !== film) {
    mounting.width = canvas.width;
    mounting.height = canvas.height;
    mounting.getContext('2d', { alpha: false }).drawImage(canvas, 0, 0);
  }
  target.after(canvas);
  mounting = target;
}
export function publish(target, w, h) {
  if (!fixedSurfaces) return;
  if (target === water) visibleHeight = h;
  if (target.width !== w) target.width = w;
  if (target.height !== canvas.height) target.height = canvas.height;
  const front = target.getContext('2d', { alpha: false });
  front.globalCompositeOperation = 'copy';
  front.drawImage(canvas, 0, h - canvas.height);
}

export function snapshot(target, final, valid) {
  const source = fixedSurfaces || currentSurface() !== final ? final : canvas;
  if (valid) {
    if (target.width !== source.width) target.width = source.width;
    const height = buffered ? (visibleHeight ?? source.height) : source.height;
    if (target.height !== height) target.height = height;
    const context = target.getContext('2d');
    context.globalCompositeOperation = 'copy';
    context.drawImage(source, 0, 0);
  }
  target.hidden = !valid;
}

export function renderScale(w, h, isOpening, rate = 1) {
  const density = Math.min(
    devicePixelRatio,
    fixedSurfaces ? 1.4 : 1.65,
    Math.sqrt((isOpening ? 960000 : 1450000) / (w * h)),
  );
  return isOpening ? density * rate : Math.max(Math.min(1, density), density * rate);
}
