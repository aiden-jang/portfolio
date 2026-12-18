import { GLOBE_CUT_VIEWPORT_FRACTION } from '../../../config';

export function waitForGlobeRest(stage: HTMLElement, signal: AbortSignal) {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.querySelector<HTMLElement>('.portfolio-header');
    let timer = 0;
    const status = () => {
      const { top, bottom } = stage.getBoundingClientRect();
      if (motion.matches || bottom <= (header?.offsetHeight ?? 0) + 1 || top > innerHeight * 1.35) {
        return 'leave';
      }
      if (stage.hasAttribute('data-globe-covered')) return 'leave';
      if (document.hidden) return 'wait';
      return top <= innerHeight * GLOBE_CUT_VIEWPORT_FRACTION ? 'ready' : 'wait';
    };
    const finish = (ready: boolean) => {
      clearTimeout(timer);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', schedule);
      signal.removeEventListener('abort', cancel);
      resolve(ready);
    };
    const cancel = () => finish(false);
    function schedule() {
      clearTimeout(timer);
      const state = status();
      if (state === 'leave') return cancel();
      if (state !== 'ready') return;
      const position = scrollY;
      // Keep the poster through the cut while a swipe is still moving.
      timer = window.setTimeout(() => {
        if (scrollY !== position || status() !== 'ready') schedule();
        else finish(true);
      }, 220);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    signal.addEventListener('abort', cancel, { once: true });
    schedule();
  });
}
