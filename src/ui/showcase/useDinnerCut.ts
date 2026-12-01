import { useLayoutEffect, type RefObject } from 'react';

export function useDinnerCut(track: RefObject<HTMLElement>, stage: RefObject<HTMLDivElement>) {
  useLayoutEffect(() => {
    const dinner = track.current;
    const table = stage.current;
    const entrance = dinner?.querySelector<HTMLElement>('.supper-entrance');
    if (!dinner || !table || !entrance || !dinner.previousElementSibling?.matches('.studio-route'))
      return;

    let frame = 0;
    let inset = parseFloat(getComputedStyle(table).top) || 0;
    const paint = () => {
      frame = 0;
      const travel = entrance.offsetHeight;
      const open = !travel || dinner.getBoundingClientRect().top <= inset - travel;
      const phase = open ? 'open' : 'waiting';
      if (dinner.dataset.cut === phase) return;
      table.inert = !open;
      dinner.dataset.cut = phase;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const size = new ResizeObserver(() => {
      inset = parseFloat(getComputedStyle(table).top) || 0;
      queue();
    });
    addEventListener('scroll', queue, { passive: true });
    size.observe(table);
    size.observe(entrance);
    paint();
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener('scroll', queue);
      table.inert = false;
      delete dinner.dataset.cut;
    };
  }, [track, stage]);
}
