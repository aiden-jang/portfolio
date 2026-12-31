import { progressiveLoading } from './pacing.js';
import { requestSky } from './sky.js';
import { returnPoint } from '../garagePage/visit';
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sections = ['work', 'iodine', 'move', 'experience', 'garage', 'contact'];
const stories = {
  meanwhile: 'work',
  iodine: 'iodine',
  'request-batching': 'experience',
};
const fragment = location.hash.slice(1);
export const initialStory = Object.hasOwn(stories, fragment) ? fragment : null;
export const projectReturn = history.state?.projectReturn;
const collection = /^(projects|engineering)(?:\/|$)/.exec(fragment)?.[1];
const start =
  (collection &&
    ((history.state?.collectionFrom || collection) === 'engineering' ? 'experience' : 'work')) ||
  stories[projectReturn?.key] ||
  new URLSearchParams(location.search).get('start') ||
  (fragment === 'selected-work' ? 'work' : fragment);
export const section =
  returnPoint() || fragment === 'garage'
    ? 'garage'
    : stories[initialStory] || (sections.includes(start) ? start : null);
export const modelPath = '/models/ferrari-f120-f40.glb';
let model;
export function takeModel() {
  const pending = model;
  model = null;
  return pending;
}
if (!section && !reduced.matches) {
  // Use the same response for parsing so mobile browsers never have to fetch the model twice.
  model = fetch(modelPath, progressiveLoading ? { priority: 'high' } : undefined)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null);
  if (progressiveLoading) requestSky();
  for (const path of ['/dusk/terrace.webp', '/dusk/bank.webp']) {
    const img = new Image();
    if (progressiveLoading) img.fetchPriority = 'high';
    img.crossOrigin = 'anonymous';
    img.src = path;
  }
}
