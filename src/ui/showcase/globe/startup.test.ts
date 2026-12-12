// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { InteractiveGlobe } from '../InteractiveGlobe';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadGlobeAssets } from './loadAssets';
import { loadRecordedWeather } from './recordedWeatherAssets';
import { loadSatellite } from './satelliteSurface';

const scene = vi.hoisted(() => ({
  render: vi.fn(),
  enhance: vi.fn(),
  dispose: vi.fn(),
}));
vi.mock('./scene', () => ({
  loadGeography: async () => new ArrayBuffer(0),
  loadAurora: async () => new Uint8Array(),
  createGlobeScene: () => scene,
}));
vi.mock('./recordedWeatherAssets', () => ({ loadRecordedWeather: vi.fn() }));
vi.mock('./satelliteSurface', () => ({ loadSatellite: vi.fn() }));

let draw: FrameRequestCallback;
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) =>
    Object.assign(new EventTarget(), { matches: query.includes('max-width') }),
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ metadata: { generated: 1 }, features: [] })),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    draw = callback;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

async function openGlobe(paused = () => false) {
  const assets = await loadGlobeAssets(new AbortController().signal);
  const { engine, snapshot, geography, aurora, layers } = assets;
  const canvas = document.createElement('canvas');
  const art = document.createElement('div');
  art.className = 'preview-thumbnail';
  art.append(canvas);
  return engine.createOrbitGlobe(canvas, snapshot, geography, aurora, {
    layers,
    paused,
    autoRotate: true,
    onRotation: vi.fn(),
    exit: vi.fn(),
    select: vi.fn(),
    failed: vi.fn(),
  });
}

it('paints the phone globe before requesting extra maps and applies them only once', async () => {
  const globe = await openGlobe();
  expect(await globe.firstFrame).toBe(true);
  expect(scene.render).toHaveBeenCalledOnce();
  expect(loadRecordedWeather).not.toHaveBeenCalled();
  expect(loadSatellite).not.toHaveBeenCalled();
  draw(50);
  draw(100);
  await vi.waitFor(() => expect(scene.enhance).toHaveBeenCalledOnce());
  expect(loadRecordedWeather).toHaveBeenCalledOnce();
  expect(loadSatellite).toHaveBeenCalledOnce();
  globe.dispose();
});

it('keeps the still until an explicit launch and skips optional maps with data saving enabled', async () => {
  vi.stubGlobal('navigator', { connection: { saveData: true } });
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  let visibility!: (ratio: number) => void;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(
        report: (entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void,
      ) {
        visibility = (ratio) => report([{ isIntersecting: true, intersectionRatio: ratio }]);
      }
      observe() {
        visibility(1);
      }
      takeRecords() {
        return [];
      }
      disconnect() {}
    },
  );
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(() =>
      root.render(createElement(InteractiveGlobe, { image: '/globe.webp', caption: 'Globe' })),
    );
    await act(() => {
      host.querySelector('img')!.dispatchEvent(new Event('load'));
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(host.querySelector('canvas')).toBeNull();
    await act(() => host.querySelector<HTMLButtonElement>('.orbit-launch')!.click());
    await act(async () => {
      await vi.waitFor(() => expect(scene.render).toHaveBeenCalled());
    });
    expect(document.activeElement).toBe(host.querySelector('canvas'));
    await act(() => visibility(0));
    draw(50);
    expect(scene.render).toHaveBeenCalledOnce();
    await act(() => visibility(1));
    draw(100);
    expect(scene.render).toHaveBeenCalledTimes(2);
    expect(host.querySelector('figcaption')!.textContent).not.toContain('RainViewer');
    expect(loadRecordedWeather).not.toHaveBeenCalled();
    expect(loadSatellite).not.toHaveBeenCalled();
  } finally {
    await act(() => root.unmount());
    host.remove();
  }
});

it('waits to paint the first frame and skips queued draws and captures while covered', async () => {
  let covered = true;
  const globe = await openGlobe(() => covered);
  expect(scene.render).not.toHaveBeenCalled();
  covered = false;
  globe.sync();
  expect(await globe.firstFrame).toBe(true);
  covered = true;
  draw(50);
  expect(globe.capture()).toBeUndefined();
  expect(scene.render).toHaveBeenCalledOnce();
  expect(loadSatellite).not.toHaveBeenCalled();
  globe.dispose();
});

it('releases late maps without drawing into a disposed scene', async () => {
  const close = vi.fn();
  vi.mocked(loadRecordedWeather).mockResolvedValue({
    radar: { close } as unknown as ImageBitmap,
    wind: [],
  });
  const globe = await openGlobe();
  await globe.firstFrame;
  draw(50);
  globe.dispose();
  await vi.waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(scene.enhance).not.toHaveBeenCalled();
});
