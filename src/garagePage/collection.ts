import { create } from 'zustand';
import { CARS } from '../cars';
import { pearlWhite } from '../paint';
import { useGarageStudy } from '../garageStudy/state';
import { useAppStore } from '../store';
import { standaloneGarage } from './standalone';

const comparison =
  standaloneGarage &&
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('compare') === 'countach';
export const collection: readonly number[] = comparison ? [19, 10] : [0, 20, 18, 1, 4, 5, 10, 15];

export const displayNames = [
  'F40',
  '300 SL',
  'SUPRA',
  '911 RWB',
  'M3',
  '280Z',
  'R8',
  '911 TURBO',
  '917K',
  'M4 ADRO',
  'MX-5',
  'GR SUPRA',
  '911 GT3',
  'AVENTADOR',
  '296 GT3',
  'RB16B',
  'F1-75',
  'GT-R',
  'GT3 RS',
  'COUNTACH',
  'C8.R',
  'M1 TURBO',
];

const finishes = new Map<number, string>();
if (comparison) finishes.set(19, pearlWhite.hex);
export function changeStudioModel(id: number) {
  const current = useAppStore.getState();
  if (current.carIndex === 19) useGarageStudy.setState({ doorsOpen: false });
  if (standaloneGarage) finishes.set(current.carIndex, current.activeBodyColor);
  current.setCarIndex(id);
  const paint = finishes.get(id);
  if (standaloneGarage && paint) useAppStore.setState({ activeBodyColor: paint });
}

export function adjacentModel(id: number, step: 1 | -1) {
  const at = collection.indexOf(id);
  if (at === -1) return step === 1 ? collection[0] : collection[collection.length - 1];
  return collection[(at + step + collection.length) % collection.length];
}

export const modelName = (id: number) => (id === 20 ? 'Corvette C8.R' : CARS[id].name);

export type Panel = 'cars' | 'paint';
export const useCollection = create(() => ({ panel: null as Panel | null }));
export function showPanel(panel: Panel | null) {
  useCollection.setState({ panel });
}

// A retired comparison link still belongs to the visitor's car, paint and lighting.
export function singleCarParams(url: URL) {
  const p = url.searchParams;
  const exhibit = p.get('exhibit');
  if (
    p.get('scene') === 'lineup' ||
    exhibit === 'porsche' ||
    (exhibit === 'wings' && p.get('shot') === '2')
  ) {
    for (const key of [
      'scene',
      'exhibit',
      'aligned',
      'silhouette',
      'guides',
      'focus',
      'shot',
      'look',
      'camera',
      'glide',
      'yaw',
      'pitch',
      'zoom',
      'variant',
      'part',
      'louvers',
    ])
      p.delete(key);
  }
  return p;
}

export function updateBrowse(value: number, dt: number, reduced: boolean, invalidate: () => void) {
  const target = useCollection.getState().panel ? 1 : 0;
  if (reduced || Math.abs(target - value) < 0.001) return target;
  invalidate();
  return target + (value - target) * Math.exp(-10 * Math.min(dt, 0.06));
}
export function collectionLift(portrait: boolean, height: number, short: number) {
  return portrait
    ? 0.022 + 0.068 * Math.min(1, Math.max(0, (800 - height) / 180))
    : 0.063 + short * 0.055;
}
