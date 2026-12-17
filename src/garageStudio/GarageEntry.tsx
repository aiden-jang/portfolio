import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useDialogFocus } from '../ui/useDialogFocus';
import { usePageScrollLock } from '../ui/usePageScrollLock';
import { useGarageStudio } from './state';
import { useAppStore } from '../store';
import { focusGarageTrigger, loadGarage } from './enterGarage';

const GarageStudio = lazy(async () => {
  const controls = await loadGarage();
  return { default: controls?.GarageStudio ?? GarageUnavailable };
});

function retryGarage() {
  // A new document can resolve fresh asset names after a deployment.
  const url = new URL(location.href);
  url.hash = '';
  if (url.searchParams.get('garage') !== 'studio') {
    const { carIndex, themeName, activeBodyColor } = useAppStore.getState();
    url.searchParams.set('garage', 'studio');
    url.searchParams.set('car', String(carIndex));
    url.searchParams.set('light', themeName);
    url.searchParams.set('paint', activeBodyColor);
  }
  history.replaceState(history.state, '', url);
  location.reload();
}

function GarageNotice({ failed = false }: { failed?: boolean }) {
  const close = useGarageStudio((state) => state.close);
  const dialog = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const [visible, show] = useState(failed);
  useDialogFocus(visible, dialog, back);
  usePageScrollLock(visible);
  useEffect(() => {
    const timer = failed ? undefined : window.setTimeout(() => show(true), 350);
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    };
    window.addEventListener('keydown', escape, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', escape, true);
      if (!useGarageStudio.getState().active) queueMicrotask(focusGarageTrigger);
    };
  }, [close, failed]);

  if (!visible) return null;

  return (
    <div
      ref={dialog}
      className="car-load-notice"
      role="dialog"
      aria-modal="true"
      aria-label="Garage"
    >
      {failed ? <p role="alert">Couldn’t load Garage.</p> : <p role="status">Loading Garage…</p>}
      <button ref={back} type="button" onClick={close}>
        Back to portfolio
      </button>
      {failed && (
        <button type="button" onClick={retryGarage}>
          Retry Garage
        </button>
      )}
    </div>
  );
}

export function GarageEntry() {
  return (
    <Suspense fallback={<GarageNotice />}>
      <GarageStudio />
    </Suspense>
  );
}

function GarageUnavailable() {
  return <GarageNotice failed />;
}
