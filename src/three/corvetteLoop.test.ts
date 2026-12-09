import { describe, expect, it } from 'vitest';
import { sampleCorvetteLoop } from './corvetteLoop';

describe('After Hours Corvette loop', () => {
  it.each([
    [false, 1440 / 900],
    [true, 390 / 844],
    [true, 375 / 667],
  ])('cuts between all five shots and loops back to the rear', (phone, aspect) => {
    const sample = (time: number) => sampleCorvetteLoop(time, phone, aspect, true);

    expect(sample(2.39).yaw).toBeLessThan(-2);
    expect(Math.abs(sample(2.41).yaw)).toBeLessThan(0.1);
    expect(sample(2.6).distance).toBeGreaterThan(sample(4.6).distance);
    expect(sample(5.81).yaw).toBeLessThan(-2.7);
    expect(sample(7.71).yaw).toBeGreaterThan(1);
    expect(sample(10.29).wheel).toBe(false);
    expect(sample(10.31).wheel).toBe(true);
    expect(Math.abs(sample(10.31).elevation)).toBeLessThan(0.05);
    expect(sample(10.5).yaw).toBeGreaterThan(sample(11.5).yaw);
    expect(sample(12.6).yaw).toBeCloseTo(sample(0).yaw, 8);
  });

  it('slows the low push-in while keeping its original composition', () => {
    const studioFront = 1.54 + 1.1 + 1.38;
    for (const progress of [0.01, 0.4, 0.8]) {
      const studio = sampleCorvetteLoop(studioFront + progress * 1.25, false, 1.6);
      const afterHours = sampleCorvetteLoop(2.4 + progress * 2.8, false, 1.6, true);
      expect(afterHours.distance).toBeCloseTo(studio.distance, 8);
      expect(afterHours.yaw).toBeCloseTo(studio.yaw, 8);
    }
  });

  it.each([2.4, 5.8, 7.7, 10.3, 12.6])('holds the composition before the cut at %ss', (cut) => {
    for (const [phone, aspect] of [
      [false, 1.6],
      [true, 390 / 844],
    ] as const) {
      const sample = (time: number) => sampleCorvetteLoop(time, phone, aspect, true);
      expect(sample(cut - 0.2)).toEqual(sample(cut - 0.01));
      expect(sample(cut + 0.01).yaw).not.toBeCloseTo(sample(cut - 0.01).yaw, 1);
    }
  });
});
