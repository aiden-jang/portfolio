import {
  CubeUVReflectionMapping,
  DataTexture,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  RGBAFormat,
} from 'three';

// The PMREM atlas generated from the low-light Studio preset at a 256px cube size.
const width = 768;
const height = 1024;

let early: ReturnType<typeof loadBakedAfterHours> | undefined;
export function startReflections(signal: AbortSignal) {
  early = loadBakedAfterHours(signal);
  void early.catch(() => {});
}

export function takeReflections(signal: AbortSignal) {
  const map = early;
  early = undefined;
  return map ?? loadBakedAfterHours(signal);
}

export async function loadBakedAfterHours(signal: AbortSignal) {
  const response = await fetch('/showroom/after-hours.planes.gz', { signal });
  if (!response.ok || !response.body) throw new Error('After Hours reflections unavailable');
  // Some preview servers already decode the transport gzip layer.
  const contents =
    response.headers.get('content-encoding') === 'gzip'
      ? response.body
      : response.body.pipeThrough(new DecompressionStream('gzip'));
  const planes = new Uint8Array(await new Response(contents).arrayBuffer());
  signal.throwIfAborted();
  if (planes.byteLength !== width * height * 8) throw new Error('Invalid reflection texture');
  // Invert packReflections without quantizing the original lighting values.
  const bytes = new Uint8Array(planes.length);
  let offset = 0;
  for (let channel = 0; channel < 8; channel++) {
    let value = 0;
    for (let i = channel; i < bytes.length; i += 8) {
      value += planes[offset++];
      bytes[i] = value;
    }
  }
  const texture = new DataTexture(
    new Uint16Array(bytes.buffer),
    width,
    height,
    RGBAFormat,
    HalfFloatType,
  );
  texture.mapping = CubeUVReflectionMapping;
  texture.colorSpace = LinearSRGBColorSpace;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return { texture, width, height, dispose: () => texture.dispose() };
}
