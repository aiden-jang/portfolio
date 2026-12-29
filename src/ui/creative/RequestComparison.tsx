import { useState } from 'react';
import { ControlIcon } from '../ControlIcon';
import { Field, Threads, Beacon } from '../SignalPaths';
import { fan } from '../engineeringPaths';
import { requestGrid } from './requestGrid';
import './request-comparison.css';

const streams = fan(30, (t, i) => {
  const row = i % 6;
  const y = 98.6 + row * 27;
  return (
    'M58 170 C' +
    (170 + t * 210) +
    ' ' +
    (170 + t * 352) +
    ' ' +
    (191 + t * 86) +
    ' ' +
    (y - t * 288) +
    ' 378 ' +
    y
  );
});
const join = fan(
  12,
  (t) => 'M58 170 C204 ' + (170 + t * 64) + ' 263 ' + (170 - t * 46) + ' 343 170',
);

export function RequestComparison({
  interactive = true,
  startBatched = false,
}: {
  interactive?: boolean;
  startBatched?: boolean;
}) {
  const [batched, setBatched] = useState(startBatched);
  return (
    <section
      className="batch-case-opening"
      aria-label="Ad Slot Details before and after"
      data-batched={batched}
    >
      <p aria-live="polite" aria-atomic="true">
        {batched ? (
          <>
            <strong>1</strong> batched request
          </>
        ) : (
          <>
            <strong>{requestGrid.length}</strong> individual requests
          </>
        )}
      </p>
      <div className="batch-field">
        <Field name="batch" height={320}>
          <g className="batch-multiple">
            <Threads name="batch" paths={streams} tone="ice" trail={!batched} />
          </g>
          <g className="batch-single">
            <Threads name="batch" paths={join} trail={batched} />
            <Beacon name="batch" x={343} y={170} size={68} />
          </g>
          <Beacon name="batch" x={58} y={170} size={92} tone={batched ? 'ember' : 'ice'} />
        </Field>
        <svg
          className="request-grid"
          viewBox="0 0 960 240"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          {requestGrid.map(({ x, y, width, height }, idx) => (
            <rect
              key={idx}
              data-request=""
              x={x + width / 2 - 9}
              y={y + height / 2 - 6}
              width={18}
              height={12}
              rx={6}
              style={{ transitionDelay: (idx % 20) * 16 + 'ms' }}
            />
          ))}
        </svg>
        <span>Browser</span>
        <span>Line items</span>
      </div>
      <div className="batch-response">
        {interactive ? (
          <button type="button" onClick={() => setBatched(!batched)}>
            {batched ? 'Separate the requests' : 'Batch the requests'}
            <ControlIcon name="arrow" />
          </button>
        ) : (
          <p>1 batched request</p>
        )}
        <small>{batched ? 'Joined by Django.' : 'One call per line item.'}</small>
      </div>
    </section>
  );
}
