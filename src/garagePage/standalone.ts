export const standaloneGarage =
  typeof document !== 'undefined' && document.documentElement.hasAttribute('data-garage-page');

export const privateGarage =
  standaloneGarage && new URLSearchParams(location.search).get('preview') === 'private';

let visit: AbortController | undefined;

export function trackGarageDownloads(resume: () => void) {
  visit = new AbortController();
  // WebKit can start the lazy scene between the start of navigation and pagehide.
  const leave = () => visit?.abort();
  window.addEventListener('beforeunload', leave);
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', () => {
    if (!visit?.signal.aborted) return;
    visit = new AbortController();
    resume();
  });
}

export function garageDownloadSignal(signal: AbortSignal) {
  return visit ? AbortSignal.any([signal, visit.signal]) : signal;
}
