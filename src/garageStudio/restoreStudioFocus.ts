import { useLayoutEffect, useRef, type RefObject } from 'react';
import { useGarageStudio } from './state';
import { cancelStudioTour, clearSignatureBookmark } from './studioTour';

export function restoreStudioFocus() {
  if (useGarageStudio.getState().active) return;
  cancelStudioTour();
  clearSignatureBookmark();
  Array.from(document.querySelectorAll<HTMLButtonElement>('.all-controls-trigger'))
    .find((button) => button.getClientRects().length)
    ?.focus({ preventScroll: true });
}

type Tool = 'photo' | 'review' | 'study' | null;

export function useStudioToolFocus(dialog: RefObject<HTMLElement>, tool: Tool) {
  const previous = useRef<Tool>(null);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = tool;
    if (tool === 'review') return; // The photograph crop manages its own focus.
    let target: string;
    if (tool === 'photo' || tool === 'study') {
      const group = tool === 'photo' ? 'Photo controls' : 'Rendering passes';
      target = `[aria-label="${group}"] button[aria-pressed="true"]`;
    } else {
      if (!from || dialog.current?.contains(document.activeElement)) return;
      target =
        from === 'study'
          ? '.studio-advanced-trigger'
          : '.studio-desktop-photo, .studio-advanced-trigger';
    }
    dialog.current?.querySelector<HTMLButtonElement>(target)?.focus({ preventScroll: true });
  }, [dialog, tool]);
}
