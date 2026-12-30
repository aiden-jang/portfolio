import { bayLighting } from '../../garagePage/room';
import type { Scene } from 'three';
import { Color, MathUtils, type Light } from 'three';
import { prefersReducedMotion } from '../../hooks/reducedMotion';

const blueEdge = new Color(0.23, 0.53, 1);
const iceRim = new Color(0.61, 0.81, 1);

export function fadeVehicleLamps(previous: number | undefined, on: boolean, dt: number) {
  const target = Number(on);
  if (previous === undefined || previous === target || prefersReducedMotion()) return target;
  const step = Math.min(dt, 0.05) / 0.18;
  return MathUtils.clamp(target, previous - step, previous + step);
}

export function sampleAfterHours(
  progress: { current: number | null },
  target: number,
  animate: boolean,
  dt: number,
) {
  const current = progress.current ?? target;
  const step = Math.min(dt, 0.05) / 0.68;
  progress.current =
    animate && !prefersReducedMotion()
      ? MathUtils.clamp(target, current - step, current + step)
      : target;
  return MathUtils.smoothstep(progress.current, 0, 1);
}

export function applyAfterHoursLighting(
  [ambient, hemi, key, fill, rim]: readonly [Light, Light, Light, Light, Light],
  level: number,
  darkPaint: boolean,
) {
  ambient.intensity *= 1 - 0.53 * level;
  hemi.intensity *= 1 - 0.48 * level;
  key.intensity *= 1 - 0.28 * level;
  fill.intensity *= 1 - (darkPaint ? 0.26 : 0.44) * level;
  rim.intensity *= 1 - 0.19 * level;
  // Keep a neutral key on the paint while the cooler rim defines the silhouette.
  ambient.intensity *= 1 - 0.19 * level;
  key.intensity += 0.09 * level;
  fill.intensity += (darkPaint ? 0.105 : 0.075) * level;
  rim.color.lerp(iceRim, 0.4 * level).lerp(blueEdge, 0.78 * level);
  rim.intensity += 0.35 * level;
  if (darkPaint) {
    fill.intensity += 0.17 * level;
    rim.intensity += 0.15 * level;
  }
}

export function lightOpening(theme: string, key: Light, fill: Light, rim: Light) {
  if (theme === 'night') {
    rim.color.setHex(0xffd899);
    key.color.setHex(0xffdfae);
    key.position.set(1.35, 4.24, 5.3);
    key.intensity += 1.05;
    rim.position.set(-3.6, 5.8, 3.18);
    rim.intensity += 0.65;
    fill.intensity *= 0.69;
    fill.color.setHex(0xadc6ff);
  } else if (theme === 'blue') {
    key.color.setHex(0xd6e8ff);
    key.intensity += 0.37;
    rim.color.setHex(0x82aaff);
    rim.intensity += 0.69;
  } else {
    key.color.setHex(0xfff8f0);
    key.intensity += 0.31;
    rim.color.setHex(0xe0edff);
    rim.intensity += 0.26;
  }
}

export function lightRoom(
  scene: Scene,
  [ambient, , key, fill, rim]: readonly [Light, Light, Light, Light, Light],
  theme: string | null,
  darkPaint: boolean,
) {
  if (theme) {
    if (theme === 'night') scene.environmentIntensity *= darkPaint ? 0.86 : 0.61;
    lightOpening(theme, key, fill, rim);
  }
  const bay = bayLighting();
  if (bay) {
    const warm = bay === 'night';
    lightOpening(bay, key, fill, rim);
    scene.environmentIntensity *= warm ? 0.68 : 0.81;
    if (!warm) {
      key.position.set(1.6, 4.65, 4.42);
      key.color.setHex(0xffe2b8);
      key.intensity += 0.38;
      fill.color.setHex(0xaecaff);
      rim.position.set(-3.8, 4.45, 3.85);
    }
    ambient.intensity *= warm ? 0.86 : 0.88;
    fill.intensity *= warm ? 0.84 : 0.78;
  }
}
