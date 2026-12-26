import { Texture, TextureLoader } from 'three';
import { expect, test, vi } from 'vitest';
import { studioSurfacesReady } from './textures';

test('the opening waits only for its own skyline and recovers if it fails', () => {
  const requests = new Map<string, (ok: boolean) => void>();
  vi.stubGlobal('window', new EventTarget());
  const load = vi
    .spyOn(TextureLoader.prototype, 'load')
    .mockImplementation((url, done, _, fail) => {
      const texture = new Texture();
      requests.set(url.split('/').pop()!, (ok) => {
        if (ok) done?.(texture);
        else fail?.(new Error('offline'));
      });
      return texture;
    });
  try {
    expect(studioSurfacesReady(false, 'blue')).toBe(false);
    expect(requests.has('midtown.jpg')).toBe(false);
    for (const file of ['plate-desktop.jpg', 'concrete.jpg', 'floor.jpg'])
      requests.get(file)!(true);
    expect(studioSurfacesReady(false, 'studio')).toBe(true);
    expect(studioSurfacesReady(false, 'blue')).toBe(false);
    requests.get('river.jpg')!(true);
    expect(studioSurfacesReady(false, 'blue')).toBe(true);
    expect(studioSurfacesReady(true, 'night')).toBe(false);
    requests.get('plate-mobile.jpg')!(true);
    expect(studioSurfacesReady(true, 'night')).toBe(false);
    requests.get('midtown.jpg')!(false);
    expect(studioSurfacesReady(true, 'night')).toBe(true);
    expect(load).toHaveBeenCalledTimes(requests.size);
  } finally {
    load.mockRestore();
    vi.unstubAllGlobals();
  }
});
