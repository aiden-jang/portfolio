import { describe, expect, it } from 'vitest';
import { PerspectiveCamera } from 'three';
import { updateIntroFov } from './studioEntrance';
import { sampleCorvetteLoop } from './corvetteLoop';

describe('After Hours Corvette loop', () => {
  it('matches the opening poster magnification and returns to the normal lens on cut', () => {
    const camera = new PerspectiveCamera(32, 1.6);
    const focalLength = camera.getFocalLength();
    const opening = sampleCorvetteLoop(0, false, 1.6, true);
    updateIntroFov(camera, 1440, 0, opening.crop);
    expect(camera.getFocalLength() / focalLength).toBeCloseTo(1.25);
    for (const shot of [
      sampleCorvetteLoop(1.51, false, 1.6, true),
      sampleCorvetteLoop(0, false, 1.3, true),
      sampleCorvetteLoop(0, false, 1.6),
    ]) {
      updateIntroFov(camera, 1440, 0, shot.crop);
      expect(camera.getFocalLength()).toBeCloseTo(focalLength);
    }
    updateIntroFov(camera, 390, 0, sampleCorvetteLoop(0, true, 390 / 844, true).crop);
    expect(camera.fov).toBe(34);
  });
  it.each([
    [false, 1440 / 900],
    [true, 390 / 844],
    [true, 375 / 667],
  ])('cuts between all five shots and loops back to the rear', (phone, aspect) => {
    const sample = (time: number) => sampleCorvetteLoop(time, phone, aspect, true);

    expect(sample(1.49).yaw).toBeLessThan(-2);
    expect(Math.abs(sample(1.51).yaw)).toBeLessThan(0.1);
    const earlyTravel = sample(1.6).distance - sample(1.7).distance;
    const lateTravel = sample(4.24).distance - sample(4.34).distance;
    expect(earlyTravel).toBeGreaterThan(0);
    expect(lateTravel).toBeCloseTo(earlyTravel, 8);
    expect(sample(4.36).yaw).toBeLessThan(-2.7);
    expect(sample(5.66).yaw).toBeGreaterThan(1);
    expect(sample(7.14).wheel).toBe(false);
    expect(sample(7.16).wheel).toBe(true);
    expect(Math.abs(sample(7.16).elevation)).toBeLessThan(0.05);
    const earlyTrack = sample(7.25).yaw - sample(7.35).yaw;
    const lateTrack = sample(8.35).yaw - sample(8.45).yaw;
    expect(earlyTrack).toBeGreaterThan(0);
    expect(lateTrack).toBeCloseTo(earlyTrack, 8);
    expect(sample(8.6)).toEqual(sample(0));
  });

  it('starts the low push-in with the Studio shot’s original movement', () => {
    const studioFront = 1.54 + 1.1 + 1.38;
    for (const time of [0.01, 0.4, 0.8]) {
      const studio = sampleCorvetteLoop(studioFront + time, false, 1.6);
      const afterHours = sampleCorvetteLoop(1.5 + time, false, 1.6, true);
      expect(afterHours.distance).toBeCloseTo(studio.distance, 8);
      expect(afterHours.yaw).toBeCloseTo(studio.yaw, 8);
    }
  });
});
