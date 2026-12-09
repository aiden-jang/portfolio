import { useCallback, useEffect, useRef } from 'react';

export function useHeaderVisibility() {
  const header = useRef<HTMLDivElement>(null);
  const holdUntil = useRef(0);
  const reveal = useCallback(() => {
    holdUntil.current = performance.now() + 1200;
    header.current?.removeAttribute('data-away');
  }, []);

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let previous = scrollY;
    let travel = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const delta = scrollY - previous;
      previous = scrollY;
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      if (
        motion.matches ||
        scrollY < innerHeight ||
        element.contains(document.activeElement) ||
        performance.now() < holdUntil.current
      ) {
        element.removeAttribute('data-away');
        travel = 0;
      } else if (travel > 64) {
        element.setAttribute('data-away', '');
      } else if (travel < -12) {
        element.removeAttribute('data-away');
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const reset = () => {
      travel = 0;
      previous = scrollY;
      reveal();
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('hashchange', reset);
    window.addEventListener('popstate', reset);
    window.addEventListener('resize', reset);
    motion.addEventListener('change', reset);
    reset();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('hashchange', reset);
      window.removeEventListener('popstate', reset);
      window.removeEventListener('resize', reset);
      motion.removeEventListener('change', reset);
      element.removeAttribute('data-away');
    };
  }, [reveal]);

  return { header, reveal };
}
