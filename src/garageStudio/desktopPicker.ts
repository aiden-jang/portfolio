export function usesDesktopPicker() {
  return matchMedia('(hover: hover) and (pointer: fine)').matches;
}
