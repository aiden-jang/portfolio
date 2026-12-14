import { useLayoutEffect, useRef, useState } from 'react';

export const steps = [
  { app: 'wherever', name: 'Pick', icon: 'place' },
  { app: 'owewell', name: 'Split', icon: 'split' },
  { app: 'worth', name: 'Save', icon: 'heart' },
] as const;
export type App = (typeof steps)[number]['app'];

function fromHash() {
  return steps.find(({ app }) => location.hash === '#project-' + app)?.app ?? 'wherever';
}

function anchor(app: App) {
  return document.getElementById('project-' + app)!;
}

function align(app: App) {
  window.scrollTo({ top: anchor(app).offsetTop, behavior: 'instant' });
}

function replaceHash(app: App) {
  const hash = '#project-' + app;
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
}

export function useDinnerRoute() {
  const [app, setApp] = useState<App>(fromHash);
  const stage = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const focusAction = useRef(false);
  const active = useRef(app);

  function go(target: App, focus = false) {
    align(target);
    if (active.current === target) return;
    active.current = target;
    replaceHash(target);
    focusAction.current = focus;
    setApp(target);
  }

  useLayoutEffect(() => {
    if (focusAction.current) {
      action.current?.focus({ preventScroll: true });
      focusAction.current = false;
    }
  }, [app]);

  useLayoutEffect(() => {
    const scene = stage.current!;
    function read() {
      const target = fromHash();
      active.current = target;
      align(target);
      setApp(target);
    }
    function resize() {
      scene.parentElement!.toggleAttribute('data-tall', scene.offsetHeight > innerHeight + 2);
      align(active.current);
    }
    function scroll() {
      const distance = anchor('owewell').offsetTop;
      if (!distance) return;
      const step = scrollY < distance / 2 ? 0 : scrollY < distance * 1.5 ? 1 : 2;
      const target = steps[step].app;
      if (active.current === target) return;
      active.current = target;
      replaceHash(target);
      setApp(target);
    }
    resize();
    const size = new ResizeObserver(resize);
    size.observe(scene);
    window.addEventListener('scroll', scroll);
    window.addEventListener('resize', resize);
    window.addEventListener('hashchange', read);
    return () => {
      size.disconnect();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('hashchange', read);
    };
  }, []);
  return { app, stage, action, go };
}
