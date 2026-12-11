import { useSyncExternalStore } from 'react';

const query = '(max-width: 767px), (max-height: 550px) and (orientation: landscape)';

function subscribe(update: () => void) {
  const media = window.matchMedia?.(query);
  media?.addEventListener('change', update);
  return () => media?.removeEventListener('change', update);
}

function compact() {
  return (
    window.matchMedia?.(query).matches ??
    (window.innerWidth <= 767 ||
      (window.innerHeight <= 550 && window.innerWidth > window.innerHeight))
  );
}

export function useCompactStudio() {
  return useSyncExternalStore(subscribe, compact, () => false);
}
