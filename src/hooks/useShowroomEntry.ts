import { GLOBE_CUT_VIEWPORT_FRACTION } from '../config';
import { saveData } from './saveData';
import { useAppStore } from '../store';
import { useCallback, useEffect, useState } from 'react';

function opensAtIntro() {
  return (
    (!location.hash || location.hash === '#sec-intro') &&
    !new URLSearchParams(location.search).has('preview') &&
    !history.state?.portfolioCaseReturn
  );
}

export function useShowroomEntry(requested: boolean) {
  const [started, setStarted] = useState(opensAtIntro);
  useEffect(() => {
    if (started) return;
    if (requested) {
      setStarted(true);
      return;
    }
    const intro = document.getElementById('sec-intro');
    if (!intro) return;
    function check() {
      if (
        location.hash.startsWith('#work/') ||
        document.querySelector('[aria-modal="true"], dialog[open]')
      )
        return;
      const bounds = intro!.getBoundingClientRect();
      if (bounds.top < innerHeight && bounds.bottom > innerHeight * 0.12) setStarted(true);
    }
    // Section links restore their scroll position on the first layout frame.
    let observer: IntersectionObserver | undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        observer = new IntersectionObserver(check, { rootMargin: '-12% 0px 0px' });
        observer.observe(intro);
        window.addEventListener('scroll', check, { passive: true });
        window.addEventListener('hashchange', check);
        check();
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('hashchange', check);
    };
  }, [requested, started]);
  return started || requested;
}

// Keep a loaded car for the return trip. A cold renderer can wait behind the opening still.
export function useOpeningRenderer(entered: boolean, required: boolean) {
  const [start, setStart] = useState(false);
  const [mounted, setMounted] = useState(false);
  const onSceneCreated = useCallback(() => setMounted(true), []);
  const warm = useAppStore((s) => Boolean(s.refs.carModel || s.carLoadError || s.sceneUnavailable));
  useEffect(() => {
    if (!entered || required || warm || mounted) return;
    const work = document.getElementById('sec-work');
    if (!work) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0;
    const onCar = () =>
      work.getBoundingClientRect().top >
      innerHeight * (motion.matches ? 0.15 : GLOBE_CUT_VIEWPORT_FRACTION);
    function request(event: Event) {
      // Only a completed tap distinguishes touch interaction from a swipe.
      if (
        event instanceof PointerEvent &&
        event.type === 'pointerdown' &&
        event.pointerType === 'touch'
      )
        return;
      if (event instanceof KeyboardEvent && !['Enter', ' '].includes(event.key)) return;
      if (onCar()) setStart(true);
    }
    function check(event?: Event) {
      clearTimeout(timer);
      const visible = document.visibilityState === 'visible' && onCar();
      // Even the first few pixels can overlap an unfinished scene import.
      if (event?.type === 'scroll' || !visible) setStart(false);
      if (!visible) return;
      const initial = !event && document.body.hasAttribute('data-opening-media');
      const launch = () => {
        if (document.visibilityState === 'visible' && onCar()) setStart(true);
      };
      if (!initial) {
        timer = window.setTimeout(launch, 240);
        return;
      }
      // Give the first swipe priority and avoid competing with a slow poster.
      timer = window.setTimeout(() => {
        const poster = document.querySelector<HTMLImageElement>('.opening-poster img');
        if (poster?.complete && poster.naturalWidth && !saveData()) launch();
        else timer = window.setTimeout(launch, 300);
      }, 700);
    }
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pointerdown', request, { passive: true });
    window.addEventListener('keydown', request);
    window.addEventListener('click', request);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    motion.addEventListener('change', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pointerdown', request);
      window.removeEventListener('keydown', request);
      window.removeEventListener('click', request);
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      motion.removeEventListener('change', check);
    };
  }, [entered, required, warm, mounted]);
  return { renderScene: entered && (required || warm || start || mounted), onSceneCreated };
}
