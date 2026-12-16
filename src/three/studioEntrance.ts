export const motionState = { progress: 1, openingOrbitProgress: 0, openingCrop: 1 };

export function updateIntroFov(
  camera: { fov?: number; updateProjectionMatrix: () => void },
  width: number,
  scrollT: number,
  crop = 1,
) {
  if (typeof camera.fov !== 'number') return;
  const initial = width > 767 ? 32 : 34;
  const base = initial + (35 - initial) * Math.min(1, Math.max(0, scrollT * 5));
  const next =
    crop === 1 ? base : (Math.atan(Math.tan((base * Math.PI) / 360) / crop) * 360) / Math.PI;
  if (camera.fov !== next) {
    camera.fov = next;
    camera.updateProjectionMatrix();
  }
}
