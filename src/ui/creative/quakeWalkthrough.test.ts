import { describe, expect, it } from 'vitest';
import { quakeCaseEntry } from '../../../scripts/quake-case-entry';
import { depthGap, kamchatkaExample as event } from '../../data/kamchatkaExample';
import { reportPoints, depthY, stepProgress } from './quakeProjection';

describe('Kamchatka walkthrough', () => {
  it('publishes all three readings and their sources before the app starts', () => {
    const page = quakeCaseEntry();
    expect(page).toContain('12:38:03.466 UTC');
    expect(page).toContain('12:38:05.020 UTC');
    expect(page).toContain('6.48 km');
    expect(page).toContain('16.3 km');
    expect(page).toContain(event.report);
    expect(page).toContain('one-quake-both-feeds.json');
  });

  it('plots the recorded epicentres north up and preserves the scale of both axes', () => {
    const [us, eu] = reportPoints;
    expect(us.match.x).toBeGreaterThan(eu.match.x);
    expect(us.match.y).toBeLessThan(eu.match.y);
    const separation = Math.hypot(us.match.x - eu.match.x, us.match.y - eu.match.y);
    expect((separation / 60) * 1.5).toBeCloseTo(event.difference.kilometres);
    const kmPerUnit = 80 / (depthY(80) - depthY(0));
    expect(((eu.retain.y - us.retain.y) * kmPerUnit).toFixed(1)).toBe(depthGap);
    expect((Date.parse(eu.origin) - Date.parse(us.origin)) / 1000).toBe(event.difference.seconds);
  });

  it('settles both points on each plot and reverses without retaining a previous step', () => {
    for (const [progress, step, key] of [
      [-0.1, 0, 'receive'],
      [0.5, 1, 'match'],
      [1.1, 2, 'retain'],
      [0.5, 1, 'match'],
      [0, 0, 'receive'],
    ] as const) {
      const frame = stepProgress(progress);
      expect(frame.active).toBe(step);
      expect(frame.points).toEqual(reportPoints.map((point) => point[key]));
    }
  });
});
