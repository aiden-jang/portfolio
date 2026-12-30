import { MathUtils } from 'three';
import type { PerspectiveCamera, Vector3 } from 'three';
import { standaloneGarage } from '../garagePage/standalone';
import { useGarageStudy } from '../garageStudy/state';

export const rearThreeQuarter = -2.59;
export function initialYaw(id: number) {
  if (!standaloneGarage) return 0.65;
  return id === 0 ? rearThreeQuarter : 0.66;
}

export function canPinch(camera: string) {
  return camera === 'deck' || (standaloneGarage && (camera === 'orbit' || camera === 'profile'));
}

export function minZoom() {
  if (useGarageStudy.getState().camera === 'deck') return 0.64;
  return standaloneGarage ? 0.66 : 0.8;
}

export type OrbitFrame = {
  yaw: number;
  radius: number;
  lift: number;
  target: Vector3;
  fov: number;
};
export function placeOrbit(camera: PerspectiveCamera, current: OrbitFrame) {
  const horizontal = Math.sqrt(Math.max(0.12, current.radius ** 2 - current.lift ** 2));
  camera.position.set(
    current.target.x + Math.sin(current.yaw) * horizontal,
    current.target.y + current.lift,
    current.target.z + Math.cos(current.yaw) * horizontal,
  );
  camera.fov = current.fov;
  camera.lookAt(current.target);
}

export function shiftLens(
  camera: PerspectiveCamera,
  size: { width: number; height: number },
  x: number,
  y: number,
  step?: number,
) {
  const previous = camera.view?.enabled ? camera.view : null;
  camera.setViewOffset(
    size.width,
    size.height,
    MathUtils.lerp(previous?.offsetX ?? 0, x * size.width, step ?? 1),
    MathUtils.lerp(previous?.offsetY ?? 0, y * size.height, step ?? 1),
    size.width,
    size.height,
  );
}

export function sideOffset(yaw: number, portrait: boolean, id: number, zoom: number) {
  const side = Math.sin(2 * yaw);
  const balance =
    ((portrait ? 0.044 : 0.056) * side * (id === 20 || id === 0 ? 1 : 0.74)) / Math.max(0.8, zoom);
  const centerOffset = (portrait ? 0.014 : 0.012) * Math.cos(yaw);
  return centerOffset - balance;
}
