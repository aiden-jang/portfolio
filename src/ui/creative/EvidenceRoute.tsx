import { nextWorkState, plainClick } from '../workIndexNavigation';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { ReactNode } from 'react';
import { StoryPage } from './StoryPage';
import { OpenEvidence, type EvidenceFrame, type OpenEvidenceLink } from './evidenceNavigation';
import { storyAtLocation, type StoryId } from './storyRoutes';
import { animateRequests } from './requestTransition';
import { batchingStory } from './evidenceNavigation';
import './iodine-route.css';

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
    link: HTMLAnchorElement;
    title: string;
    restoration: ScrollRestoration;
    frame?: EvidenceFrame;
  } | null>(null);

  const show = (value: StoryId | null, restoreToLink = true) => {
    if (active.current === value) return;
    const prior = active.current;
    const returning =
      prior === batchingStory &&
      value === 'everythingisfine' &&
      typeof history.state?.caseReturnTop === 'number';
    const poster =
      prior === 'everythingisfine' && value === batchingStory
        ? document.querySelector('.request-preview-art')?.getBoundingClientRect()
        : undefined;
    stopTransfer.current?.();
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
        if (restoreToLink) bookmark.link.focus({ preventScroll: true });
        document.title = bookmark.title;
        history.scrollRestoration = bookmark.restoration;
      });
    };
    const update = () => {
      if (token !== routeToken.current) return;
      flushSync(() => setOpen(value));
      if (returning) {
        window.scrollTo({ top: history.state.caseReturnTop, behavior: 'instant' });
        document.querySelector<HTMLElement>('.request-preview a')?.focus({ preventScroll: true });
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
      !restoreToLink ||
      previous ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !document.startViewTransition
    ) {
      update();
      if (poster) stopTransfer.current = animateRequests(poster);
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
    origin.current?.frame?.source.removeAttribute('data-evidence-frame');
    const frame = capture?.();
    frame?.source.setAttribute('data-evidence-frame', '');
    origin.current = {
      link: event.currentTarget,
      scrollY: window.scrollY,
      title: document.title,
      restoration: history.scrollRestoration,
      frame,
    };
    history.pushState({ ...nextWorkState(), portfolioEvidence: id }, '', event.currentTarget.href);
    show(id);
    return true;
  };

  return (
    <OpenEvidence.Provider value={enter}>
      {!initialStory && (
        <div hidden={Boolean(open)} className="evidence-portfolio">
          {children}
        </div>
      )}
      {open && (
        <StoryPage
          key={open}
          id={open}
          frame={origin.current?.frame}
          viaMeanwhile={open === batchingStory && Boolean(history.state?.previousCase)}
          returnToPortfolio={
            initialStory ? undefined : () => history.go(history.state?.previousCase ? -2 : -1)
          }
          onNextCase={(event) => {
            if (!plainClick(event)) return;
            event.preventDefault();
            const previousCase = location.href;
            history.replaceState({ ...history.state, caseReturnTop: window.scrollY }, '');
            history.pushState(
              { ...nextWorkState(), portfolioEvidence: batchingStory, previousCase },
              '',
              event.currentTarget.href,
            );
            show(batchingStory);
          }}
          openRelatedWork={
            initialStory
              ? undefined
              : (event) => {
                  if (
                    event.defaultPrevented ||
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  history.pushState(
                    { ...nextWorkState(), portfolioWork: true },
                    '',
                    event.currentTarget.href,
                  );
                  show(null, false);
                  dispatchEvent(new HashChangeEvent('hashchange'));
                }
          }
        />
      )}
    </OpenEvidence.Provider>
  );
}
