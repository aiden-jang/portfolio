import { useEffect, useRef, useState, type RefObject } from 'react';

export function useGlobeVisibility(
  figure: RefObject<HTMLElement>,
  handle: RefObject<{ sync: () => void }>,
  journey?: boolean,
) {
  const visible = useRef(false);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.portfolio-header');
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = !!entry?.isIntersecting;
        setOnScreen(visible.current && !document.hidden);
        handle.current?.sync();
      },
      { rootMargin: `-${header?.offsetHeight ?? 0}px 0px` },
    );
    observer.observe(figure.current!);
    const sync = () => handle.current?.sync();
    const onVisibility = () => {
      sync();
      // Re-observe so a foreground tab can start when the figure was already in view.
      observer.disconnect();
      observer.observe(figure.current!);
    };
    document.addEventListener('visibilitychange', onVisibility);
    const cut = new MutationObserver(sync);
    if (journey)
      cut.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-before-globe-cut'],
      });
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
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [figure, handle, journey]);
  return { visible, onScreen };
}
