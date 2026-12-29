import { useState } from 'react';
import { fan } from '../engineeringPaths';
import { Beacon, Field, Threads } from '../SignalPaths';

const snapshots = [
  ['09:00', 'active', 'The ad is eligible to run.'],
  ['09:15', 'paused', 'The line item is paused. The ad stops running.'],
  ['09:30', 'paused', 'The next export still shows the pause.'],
  ['09:45', 'active', 'The ad is eligible again after 30 minutes.'],
] as const;

const signal = fan(
  29,
  (t) =>
    'M0 76 Q45 ' +
    (76 + t * 96) +
    ' 87.5 76 C' +
    (201 + t * 152) +
    ' 76 ' +
    (151 + t * 160) +
    ' 244 262.5 244 C316 ' +
    (244 + t * 143) +
    ' 380 ' +
    (244 - t * 166) +
    ' 437.5 244 C' +
    (541 - t * 139) +
    ' 244 ' +
    (504 - t * 132) +
    ' 76 612.5 76 Q660 ' +
    (76 + t * 98) +
    ' 700 76',
);
export default function ExportHistory() {
  const [index, setIndex] = useState(1);
  const [, state, description] = snapshots[index];
  return (
    <div className="export-snapshots" data-state={state}>
      <div className="export-line">
        <span>Line item 417</span>
        <code>
          {'<state>'}
          <b>{state}</b>
          {'</state>'}
        </code>
      </div>
      <div className="export-graph">
        <Field name="export" height={311}>
          <Threads name="export" paths={signal} tone="ice" />
          {snapshots.map(([time, mode], i) => {
            const x = 87.5 + i * 175;
            const y = mode === 'active' ? 76 : 244;
            return (
              <g key={time} data-selected={i === index}>
                <path
                  d={'M' + x + ' ' + (y + 13) + 'V307'}
                  stroke="#a6bbeb"
                  strokeDasharray="3 6"
                  opacity=".56"
                />
                <Beacon
                  name="export"
                  x={x}
                  y={y}
                  tone={mode === 'paused' ? 'ember' : 'ice'}
                  size={i === index ? 108 : 40}
                />
              </g>
            );
          })}
        </Field>
      </div>
      <div className="case-options" role="group" aria-label="Export time">
        {snapshots.map(([time], i) => (
          <button type="button" key={time} aria-pressed={index === i} onClick={() => setIndex(i)}>
            {time}
          </button>
        ))}
      </div>
      <div className="case-reading" role="status">
        <span>{description}</span>
      </div>
    </div>
  );
}
