// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { studioPrintDetails } from './printDetails';
import { studioCrop } from './photo';
import { printLayout } from '../ui/photo/postcard';

it('fits both Garage crops and their print borders without changing the photo area', () => {
  const wide = studioCrop(1440, 900, 'landscape');
  expect(wide).toEqual({ width: 1440, height: 810, outputWidth: 1440, outputHeight: 810 });
  const tall = studioCrop(390, 844, 'portrait');
  expect(tall).toEqual({ width: 390, height: 487.5, outputWidth: 624, outputHeight: 780 });
  for (const [crop, w, h] of [
    [wide, 1488, 937],
    [tall, 668, 926],
  ] as const) {
    const sheet = printLayout(crop.outputWidth, crop.outputHeight);
    expect(sheet.width).toBe(w);
    expect(sheet.height).toBe(h);
    expect(sheet.width - 2 * sheet.pad).toBe(crop.outputWidth);
    expect(sheet.height - sheet.caption - sheet.pad).toBe(crop.outputHeight);
  }
});

it('scales the border with the saved photograph and credits single models and lineups', () => {
  const phone = printLayout(390, 844);
  const retina = printLayout(780, 1688);
  expect(phone.pad).toBe(14);
  expect(retina.pad).toBeCloseTo(phone.pad * 2, 0);
  expect(retina.width).toBe(phone.width * 2);
  expect(studioPrintDetails(0, 'walk', 'Ferrari F40').credit).toBe('Model by vecarz');
  expect(studioPrintDetails(0, 'lineup', 'Lineup').credit).toMatch(/^Models by /);
});
