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
