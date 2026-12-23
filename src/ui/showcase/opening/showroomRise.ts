import { lerp } from '../../../math';
import { easedProgress } from '../../../hooks/useScrollStudy';

export const CAR_OUTLINE_EVENT = 'portfolio:car-outline';

export const RISE_SPAN = 0.58;
const start = 0.15;
const carEnd = start + (0.5 / RISE_SPAN) * (1 - start);

export function riseProgress(travel: number) {
  return Math.min(1, start + (travel / RISE_SPAN) * (1 - start));
}

export function createShowroomRise(root: HTMLElement, globe = root) {
  let active = false;
  let last = -1;
  let wasPortrait = false;
  const changed = new Map<HTMLElement, Set<string>>();
  const set = (element: HTMLElement, key: string, value: number, unit = '') => {
    let properties = changed.get(element);
    if (!properties) changed.set(element, (properties = new Set()));
    const name = '--rise-' + key;
    properties.add(name);
    const text = Number(value.toFixed(4)) + unit;
    if (element.style.getPropertyValue(name) !== text) element.style.setProperty(name, text);
  };
  return (t: number, portrait: boolean) => {
    if (t === last && portrait === wasPortrait) return;
    last = t;
    wasPortrait = portrait;
    if (t <= 0 || t >= 1) {
      if (active) {
        root.removeAttribute('data-opening-rise');
        for (const [element, names] of changed)
          for (const name of names) element.style.removeProperty(name);
        changed.clear();
        active = false;
      }
      return;
    }
    const stage = t < carEnd ? 'car' : 'ready';
    if (root.dataset.openingRise !== stage) {
      root.dataset.openingRise = stage;
      if (stage === 'car') window.dispatchEvent(new Event(CAR_OUTLINE_EVENT));
    }
    active = true;
    const travel = easedProgress(t, start, carEnd);
    const lift = easedProgress(t, 0.18, 0.61);
    const settle = easedProgress(t, 0.41, 0.81);
    const light = easedProgress(t, 0.13, 0.32) * (1 - easedProgress(t, 0.55, 0.81));
    const title = easedProgress(t, 0.235, 0.415);
    // Keep frame-by-frame style changes off the rest of the document.
    const layers = root.querySelectorAll<HTMLElement>(
      '.portfolio-scene,.opening-poster,.scene-fallback-poster',
    );
    for (const layer of layers.length ? layers : [root]) {
      set(layer, 'car-scale', 1 + travel * (portrait ? 0.22 : 0.3));
      set(layer, 'car-x', -5 * travel, 'vw');
      set(layer, 'car-y', 71 * travel, 'svh');
      set(layer, 'car-shade', 1 - travel * 0.6);
      set(layer, 'car-opacity', 1 - easedProgress(t, 0.63, carEnd));
      set(layer, 'glint', light);
      set(layer, 'beam-x', lerp(50, 75, easedProgress(t, 0.08, 0.43)), '%');
    }
    set(globe, 'light', light);
    set(globe, 'sun', lerp(-26, -3.4, easedProgress(t, 0.17, 0.7)), 'deg');
    set(globe, 'globe-scale', lerp(1.34, 1, settle));
    set(globe, 'globe-x', (portrait ? 7.7 : 2.7) * (1 - settle), 'vw');
    set(
      globe,
      'globe-y',
      portrait ? 32.2 - 22.4 * lift - 9.8 * settle : 52.7 - 36.2 * lift - 16.5 * settle,
      'svh',
    );
    set(globe, 'globe-show', easedProgress(t, 0.15, 0.33));
    set(globe, 'title-scale', portrait ? 1 : lerp(0.71, 1, settle));
    set(globe, 'title', title);
    set(globe, 'controls', easedProgress(t, 0.69, 0.86));
    set(globe, 'reports', easedProgress(t, 0.76, 0.93));
  };
}
