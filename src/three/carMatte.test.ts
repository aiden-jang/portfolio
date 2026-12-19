import { expect, it } from 'vitest';
import { Group, PerspectiveCamera, Scene, WebGLRenderTarget, type WebGLRenderer } from 'three';
import { carCoverage, carMatte } from './carMatte';

it('keeps antialiasing, the air under a detached wing and the tire footprint', () => {
  const pixels = new Uint8Array(6 * 5 * 4);
  const mark = (x: number, y: number, alpha = 255) => {
    pixels[(y * 6 + x) * 4 + 3] = alpha;
  };
  mark(1, 4, 120);
  mark(2, 4);
  mark(3, 4);
  mark(3, 3);
  mark(2, 2);
  mark(4, 2);
  mark(4, 1);
  const result = carCoverage(pixels, 6, 5);
  expect(result).toEqual({ left: 1, right: 5, top: 0, bottom: 4 });
  const alpha = (x: number, y: number) => pixels[(y * 6 + x) * 4 + 3];
  expect(alpha(1, 0)).toBe(120);
  expect(alpha(2, 1)).toBe(0);
  expect(alpha(3, 1)).toBe(255);
  expect(alpha(4, 3)).toBe(255);
  expect(carCoverage(new Uint8Array(16), 2, 2)).toBeUndefined();
});

it('renders the selected car in its parked pose and restores the original render target on failure', async () => {
  const car = new Group();
  const garage = new Scene();
  garage.add(car);
  car.rotation.y = Math.PI / 2;
  car.updateMatrixWorld();
  const camera = new PerspectiveCamera();
  camera.position.set(0, 0, 6);
  camera.lookAt(0, 1, 0);
  camera.updateMatrixWorld();
  const pose = camera.matrixWorld.clone();
  const world = car.matrixWorld.clone();
  const original = new WebGLRenderTarget();
  let bound = original;
  const gl = {
    domElement: { width: 10, height: 8 },
    getContext: () => ({ isContextLost: () => false }),
    getRenderTarget: () => bound,
    setRenderTarget: (target: typeof original) => {
      bound = target;
    },
    getClearColor: () => 0,
    getClearAlpha: () => 1,
    setClearColor: () => {},
    clear: () => {},
    render: (scene: Scene, view: typeof camera) => {
      expect(scene.children).toEqual([car]);
      expect(car.parent).toBe(garage);
      expect(view.matrixWorld.equals(pose)).toBe(true);
      expect(car.matrixWorld.equals(world)).toBe(true);
      expect(bound).not.toBe(original);
      throw new Error('lost context');
    },
  };
  await expect(carMatte(gl as unknown as WebGLRenderer, camera, car)).rejects.toThrow(
    'lost context',
  );
  expect(bound).toBe(original);
  expect(car.parent).toBe(garage);
  original.dispose();
});
