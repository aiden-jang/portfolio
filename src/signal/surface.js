const film = document.querySelector('#film');
export const canvas = document.createElement('canvas');
let mounting = null;
export const currentSurface = () => mounting;
// WebKit can lose the displayed GPU layer when a live canvas is reparented.
export const fixedSurfaces =
  /AppleWebKit/.test(navigator.userAgent) &&
  (!/Chrome|Chromium|Edg\//.test(navigator.userAgent) ||
    /iP(hone|ad|od)/.test(navigator.userAgent));
canvas.setAttribute('aria-hidden', 'true');
canvas.className = 'imageSurface';
// WebKit needs fixed presentation surfaces even while the backing
// buffer changes resolution. Reparenting or resizing a visible GL layer
// on a sticky section can leave it showing only the poster.
export function present(target) {
  if (fixedSurfaces) {
    mounting = target;
    return;
  }
  if (mounting === target) return;
  if (mounting && mounting !== film) {
    mounting.width = canvas.width;
    mounting.height = canvas.height;
    mounting.getContext('2d', { alpha: false }).drawImage(canvas, 0, 0);
  }
  target.after(canvas);
  mounting = target;
}
export function publish(target, w, h) {
  if (!fixedSurfaces) return;
  if (target.width !== w) target.width = w;
  if (target.height !== h) target.height = h;
  const front = target.getContext('2d', { alpha: false });
  front.globalCompositeOperation = 'copy';
  front.drawImage(canvas, 0, 0);
}
