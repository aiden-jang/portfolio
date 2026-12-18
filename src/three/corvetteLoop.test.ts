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
      sampleCorvetteLoop(2.18, false, 1.6, true),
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
  ])('eases through all five shots and loops back to the rear', (phone, aspect) => {
    const sample = (time: number) => sampleCorvetteLoop(time, phone, aspect, true);
    expect(sample(2.17).yaw).toBeLessThan(-2);
    expect(sample(2.17).yaw - sample(0).yaw).toBeCloseTo(0.136, 3);
    expect(Math.abs(sample(2.18).yaw)).toBeLessThan(0.1);
    const earlyTravel = sample(2.2).distance - sample(2.4).distance;
    const midTravel = sample(4.1).distance - sample(4.3).distance;
    const lateTravel = sample(6.1).distance - sample(6.3).distance;
    expect(earlyTravel).toBeGreaterThan(0);
    expect(midTravel).toBeGreaterThan(earlyTravel);
    expect(lateTravel).toBeGreaterThan(0);
    expect(lateTravel).toBeLessThan(midTravel);
    expect(sample(6.31).yaw).toBeLessThan(-2.7);
    expect(sample(8.19).yaw).toBeGreaterThan(1);
    expect(sample(10.36).wheel).toBe(false);
    expect(sample(10.37).wheel).toBe(true);
    expect(Math.abs(sample(10.37).elevation)).toBeLessThan(0.05);
    const earlyTrack = sample(10.4).yaw - sample(10.5).yaw;
    const midTrack = sample(11.35).yaw - sample(11.45).yaw;
    const lateTrack = sample(12.35).yaw - sample(12.45).yaw;
    expect(earlyTrack).toBeGreaterThan(0);
    expect(lateTrack).toBeGreaterThan(0);
    expect(midTrack).toBeGreaterThan(Math.max(earlyTrack, lateTrack));
    expect(sample(12.46).wheel).toBe(true);
    expect(sample(12.47).yaw).toBeCloseTo(sample(0).yaw, 3);
  });

  it('starts from the Studio front angle but pushes in more gradually', () => {
    const studioFront = 1.54 + 1.1 + 1.38 + 1e-9;
    const nightFront = 1.5 / 0.69;
    const start = sampleCorvetteLoop(studioFront, false, 1.6);
    const night = sampleCorvetteLoop(nightFront, false, 1.6, true);
    expect(night.yaw).toBeCloseTo(start.yaw, 8);
    expect(night.distance).toBeCloseTo(start.distance, 8);
    expect(sampleCorvetteLoop(nightFront + 1, false, 1.6, true).distance).toBeGreaterThan(
      sampleCorvetteLoop(studioFront + 1, false, 1.6).distance,
    );
  });

  it('leaves room below the links on short phones without changing the shot order', () => {
    const aspect = 320 / 568;
    const phone = (time: number, height: number) =>
      sampleCorvetteLoop(time, true, aspect, true, height);
    expect(phone(0, 568).distance).toBeGreaterThan(phone(0, 667).distance);
    for (const time of [0, 3, 7, 9, 11]) {
      const short = phone(time, 568);
      const regular = phone(time, 667);
      expect(short.shiftY).toBeGreaterThan(regular.shiftY);
      expect(short.yaw).toBe(regular.yaw);
    }
  });
});
