import { gzipSync } from 'node:zlib';

// Group each byte of the half-float RGBA pixels and store changes from the previous pixel.
export function packReflections(pixels) {
  const planes = Buffer.alloc(pixels.length);
  let offset = 0;
  for (let channel = 0; channel < 8; channel++) {
    let previous = 0;
    for (let i = channel; i < pixels.length; i += 8) {
      planes[offset++] = pixels[i] - previous;
      previous = pixels[i];
    }
  }
  return gzipSync(planes, { level: 9 });
}
