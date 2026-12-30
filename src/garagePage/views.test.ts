import { expect, it } from 'vitest';
import { nextView, waterfrontPose } from './views';

it('lands on a rear view on the same side of each of the waterfront models', () => {
  for (const id of [0, 18, 1]) {
    const camera = waterfrontPose(id)!;
    expect(camera.yaw).toBeGreaterThan(Math.PI / 2);
    expect(camera.yaw).toBeLessThan(2.635);
    expect(camera.zoom).toBeGreaterThanOrEqual(1);
  }
  expect(waterfrontPose(20)).toBeUndefined();
});

it('uses the next composition until a visitor chooses their own angle or zoom', () => {
  const porsche = waterfrontPose(18)!;
  const race = nextView(18, 20, porsche);
  expect(race?.yaw).toBeLessThan(Math.PI / 2);
  expect(nextView(20, 18, race!)).toEqual(porsche);
  expect(nextView(18, 20, { ...porsche, yaw: 1.8 })).toBeUndefined();
  expect(nextView(18, 20, { ...porsche, zoom: 0.73 })).toBeUndefined();
  expect(nextView(18, 20, { ...porsche, pitch: 0.122 })).toBeUndefined();
});
