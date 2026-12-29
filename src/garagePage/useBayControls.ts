import { useEffect, type RefObject, type KeyboardEvent } from 'react';
import { adjacentModel } from './collection';
import { cancelCarHint } from './warmCars';

export function carKeys(id: number, select: (id: number) => void) {
  return (e: KeyboardEvent) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    select(adjacentModel(id, e.key === 'ArrowLeft' ? -1 : 1));
  };
}

export function useBayControls(exit: RefObject<HTMLButtonElement>, busy: boolean, id: number) {
  useEffect(() => {
    const bay = exit.current?.closest<HTMLElement>('[data-private]');
    if (!bay || busy) return;
    const touch = window.matchMedia('(pointer: coarse), (hover: none)');
    let timer = 0;
    let lastMotion = 0;
    function rest() {
      if (!bay || bay.querySelector('dialog[open]')) return;
      if (
        !touch.matches &&
        bay.querySelector('.bay-tools button:hover, .studio-preset-switch button:hover')
      )
        return;
      // The initial automatic focus on Portfolio is not keyboard input.
      if (
        document.documentElement.classList.contains('bay-keyboard') &&
        bay.querySelector(':focus-visible')
      )
        return;
      bay.dataset.resting = 'true';
    }
    const wake = (e?: Event) => {
      if (e?.type === 'pointermove') {
        if (e.timeStamp - lastMotion < 140 && !bay.dataset.resting) return;
        lastMotion = e.timeStamp;
      }
      clearTimeout(timer);
      delete bay.dataset.resting;
      timer = window.setTimeout(rest, touch.matches ? 8000 : 4800);
    };
    const events = [
      'pointermove',
      'pointerdown',
      'pointerup',
      'keydown',
      'focusin',
      'focusout',
      'close',
      'pageshow',
    ];
    events.forEach((event) => window.addEventListener(event, wake, true));
    wake();
    return () => {
      events.forEach((event) => window.removeEventListener(event, wake, true));
      cancelCarHint();
      clearTimeout(timer);
      delete bay.dataset.resting;
    };
  }, [exit, busy, id]);
}
