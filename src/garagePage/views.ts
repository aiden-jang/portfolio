import type { Orbit } from '../garageStudio/state';
import { initialYaw } from '../garageStudio/optics';

type View = Omit<Orbit, 'shownYaw'>;
const views: Partial<Record<number, View>> = {
  0: { yaw: 2.46, pitch: 0.015, zoom: 1.018 },
  18: { yaw: 2.335, pitch: 0.024, zoom: 1.018 },
  1: { yaw: 2.21, pitch: 0.018, zoom: 1.035 },
  20: { yaw: 0.76, pitch: 0.033, zoom: 1.035 },
  4: { yaw: 2.32, pitch: 0.04, zoom: 1.01 },
  5: { yaw: 0.785, pitch: 0.022, zoom: 1.018 },
  19: { yaw: 0.69, pitch: 0.045, zoom: 1.035 },
  15: { yaw: 0.98, pitch: 0.077, zoom: 1.015 },
};

export function waterfrontPose(id: number) {
  return [0, 18, 1].includes(id) ? views[id] : undefined;
}

export function phoneMargin(id: number) {
  return id === 18 || id === 4 ? 1.05 : id === 0 || id === 19 ? 1.03 : 1.018;
}

export function composed(id: number, orbit: View) {
  const preset = views[id];
  return (
    (preset &&
      preset.yaw === orbit.yaw &&
      preset.pitch === orbit.pitch &&
      preset.zoom === orbit.zoom) ||
    (orbit.pitch === 0 && orbit.zoom === 1 && initialYaw(id) === orbit.yaw)
  );
}

export function nextView(id: number, incoming: number, pose: View) {
  return composed(id, pose) ? views[incoming] : undefined;
}

// Start a short camera arc when a new model is actually drawable. A visitor's
// framing, a shared URL or an active waterfront move owns the camera instead.
export function entranceProgress(
  arc: { id: number; time: number },
  id: number,
  dt: number,
  animate: boolean,
  ready: boolean,
  invalidate: () => void,
) {
  if (arc.id !== id) {
    arc.id = id;
    arc.time = 0;
  }
  if (!animate || document.documentElement.dataset.arriving) arc.time = 1;
  if (arc.time >= 1) return 0;
  if (ready) {
    arc.time = Math.min(1, arc.time + Math.min(dt, 0.09) / 1.18);
    if (arc.time < 1) invalidate();
  }
  return (1 - arc.time) ** 2 * (1 + 2 * arc.time);
}
