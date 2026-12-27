import { nextWorkState, plainClick } from '../workIndexNavigation';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { ReactNode } from 'react';
import { StoryPage } from './StoryPage';
import {
  SearchEvidence,
  OpenEvidence,
  type EvidenceFrame,
  type OpenEvidenceLink,
} from './evidenceNavigation';
import { evidenceHref, storyAtLocation, type StoryId } from './storyRoutes';
import { prepareEngineeringTransition } from './engineeringTransition';
import { animateRequests } from './requestTransition';
import { batchingStory } from './evidenceNavigation';
import './iodine-route.css';

function featuredSource(id: StoryId | null) {
  return id === 'iodine' || id === 'meanwhile' || id === batchingStory;
}

export function EvidenceRoute({
  initialStory,
  children,
}: {
  initialStory?: StoryId;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState<StoryId | null>(initialStory ?? null);
  const active = useRef<StoryId | null>(initialStory ?? null);
  const restoreFrame = useRef(0);
  const routeToken = useRef<symbol>();
  const stopTransfer = useRef<(() => void) | undefined>(undefined);
  const transition = useRef<ViewTransition | null>(null);
  const origin = useRef<{
    scrollY: number;
    restore: () => void;
    title: string;
    restoration: ScrollRestoration;
    frame?: EvidenceFrame;
  } | null>(null);

  const show = (value: StoryId | null) => {
    if (active.current === value) return;
    const prior = active.current;
    const returning =
      history.state?.caseReturnTo === prior && typeof history.state?.caseReturnTop === 'number';
    const forward = history.state?.previousStory === prior;
    stopTransfer.current?.();
    const poster =
      forward && prior === 'meanwhile' && value === batchingStory
        ? document.querySelector('.request-preview-art')?.getBoundingClientRect()
        : undefined;
    const transfer =
      returning && prior && (value === 'iodine' || value === batchingStory)
        ? prepareEngineeringTransition(prior, true)
        : forward && value && (prior === 'iodine' || prior === batchingStory)
          ? prepareEngineeringTransition(value)
          : undefined;
    active.current = value;
    const token = Symbol();
    routeToken.current = token;
    const previous = transition.current;
    previous?.skipTransition();
    transition.current = null;
    cancelAnimationFrame(restoreFrame.current);
    history.scrollRestoration = 'manual';
    const bookmark = origin.current;
    const restoreFocus = () => {
      if (!bookmark || token !== routeToken.current) return;
      restoreFrame.current = requestAnimationFrame(() => {
        if (token !== routeToken.current) return;
        window.scrollTo({ top: bookmark.scrollY, behavior: 'instant' });
        bookmark.restore();
        document.title = bookmark.title;
        history.scrollRestoration = bookmark.restoration;
      });
    };
    const update = () => {
      if (token !== routeToken.current) return;
      flushSync(() => setOpen(value));
      if (value && returning) {
        window.scrollTo({ top: history.state.caseReturnTop, behavior: 'instant' });
        document
          .querySelector<HTMLElement>('.creative-case-next > a')
          ?.focus({ preventScroll: true });
      } else if (value) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        document
          .querySelector<HTMLElement>('.creative-case-heading h1')
          ?.focus({ preventScroll: true });
      } else if (bookmark) {
        window.scrollTo({ top: bookmark.scrollY, behavior: 'instant' });
      }
    };
    if (
      poster ||
      transfer ||
      previous ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !document.startViewTransition
    ) {
      update();
      stopTransfer.current = poster ? animateRequests(poster) : transfer?.();
      if (!value) restoreFocus();
      return;
    }
    const animation = document.startViewTransition(update);
    transition.current = animation;
    void animation.ready.catch(() => {});
    // WebKit can still suppress focus while the outgoing case snapshot is on screen.
    const finish = () => {
      if (transition.current === animation) transition.current = null;
      if (!value) restoreFocus();
    };
    void animation.finished.then(finish, finish);
  };

  useEffect(() => {
    const traverse = () =>
      show(
        storyAtLocation(location) ??
          history.state?.portfolioEvidence ??
          (history.state?.iodineCase ? 'iodine' : (initialStory ?? null)),
      );
    window.addEventListener('popstate', traverse);
    return () => {
      window.removeEventListener('popstate', traverse);
      routeToken.current = undefined;
      stopTransfer.current?.();
      transition.current?.skipTransition();
      cancelAnimationFrame(restoreFrame.current);
    };
  }, [initialStory]);

  const enter: OpenEvidenceLink = (event, id, capture) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return false;
    event.preventDefault();
    const link = event.currentTarget;
    visit(id, link.href, () => link.focus({ preventScroll: true }), false, capture);
    return true;
  };

  const visit = (
    id: StoryId,
    href: string,
    restore: () => void,
    caseSearch: boolean,
    capture?: () => EvidenceFrame | undefined,
  ) => {
    origin.current?.frame?.source.removeAttribute('data-evidence-frame');
    const frame = capture?.();
    frame?.source.setAttribute('data-evidence-frame', '');
    origin.current = {
      restore,
      scrollY: window.scrollY,
      title: document.title,
      restoration: history.scrollRestoration,
      frame,
    };
    // Set this on the entry Back will restore, before WebKit can queue a jump to its section hash.
    history.scrollRestoration = 'manual';
    history.pushState(
      { ...nextWorkState(), portfolioEvidence: id, caseDepth: 1, caseSearch },
      '',
      href,
    );
    show(id);
  };

  return (
    <OpenEvidence.Provider value={enter}>
      {!initialStory && (
        <div hidden={Boolean(open)} className="evidence-portfolio">
          <SearchEvidence.Provider
            value={(id, restore) => visit(id, evidenceHref(id, undefined, '/'), restore, true)}
          >
            {children}
          </SearchEvidence.Provider>
        </div>
      )}
      {open && (
        <StoryPage
          key={open}
          id={open}
          frame={origin.current?.frame}
          previous={
            history.state?.previousCase && featuredSource(history.state.previousStory)
              ? { id: history.state.previousStory, href: history.state.previousCase }
              : undefined
          }
          returnToPortfolio={
            initialStory ? undefined : () => history.go(-(history.state?.caseDepth ?? 1))
          }
          onNextCase={(event) => {
            if (!plainClick(event)) return;
            const next = storyAtLocation(new URL(event.currentTarget.href));
            if (!next) return;
            event.preventDefault();
            const caseDepth = (history.state?.caseDepth ?? 0) + 1;
            const source = featuredSource(open)
              ? { previousCase: location.href, previousStory: open }
              : {};
            history.replaceState(
              { ...history.state, caseReturnTop: window.scrollY, caseReturnTo: next },
              '',
            );
            history.pushState(
              {
                ...nextWorkState(),
                portfolioEvidence: next,
                caseSearch: history.state?.caseSearch,
                caseDepth,
                ...source,
              },
              '',
              event.currentTarget.href,
            );
            show(next);
          }}
        />
      )}
    </OpenEvidence.Provider>
  );
}
