import { BoxGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera } from 'three';
import { expect, it } from 'vitest';
import { carRoofline } from './roofline';

it('uses the selected model and actual camera angle for the showroom silhouette', () => {
  const car = new Mesh(new BoxGeometry(3, 1, 1), new MeshBasicMaterial());
  const camera = new PerspectiveCamera(45, 1.6, 0.1, 100);
  camera.position.set(0, 0, 6);
  camera.updateMatrixWorld();
  car.updateMatrixWorld();
  const profile = carRoofline(camera, car);
  expect(profile).toMatch(/^polygon\(/);
  car.rotation.y = Math.PI / 2;
  car.updateMatrixWorld();
  expect(carRoofline(camera, car)).not.toEqual(profile);
  camera.lookAt(0, 1, 6);
  camera.updateMatrixWorld();
  expect(carRoofline(camera, car)).toBeUndefined();
  car.geometry.dispose();
  car.material.dispose();
});
