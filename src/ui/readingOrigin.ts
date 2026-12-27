type WorkOrigin = { row: string; depth: number };
const pendingWork = 'portfolio:index-entry';

export function workOrigin(): WorkOrigin | undefined {
  return history.state?.workOrigin;
}

export function nextWorkState() {
  const origin = workOrigin();
  return origin ? { workOrigin: { ...origin, depth: origin.depth ? origin.depth + 1 : 0 } } : {};
}

export function visit(href: string, origin?: WorkOrigin, project = false) {
  const url = new URL(href, location.href);
  // Signal chapters use browser Back. Only readers need a ticket to find the index.
  if (url.pathname === '/' && url.searchParams.has('start')) {
    location.assign(url.href);
    return;
  }
  if (origin) url.searchParams.set('indexRow', origin.row);
  try {
    // randomUUID requires a secure context, which a private HTTP preview lacks.
    const ticket = crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
    sessionStorage.setItem(pendingWork, JSON.stringify({ ticket, ...origin, project }));
    url.searchParams.set('visit', ticket);
  } catch {
    // The row anchor still works when tab storage is disabled.
  }
  location.assign(url.href);
}

export function openWalkthrough(href: string) {
  visit(href, nextWorkState().workOrigin, true);
}
export function acceptWorkOrigin() {
  const url = new URL(location.href);
  const row = url.searchParams.get('indexRow');
  const visitId = url.searchParams.get('visit');
  if ((!row && !visitId) || (row && !/^[\w-]+$/.test(row))) return;
  let depth = 0,
    fromProject = false;
  try {
    const ticket = JSON.parse(sessionStorage.getItem(pendingWork) ?? 'null');
    if (ticket && ticket.ticket === visitId && (ticket.row ?? null) === row) {
      depth = ticket.depth;
      fromProject = !!ticket.project;
      sessionStorage.removeItem(pendingWork);
    }
  } catch {
    // Direct and shared links must work even without tab storage.
  }
  url.searchParams.delete('indexRow');
  url.searchParams.delete('visit');
  const state = { ...history.state };
  if (row) state.workOrigin = { row, depth };
  if (fromProject) state.fromProject = true;
  history.replaceState(state, '', url);
}
