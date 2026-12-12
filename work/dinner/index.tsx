import { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { DinnerTable } from '../../src/ui/showcase/DinnerTable';
import {
  acceptWorkOrigin,
  followWorkIndex,
  indexHref,
  openWorkRow,
  useWorkIndexReturn,
} from '../../src/ui/workIndexNavigation';
import '../base.css';
import './index.css';

export function DinnerExhibit() {
  useWorkIndexReturn();
  useLayoutEffect(() => {
    acceptWorkOrigin();
    if (
      history.state?.workIndexPlace?.row === 'dinner' &&
      Number.isFinite(history.state.dinnerScroll)
    ) {
      window.scrollTo({ top: history.state.dinnerScroll, behavior: 'instant' });
      return;
    }
    if (location.hash === '#project-owewell' || location.hash === '#project-worth') {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, []);
  function read(id: string, trigger: HTMLElement) {
    history.replaceState({ ...history.state, dinnerScroll: scrollY }, '');
    openWorkRow(trigger, '/#work/' + id);
  }
  return (
    <main className="index-dinner-story">
      <nav className="dinner-return" aria-label="Portfolio">
        <a href={indexHref()} onClick={followWorkIndex}>
          ← Work index
        </a>
        <a href="/#sec-contact">Contact</a>
      </nav>
      <DinnerTable
        rememberVisit
        dinner="https://wherever.aidenjang.com"
        bill="https://owewell.aidenjang.com"
        worth="https://worth.aidenjang.com"
        onReadDinner={(el) => read('wherever', el)}
        onReadBill={(el) => read('owewell', el)}
        onReadWorth={(el) => read('worth', el)}
      />
    </main>
  );
}

createRoot(document.getElementById('work-root')!).render(
  <>
    <span className="sr-only" id="external-link-hint">
      Opens in a new tab
    </span>
    <DinnerExhibit />
  </>,
);
