import { useSyncExternalStore } from 'react';

function parkedShowroom() {
  return document.documentElement.hasAttribute('data-showroom-parked');
}
function listenForParking(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-showroom-parked'],
  });
  return () => observer.disconnect();
}
export function useParkedShowroom() {
  return useSyncExternalStore(listenForParking, parkedShowroom, () => false);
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
