import type { DirectionalLight, Light, Scene } from 'three';
import { standaloneGarage } from '../../garagePage/standalone';

export const eveningTint = { value: 0 };

// Scale the base rig after the per-car and per-scene lights have been reset.
export function exposeGarage(
  scene: Scene,
  lights: readonly [Light, Light, DirectionalLight, DirectionalLight, DirectionalLight],
  rear: DirectionalLight,
  theme: string,
) {
  if (!standaloneGarage) return;
  const [ambient, hemi, key, fill, rim] = lights;
  eveningTint.value = theme === 'night' ? 1 : theme === 'blue' ? -1 : 0;
  // No extra shadow pass or lights. Shape the fill in the metal and cabin first.
  scene.environmentIntensity *= 0.64;
  ambient.intensity *= 0.63;
  hemi.intensity *= 0.71;
  key.intensity *= 0.79;
  key.position.set(1.3, 6.3, 2.5);
  key.color.setHex(theme === 'night' ? 0xffdda9 : 0xffd1ae);
  fill.intensity *= 0.75;
  fill.color.setHex(0x94bbef);
  rim.position.set(-4.2, 3.4, -4.6);
  rim.color.setHex(0x88baff);
  rim.intensity *= 0.94;
  rear.intensity += 0.18;
}
