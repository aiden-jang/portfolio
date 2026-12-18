import { useEffect, useRef, useState, type RefObject } from 'react';

export function useGlobeVisibility(
  figure: RefObject<HTMLElement>,
  handle: RefObject<{ sync: () => void }>,
  journey?: boolean,
) {
  const visible = useRef(false);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    const header = document.querySelector<HTMLElement>('.portfolio-header');
    const root = document.documentElement;
    const work = journey ? element.closest('#sec-work') : null;
    const update = (intersects: boolean) => {
      // IntersectionObserver still reports a fully transparent globe during the handoff.
      visible.current =
        intersects &&
        !(journey && root.hasAttribute('data-before-globe-cut')) &&
        !work?.hasAttribute('data-globe-covered');
      setOnScreen(visible.current && !document.hidden);
      handle.current?.sync();
    };
    const observer = new IntersectionObserver(([entry]) => update(entry.intersectionRatio > 0), {
      threshold: Number.EPSILON,
      rootMargin: `-${header?.offsetHeight ?? 0}px 0px`,
    });
    const recheck = () => {
      if (journey && root.hasAttribute('data-featured-globe-cut')) {
        const bounds = element.getBoundingClientRect();
        update(
          bounds.bottom > (header?.offsetHeight ?? 0) &&
            bounds.top < innerHeight &&
            bounds.right > 0 &&
            bounds.left < innerWidth,
        );
      } else handle.current?.sync();
      observer.takeRecords();
      observer.disconnect();
      observer.observe(element);
    };
    const sync = () => handle.current?.sync();
    recheck();
    document.addEventListener('visibilitychange', recheck);
    // The initial observer entry can still reflect the clipped scene when the cut opens.
    const cut = new MutationObserver(recheck);
    if (journey)
      cut.observe(root, {
        attributes: true,
        attributeFilter: ['data-featured-globe-cut', 'data-before-globe-cut'],
      });
    if (work) cut.observe(work, { attributes: true, attributeFilter: ['data-globe-covered'] });
    const dialogs = new MutationObserver(sync);
    dialogs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open', 'aria-modal', 'aria-hidden'],
    });
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      cut.disconnect();
      document.removeEventListener('visibilitychange', recheck);
    };
  }, [figure, handle, journey]);
  return { visible, onScreen };
}
