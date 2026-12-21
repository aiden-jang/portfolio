import { requestBatch } from '../../data/requestBatch';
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
    observer.observe(figure.current!.closest('#sec-experience') ?? figure.current!);
    return () => observer.disconnect();
  }, []);
  const draw = useCallback((_stage: HTMLElement, progress: number, span: number) => {
    const element = figure.current;
    if (!element) return;
    const collapseProgress = span > 1 ? progress * 0.73 : progress;
    const value = Math.max(0, Math.min(1, (collapseProgress - 0.035) / 0.685));
    element.dataset.pulse = String(value);
    // The final outline starts filling at 0.88. Update the unit in the same frame.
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
      <figcaption className="batch-summary">
        <span className="batch-topic">Ad Slot Details</span>
        <h3 id="experience-lead-title">
          One request for <em>the whole ad slot.</em>
        </h3>
        <p>{requestBatch.summary}</p>
        <a
          className="experience-case"
          href={evidenceHref(batchingStory, undefined)}
          onClick={(event) => open?.(event, batchingStory)}
        >
          How I batched the requests <ControlIcon name="arrow" />
        </a>
      </figcaption>
      <div className="batch-graphic" aria-hidden="true">
        <span className="batch-fallback batch-fallback-before">{requestBatch.count}</span>
        <span className="batch-fallback batch-fallback-after">1</span>
        {nearby && <RequestPulse />}
      </div>
      <div className="batch-folio" aria-hidden="true">
        <span className="batch-unit">API requests</span>
        <span className="batch-result">1 API request</span>
        <span className="batch-gesture" aria-hidden="true">
          Scroll to batch <ControlIcon name="arrow" />
        </span>
      </div>
    </figure>
  );
}
