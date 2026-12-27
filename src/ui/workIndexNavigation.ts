import { useLayoutEffect, type MouseEvent } from 'react';

type ReadingPlace = { row: string; top: number; preview?: boolean };
type WorkOrigin = { row: string; depth: number };
const pendingWork = 'portfolio:index-entry';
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

export function workOrigin(): WorkOrigin | undefined {
  return history.state?.workOrigin;
}

export function nextWorkState() {
  const origin = workOrigin();
  return origin ? { workOrigin: { ...origin, depth: origin.depth ? origin.depth + 1 : 0 } } : {};
}

function visit(href: string, origin: WorkOrigin) {
  const url = new URL(href, location.href);
  // Signal chapters use browser Back. Only readers need a ticket to find the index.
  if (url.pathname === '/' && url.searchParams.has('start')) {
    location.assign(url.href);
    return;
  }
  url.searchParams.set('indexRow', origin.row);
  try {
    // randomUUID requires a secure context, which a private HTTP preview lacks.
    const ticket = crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
    sessionStorage.setItem(pendingWork, JSON.stringify({ ticket, ...origin }));
    url.searchParams.set('visit', ticket);
  } catch {
    // The row anchor still works when tab storage is disabled.
  }
  location.assign(url.href);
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

export function acceptWorkOrigin() {
  const url = new URL(location.href);
  const row = url.searchParams.get('indexRow');
  if (!row || !/^[\w-]+$/.test(row)) return;
  let depth = 0;
  try {
    const ticket = JSON.parse(sessionStorage.getItem(pendingWork) ?? 'null');
    if (ticket && ticket.ticket === url.searchParams.get('visit') && ticket.row === row) {
      depth = ticket.depth;
      sessionStorage.removeItem(pendingWork);
    }
  } catch {
    // A copied link can still return to its named row.
  }
  url.searchParams.delete('indexRow');
  url.searchParams.delete('visit');
  history.replaceState({ ...history.state, workOrigin: { row, depth } }, '', url);
}

export function indexHref() {
  const origin = workOrigin();
  return origin ? '/work/#row-' + encodeURIComponent(origin.row) : '/work/';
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
  if (location.pathname !== '/work/') return;
  try {
    const row = sessionStorage.getItem(returningDemo);
    if (row) sessionStorage.removeItem(returningDemo);
    if (row && row === location.hash.replace(/^#project-/, 'demo-')) return { row, top: 48 };
  } catch {
    // History and direct row links work without tab storage.
  }
}

export function useWorkIndexReturn() {
  useLayoutEffect(() => {
    let frame = 0;
    let active = true;
    function restore(demo?: ReadingPlace) {
      const anchor = /^#row-([\w-]+)$/.exec(location.hash);
      const place: ReadingPlace | undefined =
        history.state?.workIndexPlace ?? (anchor ? { row: anchor[1], top: 48 } : demo);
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
        window.scrollBy({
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
      if (!demo && !history.state?.workIndexPlace && !location.hash.startsWith('#row-')) return;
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
