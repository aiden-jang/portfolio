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
  expect(Number(root.style.getPropertyValue('--rise-globe-scale'))).toBeGreaterThan(1.5);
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
