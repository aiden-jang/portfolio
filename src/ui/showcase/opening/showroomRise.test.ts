// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { createShowroomRise } from './showroomRise';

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
  expect(Number(root.style.getPropertyValue('--rise-car-scale'))).toBeCloseTo(1.17);
  expect(parseFloat(root.style.getPropertyValue('--rise-car-x'))).toBeCloseTo(-2.85, 1);
  expect(parseFloat(root.style.getPropertyValue('--rise-car-y'))).toBeCloseTo(28.2, 0);
  draw(0.55);
  expect(Number(root.style.getPropertyValue('--rise-globe-scale'))).toBeLessThan(1.34);
  draw(0.72);
  expect(root.dataset.openingRise).toBe('globe');
  draw(0.87);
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
