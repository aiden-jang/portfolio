import { prefersReducedMotion } from '../hooks/reducedMotion';
import { useAppStore } from '../store';
import { useGarageStudio } from './state';

let controls: Promise<typeof import('./GarageStudio') | null> | undefined;

export function loadGarage() {
  return (controls ??= import('./GarageStudio').catch((error) => {
    console.warn('Garage controls unavailable:', error);
    return null;
  }));
}

export function focusGarageTrigger() {
  Array.from(document.querySelectorAll<HTMLButtonElement>('.all-controls-trigger'))
    .find((button) => button.getClientRects().length)
    ?.focus({ preventScroll: true });
}

export function enterGarage(trigger: HTMLButtonElement) {
  void loadGarage();
  const { open } = useGarageStudio.getState();
  if (useAppStore.getState().themeName !== 'blue' || prefersReducedMotion() || !trigger.animate) {
    open();
    return;
  }

  // Switch cameras at the peak of the light, without copying the WebGL canvas.
  const light = document.createElement('div');
  light.className = 'garage-entry-light';
  light.setAttribute('aria-hidden', 'true');
  document.body.append(light);
  const fade = light.animate(
    { opacity: [0, 1] },
    { duration: 260, easing: 'ease-in-out', fill: 'both' },
  );
  const controller = new AbortController();
  const cancel = () => {
    controller.abort();
    fade.cancel();
    light.remove();
  };
  const options = { signal: controller.signal };
  trigger.addEventListener('blur', cancel, options);
  window.addEventListener('scroll', cancel, options);
  window.addEventListener('pointerdown', cancel, options);
  window.addEventListener('keydown', cancel, options);
  fade.onfinish = () => {
    if (controller.signal.aborted) return;
    controller.abort();
    if (!trigger.isConnected || useAppStore.getState().sceneUnavailable) return cancel();
    open();
    const reveal = light.animate(
      { opacity: [1, 0] },
      { duration: 350, easing: 'ease-in-out', fill: 'both' },
    );
    reveal.oncancel = reveal.onfinish = cancel;
  };
}
