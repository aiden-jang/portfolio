import { MathUtils } from 'three';
import type { StudyCamera } from './state';

export const LINEUP_SECONDS = 5.8;
export const LINEUP_OPENING_END = 1.55 / LINEUP_SECONDS;

function writeLineupPosition(params: URLSearchParams, position: number) {
  if (position < LINEUP_OPENING_END) {
    params.set('opening', (position / LINEUP_OPENING_END).toFixed(4));
  } else {
    params.set('glide', ((position - LINEUP_OPENING_END) / (1 - LINEUP_OPENING_END)).toFixed(4));
  }
}

export function writeCameraLink(
  params: URLSearchParams,
  camera: StudyCamera,
  position: number,
  lineup: boolean,
) {
  if (camera === 'orbit') params.delete('camera');
  else params.set('camera', camera);
  params.delete('glide');
  params.delete('opening');
  if (camera !== 'glide') return;
  if (lineup) writeLineupPosition(params, position);
  else params.set('glide', position.toFixed(4));
}

export function readLineupPosition(params: URLSearchParams) {
  const opening = params.has('opening');
  const value = Number(params.get(opening ? 'opening' : 'glide'));
  const progress = Number.isFinite(value) ? MathUtils.clamp(value, 0, 1) : 0;
  // Previously shared glide links point to the close shot.
  return opening
    ? progress * LINEUP_OPENING_END
    : LINEUP_OPENING_END + progress * (1 - LINEUP_OPENING_END);
}
