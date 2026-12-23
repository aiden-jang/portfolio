// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { createShowroomRise, riseProgress } from './showroomRise';

it('scrubs from the car and back without leaving a transform on the globe or the showroom', () => {
  const root = document.createElement('div');
  const rise = createShowroomRise(root);
  const draw = (progress: number) => rise(progress, false);
  draw(0);
  expect(root.hasAttribute('data-opening-rise')).toBe(false);
  draw(0.41);
  expect(root.dataset.openingRise).toBe('car');
  const middle = root.style.cssText;
  expect(Number(root.style.getPropertyValue('--rise-light'))).toBe(1);
  expect(Number(root.style.getPropertyValue('--rise-globe-scale'))).toBeCloseTo(1.34);
  expect(Number(root.style.getPropertyValue('--rise-title'))).toBeGreaterThan(0.99);
  expect(Number(root.style.getPropertyValue('--rise-car-scale'))).toBeCloseTo(1.086);
  expect(parseFloat(root.style.getPropertyValue('--rise-car-x'))).toBeCloseTo(-1.44, 1);
  expect(parseFloat(root.style.getPropertyValue('--rise-car-y'))).toBeCloseTo(20.5, 0);
  draw(0.55);
  expect(Number(root.style.getPropertyValue('--rise-globe-scale'))).toBeLessThan(1.34);
  draw(0.72);
  expect(root.dataset.openingRise).toBe('car');
  draw(0.9);
  expect(root.dataset.openingRise).toBe('ready');
  expect(root.style.getPropertyValue('--rise-light')).toBe('0');
  draw(1);
  expect(root.hasAttribute('data-opening-rise')).toBe(false);
  expect(root.style.cssText).toBe('');
  draw(0.41);
  expect(root.style.cssText).toBe(middle);
  draw(0);
  expect(root.style.cssText).toBe('');
});

it('moves the car over half a viewport and limits the largest jump in either direction', () => {
  const root = document.createElement('div');
  const rise = createShowroomRise(root);
  const at = (px: number) => {
    rise(riseProgress(px / 800), false);
    return parseFloat(root.style.getPropertyValue('--rise-car-y')) * 8;
  };
  expect(at(0)).toBeCloseTo(0);
  expect(at(200)).toBeCloseTo(284);
  expect(at(250) - at(150)).toBeCloseTo(208.625, 0);
  expect(at(399)).toBeCloseTo(568, 1);
  expect(root.dataset.openingRise).toBe('car');
  at(401);
  expect(root.dataset.openingRise).toBe('ready');
  expect(at(200)).toBeCloseTo(284);
});

it('isolates moving highlights to the active car layers, including late posters', () => {
  const root = document.createElement('div');
  root.innerHTML = '<div class="portfolio-scene"></div><div class="globe"></div>';
  const scene = root.firstElementChild as HTMLElement;
  const globe = root.lastElementChild as HTMLElement;
  const draw = createShowroomRise(root, globe);
  draw(0.42, false);
  expect(scene.style.getPropertyValue('--rise-car-scale')).not.toBe('');
  expect(root.style.cssText).toBe('');
  const poster = document.createElement('div');
  poster.className = 'opening-poster';
  root.append(poster);
  draw(0.43, false);
  expect(poster.style.cssText).toBe(scene.style.cssText);
  draw(1, false);
  expect(scene.style.cssText + globe.style.cssText + poster.style.cssText).toBe('');
});
