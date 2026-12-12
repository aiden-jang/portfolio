import { memo, useEffect, useId, useRef, useState } from 'react';
import { ControlIcon } from '../ControlIcon';
import { afterSeconds, beforeSeconds, elapsedLabel, waterfallRows } from './waterfall';
import './request-waterfall.css';

const Traces = memo(function Traces({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id + '-ink'}>
        <stop stopColor="#ee8d47" stopOpacity=".33" />
        <stop offset=".73" stopColor="#ffaf71" />
        <stop offset="1" stopColor="#ffebd0" />
      </linearGradient>
      <filter id={id + '-glow'} x="-20%" y="-30%" width="140%" height="160%">
        <feGaussianBlur stdDeviation="10 6" />
      </filter>
      <g id={id + '-bars'} fill={'url(#' + id + '-ink)'}>
        {waterfallRows.map((row, index) => (
          <rect key={index} {...row} height="1.4" />
        ))}
      </g>
      <g id={id + '-lit'}>
        <use href={'#' + id + '-bars'} />
        <use href={'#' + id + '-bars'} filter={'url(#' + id + '-glow)'} opacity=".56" />
      </g>
    </defs>
  );
});

function WaterfallChart({ seconds }: { seconds: number }) {
  const id = useId().replaceAll(':', '');
  const pct = (100 * seconds) / beforeSeconds;
  const loaded = seconds >= afterSeconds;
  return (
    <div className="waterfall-field" aria-hidden="true">
      <div className="waterfall-grid">
        {[0, 10, 15, 20, 30, 40, 45, 50, 60].map((s) => (
          <span
            key={s}
            data-small={s % 15 === 0}
            data-wide={s % 10 === 0}
            style={{ left: (s / beforeSeconds) * 100 + '%' }}
          >
            <b>{s}s</b>
          </span>
        ))}
      </div>
      <svg className="waterfall-trace" viewBox="0 0 960 240" preserveAspectRatio="none">
        <Traces id={id} />
        <clipPath id={id + '-clip'}>
          <rect width={(960 * seconds) / beforeSeconds} height="240" />
        </clipPath>
        {seconds < beforeSeconds && <use href={'#' + id + '-lit'} opacity=".23" />}
        <use href={'#' + id + '-lit'} clipPath={'url(#' + id + '-clip)'} />
      </svg>
      <div className="waterfall-laser">
        <i style={{ width: (Math.min(seconds, afterSeconds) / beforeSeconds) * 100 + '%' }} />
        {loaded && (
          <span>
            <ControlIcon name="check" />
            All line items loaded
          </span>
        )}
      </div>
      <div className="waterfall-cursor" style={{ left: pct + '%' }} />
    </div>
  );
}

export function RequestWaterfall({ interactive = true }: { interactive?: boolean }) {
  const [seconds, setSeconds] = useState(beforeSeconds);
  const [playing, setPlaying] = useState(false);
  const startAt = useRef(0);
  const inputId = useId();
  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    const timer = window.setInterval(() => {
      const next = Math.min(
        beforeSeconds,
        startAt.current + Math.round((performance.now() - start) / 57.5) / 2,
      );
      setSeconds(next);
      if (next === beforeSeconds) setPlaying(false);
    }, 40);
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [playing]);
  function toggle() {
    if (!playing) {
      startAt.current = seconds === beforeSeconds ? 0 : seconds;
      setSeconds(startAt.current);
    }
    setPlaying(!playing);
  }
  return (
    <section className="batch-case-opening" aria-label="Ad Slot Details before and after">
      <div className="waterfall-chart">
        <header>
          <h2>
            Request waterfall <span>Illustrative timing</span>
          </h2>
          {interactive && (
            <div className="waterfall-tools">
              <span aria-hidden="true">{seconds} s</span>
              <button type="button" onClick={toggle}>
                {!playing && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="M4 10A8.5 8.5 0 1 1 6 18M4 4V10H10" />
                  </svg>
                )}
                {playing ? 'Pause' : seconds === beforeSeconds ? 'Replay' : 'Resume'}
              </button>
            </div>
          )}
        </header>
        <div className="waterfall-plot">
          <dl>
            <div>
              <dt className="sr-only">Before</dt>
              <dd>
                120 requests <span className="sr-only">·</span> <strong>~60s</strong>
              </dd>
            </div>
            <div>
              <dt className="sr-only">After</dt>
              <dd>
                1 request <span className="sr-only">·</span> <strong>2s</strong>
              </dd>
            </div>
          </dl>
          <div className="waterfall-timeline">
            <WaterfallChart seconds={seconds} />
            {interactive && (
              <input
                id={inputId}
                aria-label="Elapsed time"
                aria-valuetext={elapsedLabel(seconds)}
                type="range"
                min="0"
                max={beforeSeconds}
                step="0.5"
                value={seconds}
                onChange={(event) => {
                  setPlaying(false);
                  setSeconds(event.currentTarget.valueAsNumber);
                }}
              />
            )}
          </div>
        </div>
      </div>
      {interactive && (
        <footer>
          <label htmlFor={inputId}>Drag across the timeline to compare load times.</label>
          <button
            type="button"
            onClick={() =>
              document
                .querySelector<HTMLElement>('.creative-case .work-story')
                ?.scrollIntoView({ block: 'start' })
            }
          >
            The change <ControlIcon name="arrow" />
          </button>
        </footer>
      )}
    </section>
  );
}
