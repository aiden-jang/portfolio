import { useContext, useLayoutEffect, useRef, useState } from 'react';
import type { WorkDetail } from '../../types';
import type { ProductPreview } from '../../data/projectPreviews';
import { depthGap, kamchatkaExample as example } from '../../data/kamchatkaExample';
import { DepthComparison, QuakeReadings } from './quakeJourney';
import { InteractiveGlobe } from './InteractiveGlobe';
import { ControlIcon } from '../ControlIcon';
import { OpenEvidence, type EvidenceFrame } from '../creative/evidenceNavigation';
import { nextWorkState } from '../workIndexNavigation';
import { evidenceHref } from '../creative/storyRoutes';

type Props = {
  item: WorkDetail;
  preview: ProductPreview;
};

export function EarthquakeFeature({ item, preview }: Props) {
  const openEvidence = useContext(OpenEvidence);
  const globeFrame = useRef<{ capture: () => EvidenceFrame | undefined }>(null);
  const compareRoute = '#quake/kamchatka';
  const [comparing, setComparing] = useState(() => location.hash.startsWith(compareRoute));
  const [agency, setAgency] = useState<'USGS' | 'EMSC'>(() =>
    location.hash.endsWith('/EMSC') ? 'EMSC' : 'USGS',
  );
  const returnScroll = useRef<number | null>(null);
  const open = useRef<HTMLElement | null>(null);
  const compareButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const journey = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const sync = () => {
      setComparing(location.hash.startsWith(compareRoute));
      if (location.hash.startsWith(compareRoute))
        setAgency(location.hash.endsWith('/EMSC') ? 'EMSC' : 'USGS');
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);
  useLayoutEffect(() => {
    if (comparing) {
      if (returnScroll.current === null)
        journey.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
      heading.current?.focus({ preventScroll: true });
    } else if (returnScroll.current !== null) {
      const position = returnScroll.current;
      const frame = requestAnimationFrame(() => {
        window.scrollTo({ top: position, behavior: 'instant' });
        const fromEvent = open.current?.classList.contains('orbit-compare-event');
        const target = fromEvent
          ? journey.current?.querySelector<HTMLButtonElement>('.orbit-compare-event')
          : compareButton.current;
        (target ?? compareButton.current)?.focus({ preventScroll: true });
        open.current = null;
        returnScroll.current = null;
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [comparing]);
  const launchComparison = (trigger: HTMLElement) => {
    returnScroll.current = window.scrollY;
    open.current = trigger;
    history.pushState(
      { ...nextWorkState(), quakeComparison: true },
      '',
      compareRoute + '/' + agency,
    );
    setComparing(true);
  };
  const closeComparison = () => {
    if (history.state?.quakeComparison) history.back();
    else {
      returnScroll.current = window.scrollY;
      history.replaceState(history.state, '', '#project-everythingisfine');
      setComparing(false);
    }
  };
  const openApp = item.link && (
    <a
      className={comparing ? 'earthquake-app' : 'featured-open'}
      href={item.link.url}
      target="_blank"
      aria-describedby="external-link-hint"
      aria-label="Open meanwhile."
      rel="noopener"
    >
      Open app <span aria-hidden="true">↗</span>
    </a>
  );
  return (
    <article
      ref={journey}
      id="project-everythingisfine"
      className="quake-journey-run"
      data-report-open={comparing || undefined}
      data-report-agency={agency}
    >
      <div className="earthquake-feature" data-study-pin>
        <h3>
          {!comparing && (
            <span className="feature-number" aria-hidden="true">
              Featured work <i /> 01
            </span>
          )}
          {item.shortName}
        </h3>
        {comparing && openApp}
        <div className="earthquake-orbit-slot">
          <InteractiveGlobe
            image={preview.image}
            caption={preview.caption}
            onCompare={launchComparison}
            journey
            inspecting={comparing}
            frameRef={globeFrame}
            evidence={{ agency, setAgency, openEvidence }}
          />
        </div>
        <div className={comparing ? 'linked-quake-report' : 'quake-summary'}>
          {comparing ? (
            <>
              <h4 tabIndex={-1} ref={heading}>
                {example.place}
              </h4>
              <time dateTime={example.timestamp}>
                {example.date} &nbsp; · &nbsp; {example.time}
              </time>
              <DepthComparison
                agency={agency}
                select={(name) => {
                  setAgency(name);
                  history.replaceState(history.state, '', compareRoute + '/' + name);
                }}
              />
              <p>The estimates differ by {depthGap} km.</p>
            </>
          ) : (
            <>
              <p>
                One earthquake. Two agencies.
                <br />
                Depth estimates <strong>{depthGap} km apart.</strong>
              </p>
              <QuakeReadings />
            </>
          )}
          <div className="quake-links">
            {comparing ? (
              <button type="button" onClick={closeComparison}>
                <ControlIcon name="arrow" /> Back to globe
              </button>
            ) : (
              <>
                {openApp}
                <button
                  ref={compareButton}
                  type="button"
                  className="earthquake-compare"
                  aria-label="Compare the Kamchatka reports"
                  onClick={(event) => launchComparison(event.currentTarget)}
                >
                  Compare reports <ControlIcon name="arrow" />
                </button>
              </>
            )}
            <a
              href={evidenceHref('everythingisfine', { agency })}
              aria-label={comparing ? undefined : 'How I matched the reports'}
              onClick={(event) =>
                openEvidence?.(event, 'everythingisfine', () => globeFrame.current?.capture())
              }
            >
              {comparing ? 'Case study' : 'How I matched them'} <ControlIcon name="arrow" />
            </a>
          </div>
        </div>
        {!comparing && <div className="event-caption">Kamchatka &nbsp; M5.8</div>}
        {!comparing && (
          <a className="feature-next" href="#project-iodine">
            Next &nbsp; iodine <ControlIcon name="arrow" />
          </a>
        )}
        <span className="earthquake-record">
          Recorded layers · USGS · NOAA <span>· </span>
          <a
            href="https://www.rainviewer.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-describedby="external-link-hint"
          >
            Radar by RainViewer
          </a>
        </span>
      </div>
    </article>
  );
}
