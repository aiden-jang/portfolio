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
  const chapter = useGarageStudio((state) => state.chapter);
  const previous = useRef<Tool>(null);
  const previousChapter = useRef(chapter);
  useLayoutEffect(() => {
    const from = previous.current;
    const changedChapter = previousChapter.current !== chapter;
    previousChapter.current = chapter;
    previous.current = tool;
    if (tool === 'review') return; // The photograph crop manages its own focus.
    let target: string;
    if (tool === 'photo' || tool === 'study') {
      const group = tool === 'photo' ? 'Photo controls' : 'Rendering passes';
      target = `[aria-label="${group}"] button[aria-pressed="true"]`;
    } else if (changedChapter && document.activeElement === document.body) {
      // The selected chapter can move between the header and the tools dock.
      target = '.studio-chapters button[aria-pressed="true"]';
    } else {
      if (!from || dialog.current?.contains(document.activeElement)) return;
      target =
        from === 'study'
          ? '.studio-advanced-trigger'
          : '.studio-desktop-photo, .studio-advanced-trigger';
    }
    dialog.current?.querySelector<HTMLButtonElement>(target)?.focus({ preventScroll: true });
  }, [chapter, dialog, tool]);
}
