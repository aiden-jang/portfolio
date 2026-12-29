import { prefersReducedMotion } from '../hooks/reducedMotion';
import { useAppStore } from '../store';
import { useGarageStudio } from './state';

let controls: Promise<typeof import('./GarageStudio') | null> | undefined;

async function downloadControls(): Promise<typeof import('./GarageStudio')> {
  try {
    const module = await import('./GarageStudio');
    if (!module.GarageStudio) throw new Error('Garage controls missing');
    return module;
  } catch (error) {
    // A browser can reuse a failed module response even after navigation.
    // Retry only the built entry in this bundle's directory, once its CSS is ready.
    const directory = import.meta.url.slice(0, import.meta.url.lastIndexOf('/') + 1);
    const links = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link'));
    const entry = links.find(
      (link) =>
        link.rel === 'modulepreload' &&
        link.href.startsWith(directory) &&
        /^GarageStudio-[\w-]+\.js$/.test(link.href.slice(directory.length)),
    );
    if (
      !entry ||
      !links.some((link) => link.sheet && /\/GarageStudio-[\w-]+\.css$/.test(link.href))
    )
      throw error;
    const fresh = new URL(entry.href);
    fresh.searchParams.set('retry', String(Date.now()));
    const retry = await import(/* @vite-ignore */ fresh.href);
    if (!retry.GarageStudio) throw new Error('Garage controls missing on retry', { cause: error });
    return retry;
  }
}

export function loadGarage() {
  return (controls ??= downloadControls().catch((error) => {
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
