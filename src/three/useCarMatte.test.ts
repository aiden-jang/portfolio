// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { Group, PerspectiveCamera } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { CAR_OUTLINE_EVENT } from '../ui/showcase/opening/showroomRise';
import { carMatte } from './carMatte';
import { useCarMatte } from './useCarMatte';

const canvas = document.createElement('canvas');
const renderer = {
  gl: { domElement: canvas },
  camera: new PerspectiveCamera(),
  size: { width: 1440, height: 900 },
  frameloop: 'always',
  clock: { elapsedTime: 0 },
  advance: vi.fn(),
  internal: { frames: 0 },
  get: () => renderer,
};
vi.mock('@react-three/fiber', () => ({ useThree: () => renderer }));
vi.mock('../store', () => ({
  useAppStore: { getState: () => ({ refs: { carModel: new Group() }, isCarLoading: false }) },
}));
vi.mock('./carMatte', () => ({ carMatte: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  document.documentElement.removeAttribute('data-showroom-parked');
  document.documentElement.removeAttribute('data-opening-rise');
  renderer.frameloop = 'always';
  renderer.internal.frames = 0;
  renderer.size.width = 1440;
  renderer.camera.position.z = 0;
});

it.each([0, 1])(
  'reuses the final pose with %i frame(s) queued at the cut and refreshes on resize',
  async (frames) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:parked', revokeObjectURL: vi.fn() });
    vi.useFakeTimers();
    vi.mocked(carMatte).mockResolvedValue({ blob: new Blob(), floor: 'none' });
    const stage = document.createElement('div');
    stage.className = 'portfolio-scene';
    stage.append(canvas);
    const root = createRoot(document.createElement('div'));
    let matte!: ReturnType<typeof useCarMatte>;
    function Effects() {
      matte = useCarMatte();
      return null;
    }
    const tick = async () => {
      vi.advanceTimersToNextFrame();
      await Promise.resolve();
    };
    const request = () => window.dispatchEvent(new Event(CAR_OUTLINE_EVENT));
    try {
      await act(() => root.render(createElement(Effects)));
      await tick();
      document.documentElement.dataset.showroomParked = '';
      document.documentElement.dataset.openingRise = 'car';
      request();
      await tick();
      expect(carMatte).not.toHaveBeenCalled();

      renderer.frameloop = 'never';
      renderer.internal.frames = frames;
      if (!frames) renderer.camera.position.z = 7;
      await act(() => root.render(createElement(Effects)));
      await tick();
      if (frames) {
        expect(carMatte).not.toHaveBeenCalled();
        renderer.camera.position.z = 7;
        matte.drawn.current?.();
        renderer.internal.frames = 0;
        await tick();
      }
      expect(vi.mocked(carMatte).mock.calls[0][1].position.z).toBe(7);
      expect(stage.style.getPropertyValue('--car-matte')).toContain('blob:parked');
      request();
      await tick();
      expect(carMatte).toHaveBeenCalledTimes(1);
      expect(renderer.advance).not.toHaveBeenCalled();

      renderer.size.width = 1280;
      renderer.advance.mockImplementationOnce(() => {
        renderer.camera.position.z = 9;
        matte.drawn.current?.();
      });
      await act(() => root.render(createElement(Effects)));
      await tick();
      await tick();
      expect(renderer.advance).toHaveBeenCalledTimes(1);
      expect(carMatte).toHaveBeenCalledTimes(2);
      expect(vi.mocked(carMatte).mock.calls[1][1].position.z).toBe(9);

      renderer.frameloop = 'always';
      await act(() => root.render(createElement(Effects)));
      expect(stage.style.getPropertyValue('--car-matte')).toBe('');
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:parked');
    } finally {
      await act(() => root.unmount());
    }
  },
);
