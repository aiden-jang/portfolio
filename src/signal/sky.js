import reflection from './assets/reflections.bin?url';
let pending;
export function requestSky() {
  pending ??= fetch(reflection).catch(() => null);
}
// The binary stores a gzip-compressed, delta-coded linear RGB16F map in six planes.
export async function bakedSky(T) {
  const w = 384,
    h = 512,
    count = w * h;
  const download = pending || fetch(reflection);
  pending = undefined;
  const response = await download;
  if (!response?.ok) throw new Error('Missing sky reflection');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  if (bytes.length !== count * 6) throw new Error('Incomplete sky reflection');
  const raw = new Uint16Array(count * 4);
  for (let i = 0; i < count; i++) {
    for (let c = 0; c < 3; c++) {
      const j = i + c * 2 * count;
      const value = bytes[j] | (bytes[j + count] << 8);
      raw[4 * i + c] = value + (i % w ? raw[4 * i + c - 4] : 0);
    }
    raw[4 * i + 3] = 15360;
  }
  const map = new T.DataTexture(raw, w, h, T.RGBAFormat, T.HalfFloatType);
  map.mapping = T.CubeUVReflectionMapping;
  map.colorSpace = T.LinearSRGBColorSpace;
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
