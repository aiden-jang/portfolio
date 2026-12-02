import { useSyncExternalStore } from 'react';

function pastCut() {
  return document.documentElement.hasAttribute('data-past-globe-cut');
}
function listenForCut(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-past-globe-cut'],
  });
  return () => observer.disconnect();
}
export function usePastGlobeCut() {
  return useSyncExternalStore(listenForCut, pastCut, () => false);
}
function snapshot(): boolean {
  return (
    document.hidden ||
    !!document.querySelector(
      'dialog[open], [role="dialog"][aria-modal="true"]:not([aria-hidden="true"], [data-live-scene])',
    )
  );
}

function subscribe(update: () => void): () => void {
  const observer = new MutationObserver(update);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open', 'aria-modal', 'aria-hidden'],
  });
  document.addEventListener('visibilitychange', update);
  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
  };
}

export function useScenePaused(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
