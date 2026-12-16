import './engineering-example.css';
import { useState } from 'react';

const snapshots = [
  [
    '09:00',
    'active',
    'Ad eligible',
    'The first export shows an active line item. Step through the snapshots to find the interruption.',
  ],
  [
    '09:15',
    'paused',
    'The ad disappears',
    'A pause in this export rules out the line item. Comparing only the first and last exports would miss it.',
  ],
  [
    '09:30',
    'paused',
    'Still paused',
    'A second snapshot confirms the pause persisted across two exports.',
  ],
  [
    '09:45',
    'active',
    'The change is reversed',
    'The last export matches the first. The snapshots in between explain the gap.',
  ],
] as const;

export default function ExportHistory() {
  const [index, setIndex] = useState(1);
  const [, state, heading, description] = snapshots[index];
  return (
    <>
      <div className="viz">
        <code className="xml">
          {'<lineItem id="417">'}
          <span>
            {'  <state>'}
            <b>{state}</b>
            {'</state>'}
          </span>
          {'</lineItem>'}
        </code>
        <div className="time" role="group" aria-label="Export time">
          {snapshots.map(([time], i) => (
            <button type="button" key={time} aria-pressed={i === index} onClick={() => setIndex(i)}>
              {time}
            </button>
          ))}
        </div>
      </div>
      <div className="readout" aria-live="polite" aria-atomic="true">
        <strong key={heading}>{heading}</strong>
        <p>{description}</p>
      </div>
    </>
  );
}
