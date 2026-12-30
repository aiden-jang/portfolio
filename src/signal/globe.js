import projection from './assets/kamchatka.webp';
// Precomputed orthographic projection, kept out of the opening's render loop.
export async function drawEarth(canvas) {
  const im = new Image();
  im.src = projection;
  await im.decode();
  canvas.width = im.naturalWidth;
  canvas.height = im.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(im, 0, 0);
  // The horizon fade moves with the image. Bake it once so scrolling only
  // has to move and fade the finished globe, even on high-density screens.
  const fade = ctx.createLinearGradient(0, 0, 0, canvas.height);
  fade.addColorStop(0.2, 'black');
  fade.addColorStop(0.44, '#000a');
  fade.addColorStop(0.82, 'transparent');
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
  canvas.classList.add('painted');
}
