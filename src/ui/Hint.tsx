import { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { COMMAND_MENU_EVENT } from './useCommandMenuEvents';
import { useGarageStudio } from '../garageStudio/state';
import './all-controls.css';

export function AllControlsButton() {
  const unavailable = useAppStore((state) => state.sceneUnavailable);
  return (
    <button
      type="button"
      className="all-controls-trigger"
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        if (useAppStore.getState().sceneUnavailable)
          window.dispatchEvent(new Event(COMMAND_MENU_EVENT));
        else useGarageStudio.getState().open();
      }}
    >
      {unavailable ? 'Open commands' : 'Enter garage'}
    </button>
  );
}

export function Hint() {
  const [triedOrbit, setTriedOrbit] = useState(false);
  const sectionIndex = useAppStore((state) => state.sectionIndex);
  const loading = useAppStore((state) => state.isCarLoading);
  const error = useAppStore((state) => state.carLoadError);
  const manual = useAppStore((state) => state.hasManualView);
  useEffect(() => {
    const observer = new MutationObserver(() => {
      if (document.body.classList.contains('orbiting')) setTriedOrbit(true);
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);
  return (
    <>
      {sectionIndex === 0 && !loading && !error && !manual && !triedOrbit && (
        <p className="orbit-invitation">
          <span className="orbit-hint-desktop hidden md:inline">Drag the car to orbit.</span>
          <span className="orbit-hint-mobile md:hidden">Swipe sideways to orbit.</span>
        </p>
      )}
      <p className="orbit-status">Drag to orbit · release to scroll</p>
    </>
  );
}
