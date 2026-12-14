import { gardenFlowers } from '../showcase/playable/gardenFlowers';
import type { Stroke, XY } from '../showcase/playable/portrait';

export const colors = [
  { name: 'Navy', color: '#273749' },
  { name: 'Vermilion', color: '#ce523b' },
  { name: 'Leaf', color: '#386f5b' },
  { name: 'Violet', color: '#6256ae' },
];
export const sheet = { width: 960, height: 600 };
export const maxLength = 70;
export const flowers = gardenFlowers.map(({ name, phrase, art }) => ({
  name,
  phrase,
  src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art),
}));
export type StudioDraft = {
  flower: number;
  note: string;
  ink: number;
  strokes: Stroke[] | null;
  morning: boolean;
  pets: number;
};
export type SceneProps = {
  draft: StudioDraft;
  change: (patch: Partial<StudioDraft>) => void;
  next: () => void;
};
export function noteText({ flower, note }: StudioDraft) {
  return note.trim() || flowers[flower].phrase;
}

const cacheKey = 'portfolio:studio:draft:1';

function isPoint(p: XY) {
  return (
    Array.isArray(p) &&
    p.length === 2 &&
    p.every(Number.isFinite) &&
    p[0] >= 0 &&
    p[0] <= sheet.width &&
    p[1] >= 0 &&
    p[1] <= sheet.height
  );
}
function isStroke(value: Stroke) {
  return (
    value &&
    Number.isInteger(value.ink) &&
    colors[value.ink] &&
    Array.isArray(value.points) &&
    value.points.length > 0 &&
    value.points.every(isPoint)
  );
}

export function openDraft(): StudioDraft {
  const fresh: StudioDraft = {
    flower: 1,
    note: '',
    ink: 0,
    strokes: null,
    morning: false,
    pets: 0,
  };
  try {
    const d = JSON.parse(sessionStorage.getItem(cacheKey) ?? 'null');
    if (!d) return fresh;
    return {
      note: typeof d.note === 'string' ? d.note.slice(0, maxLength) : '',
      flower: Number.isInteger(d.flower) && flowers[d.flower] ? d.flower : 1,
      ink: Number.isInteger(d.ink) && colors[d.ink] ? d.ink : 0,
      strokes: Array.isArray(d.strokes) && d.strokes.every(isStroke) ? d.strokes : null,
      morning: d.morning === true,
      pets: Number.isSafeInteger(d.pets) && d.pets > 0 ? d.pets : 0,
    };
  } catch {
    return fresh;
  }
}

export function keepDraft(draft: StudioDraft) {
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(draft));
  } catch {
    /* Keep the current drawing in memory if the tab has no storage. */
  }
}
