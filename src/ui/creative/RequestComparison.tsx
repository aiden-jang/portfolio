import { useState } from 'react';
import { ControlIcon } from '../ControlIcon';
import { requestGrid } from './requestGrid';
import './request-comparison.css';

export function RequestComparison({ interactive = true }: { interactive?: boolean }) {
  const [batched, setBatched] = useState(false);
  return (
    <section
      className="batch-case-opening"
      aria-label="Ad Slot Details before and after"
      data-batched={batched}
    >
      <p aria-live="polite">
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
      <svg
        viewBox="0 0 960 240"
        className="request-grid"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        {requestGrid.map((rect, index) => (
          <rect key={index} data-request="" {...rect} />
        ))}
      </svg>
      <div>
        {interactive ? (
          <button type="button" onClick={() => setBatched(!batched)}>
            {batched ? 'Separate the requests' : 'Batch the requests'}
            <ControlIcon name="arrow" />
          </button>
        ) : (
          <p>1 batched request</p>
        )}
        <small>Illustration of a large ad slot</small>
      </div>
    </section>
  );
}
