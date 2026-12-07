import { useCallback, useContext, useEffect, useRef, useState, type RefObject } from 'react';
import { useScrollStudy } from '../../hooks/useScrollStudy';
import { RequestPulse } from './RequestPulse';
import { ControlIcon } from '../ControlIcon';
import { batchingStory, OpenEvidence } from '../creative/evidenceNavigation';
import { evidenceHref } from '../creative/storyRoutes';
import './batching-spread.css';

export function BatchingSpread({ lane }: { lane: RefObject<HTMLDivElement> }) {
  const open = useContext(OpenEvidence);
  const figure = useRef<HTMLElement>(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearby(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(figure.current!);
    return () => observer.disconnect();
  }, []);
  const draw = useCallback((_stage: HTMLElement, progress: number, span: number) => {
    const element = figure.current;
    if (!element) return;
    // Match the lane's shortened travel while preserving the distance to 2s.
    const collapseProgress = span > 1 ? progress * 0.73 : progress;
    const value = Math.max(0, Math.min(1, (collapseProgress - 0.035) / 0.685));
    element.dataset.pulse = String(value);
    // The final outline starts filling at 0.88. Expose its time in the same frame.
    element.dataset.phase = value >= 0.9 ? 'after' : value >= 0.25 ? 'batching' : 'before';
    element.dispatchEvent(new Event('pulse-position'));
  }, []);
  useScrollStudy(lane, true, draw);

  return (
    <figure
      ref={figure}
      className="batching-spread batch-print"
      data-phase="before"
      aria-label="Request batching comparison"
    >
      <div className="batch-graphic" aria-hidden="true">
        <span className="batch-fallback batch-fallback-before">120</span>
        <span className="batch-fallback batch-fallback-after">1</span>
        {nearby && <RequestPulse />}
        <div className="batch-end-time">
          <strong>2s</strong>
          <span>to open Ad Slot Details</span>
        </div>
      </div>
      <figcaption className="batch-caption">
        <div className="batch-measure" aria-hidden="true">
          <strong>120 → 1</strong>
          <span>API requests</span>
        </div>
        <div className="batch-measure" aria-hidden="true">
          <strong>60s</strong>
          <span>Original load</span>
        </div>
        <span className="sr-only">
          120 separate API calls became one batched request. Ad Slot Details opened in 2 seconds
          instead of about 60.
        </span>
      </figcaption>
      <div className="batch-folio">
        <a
          className="experience-case"
          href={evidenceHref(batchingStory, undefined)}
          onClick={(event) => open?.(event, batchingStory)}
        >
          How I batched the requests <ControlIcon name="arrow" />
        </a>
        <span className="batch-gesture" aria-hidden="true">
          Scroll to batch <ControlIcon name="arrow" />
        </span>
      </div>
    </figure>
  );
}
