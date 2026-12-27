import projection from './assets/kamchatka.webp';
// Precomputed orthographic projection, kept out of the opening's render loop.
export async function drawEarth(canvas) {
  const im = new Image();
  im.src = projection;
  await im.decode();
  canvas.width = im.naturalWidth;
  canvas.height = im.naturalHeight;
  canvas.getContext('2d').drawImage(im, 0, 0);
  canvas.classList.add('painted');
}
