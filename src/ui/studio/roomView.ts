// Position interactive details in the same 1440 × 812 artwork as the postcard.
const objects = [
  ['frame', 297, 110, 253, 178],
  ['bean', 627, 484, 211, 190],
  ['toy', 806, 631, 153, 100],
  ['sill', 779, 144, 140, 274],
] as const;

export function roomView(width: number, height: number, narrow: boolean) {
  const scale = Math.min(width / 708, height / 664, Math.max(width / 1440, height / 812));
  // Portrait tablets still need enough of the left wall to show the frame.
  const center = narrow || width < scale * 880 ? 630 : 715;
  const left =
    width < 1440 * scale
      ? Math.max(width - 1440 * scale, Math.min(0, width / 2 - center * scale))
      : (width - 1440 * scale) / 2;
  const top = (height - 812 * scale) / 2;
  const items = objects.map(([id, x, y, w, h]) => ({
    id,
    style: { left: left + x * scale, top: top + y * scale, width: w * scale, height: h * scale },
  }));
  return { items, left, top, scale };
}

export function paintView(scene: HTMLCanvasElement, picture: HTMLCanvasElement) {
  const { clientWidth: width, clientHeight: height } = scene;
  const { items, left, top, scale } = roomView(width, height, width <= 820);
  const pixels = Math.min(2, window.devicePixelRatio || 1);
  scene.width = Math.round(width * pixels);
  scene.height = Math.round(height * pixels);
  const context = scene.getContext('2d')!;
  context.setTransform(pixels, 0, 0, pixels, 0, 0);
  context.imageSmoothingEnabled = false;
  context.drawImage(picture, left, top, 1440 * scale, 812 * scale);
  return items;
}
