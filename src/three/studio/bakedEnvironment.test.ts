import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import { loadBakedAfterHours } from './bakedEnvironment';

it('reconstructs the exact baked half-float lighting pixels from the packed atlas', async () => {
  const request = vi.fn(
    async (path: string) => new Response(new Uint8Array(await readFile('public' + path))),
  );
  vi.stubGlobal('fetch', request);
  try {
    const map = await loadBakedAfterHours(new AbortController().signal);
    expect(map.texture.image.width).toBe(768);
    expect(
      createHash('sha256').update(new Uint8Array(map.texture.image.data.buffer)).digest('hex'),
    ).toBe('81384cb68734a6571b4a64d7b099f3a5c663a6dc0b01a71aca3e32caa42ea4eb');
    map.dispose();
  } finally {
    vi.unstubAllGlobals();
  }
});
