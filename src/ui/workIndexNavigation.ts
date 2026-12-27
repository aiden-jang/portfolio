import { useLayoutEffect, type MouseEvent } from 'react';

import { collectionLink, type Collection } from './collectionLinks';
import { nextWorkState, visit, workOrigin } from './readingOrigin';
export { acceptWorkOrigin, nextWorkState, workOrigin } from './readingOrigin';

type ReadingPlace = { row: string; top: number; preview?: boolean };
const returningDemo = 'portfolio:returning-demo';

export function plainClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function openWorkRow(row: HTMLElement, href: string) {
  const id = row.dataset.workRow ?? row.dataset.workPreview;
  if (!id) return;
  const place: ReadingPlace = {
    row: id,
    top: row.getBoundingClientRect().top,
    preview: !!row.dataset.workPreview,
  };
  history.replaceState({ ...history.state, workIndexPlace: place }, '');
  row.focus({ preventScroll: true });
  visit(href, { row: id, depth: 1 });
}

export function followWorkRow(event: MouseEvent<HTMLAnchorElement>) {
  if (!plainClick(event)) return;
  event.preventDefault();
  openWorkRow(event.currentTarget, event.currentTarget.href);
}

export function followRelatedStory(event: MouseEvent<HTMLAnchorElement>) {
  const origin = nextWorkState().workOrigin;
  if (!origin || !plainClick(event)) return;
  event.preventDefault();
  visit(event.currentTarget.href, origin);
}

export function indexHref(fallback: Collection = 'projects') {
  return collectionLink(workOrigin()?.row, fallback);
}

export function returnToWorkIndex() {
  const origin = workOrigin();
  if (!origin) return false;
  if (!origin.depth) {
    location.replace(indexHref());
    return true;
  }
  if (origin.row.startsWith('demo-')) {
    try {
      sessionStorage.setItem(returningDemo, origin.row);
    } catch {
      // The original history entry still carries the reading position.
    }
  }
  history.go(-origin.depth);
  return true;
}

export function followWorkIndex(event: MouseEvent<HTMLAnchorElement>) {
  if (!plainClick(event) || !workOrigin()) return;
  event.preventDefault();
  returnToWorkIndex();
}

function takeReturningDemo() {
  if (location.pathname !== '/work/' && !location.hash.startsWith('#projects/')) return;
  try {
    const row = sessionStorage.getItem(returningDemo);
    if (row) sessionStorage.removeItem(returningDemo);
    if (row && row === location.hash.replace(/^#(?:project-|projects\/)/, 'demo-'))
      return { row, top: 48 };
  } catch {
    // History and direct row links work without tab storage.
  }
}

export function useWorkIndexReturn() {
  useLayoutEffect(() => {
    let frame = 0;
    let active = true;
    function restore(demo?: ReadingPlace) {
      const anchor = /^#(?:row-|engineering\/|projects\/)([\w-]+)$/.exec(location.hash);
      const place: ReadingPlace | undefined =
        history.state?.workIndexPlace ??
        demo ??
        (anchor &&
        (!location.hash.startsWith('#projects/') ||
          /^(?:demo-|cover-|notes-|meanwhile|iodine)/.test(anchor[1]))
          ? { row: anchor[1], top: 90 }
          : undefined);
      if (!active || !place || typeof place.row !== 'string' || !Number.isFinite(place.top)) return;
      const rowId =
        place.row === 'migration-proof'
          ? 'monolith-django-rest-react-rewrite'
          : place.row.replace(/^notes-/, '');
      const key = CSS.escape(rowId);
      const preview =
        place.preview && document.querySelector<HTMLElement>('[data-work-preview="' + key + '"]');
      const row = document.querySelector<HTMLElement>('[data-work-row="' + key + '"]');
      if (!row) return;
      const details = row.closest('details');
      if (details) details.open = true;
      const align = () => {
        if (!active) return;
        const scroller = row.closest('dialog') ?? window;
        scroller.scrollBy({
          top: (preview || row).getBoundingClientRect().top - place.top,
          behavior: 'instant',
        });
        // A phone preview can link to a row several screens below it.
        const bounds = row.getBoundingClientRect();
        const target =
          preview && (bounds.top < 0 || bounds.bottom > window.innerHeight) ? preview : row;
        target.focus({ preventScroll: true });
      };
      align();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(align);
    }
    // WebKit can restore the selected project without its most recent history state.
    const onReturn = () => {
      const demo = takeReturningDemo();
      if (
        !demo &&
        !history.state?.workIndexPlace &&
        !/^#(?:row-|engineering\/|projects\/)/.test(location.hash)
      )
        return;
      restore(demo);
      void document.fonts.ready.then(() => restore(demo));
    };
    onReturn();
    window.addEventListener('pageshow', onReturn);
    window.addEventListener('popstate', onReturn);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('pageshow', onReturn);
      window.removeEventListener('popstate', onReturn);
    };
  }, []);
}
