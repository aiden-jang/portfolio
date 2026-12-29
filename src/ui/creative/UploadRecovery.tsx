import { useState } from 'react';
import { ControlIcon } from '../ControlIcon';
import { fan } from '../engineeringPaths';
import { Beacon, Field, Threads } from '../SignalPaths';
const stages = [
  ['Waiting for retry', 'Request fresh URL', 'The upload redirects to another region.'],
  ['Fresh URL issued', 'Retry upload', 'Retry within the remaining time.'],
  ['Preview ready', 'Replay redirect', 'The GIF is ready for review.'],
] as const;

const main = fan(22, (t) => 'M60 184 Q153 ' + (184 + t * 72) + ' 215 184');
const failed = fan(
  26,
  (t) =>
    'M215 184 C' +
    (348 + t * 89) +
    ' ' +
    (184 + t * 142) +
    ' ' +
    (323 + t * 135) +
    ' ' +
    (70 - t * 98) +
    ' 480 70',
);
const recovery = fan(
  34,
  (t) =>
    'M215 184 C' +
    (373 + t * 119) +
    ' ' +
    (184 - t * 164) +
    ' ' +
    (287 + t * 138) +
    ' ' +
    (294 + t * 143) +
    ' 480 294',
);

export default function UploadRecovery() {
  const [step, setStep] = useState(0);
  const [status, action, explanation] = stages[step];
  return (
    <>
      <div className="upload-caption">
        <span>LiveSlides</span>
        <span>Existing ad still live</span>
      </div>
      <div
        className="upload-path"
        data-step={step}
        role="img"
        aria-label={'Upload redirected. ' + status + '. Existing ad still live.'}
      >
        <Field name="redirect" height={375}>
          <Threads name="redirect" paths={main} tone="ice" />
          <g className="upload-stop">
            <Threads name="redirect" paths={failed} trail={!step} />
            <Beacon name="redirect" x={480} y={70} size={74} />
          </g>
          <g className="upload-retry" key={step}>
            <Threads name="redirect" paths={recovery} tone="ice" trail={step > 0} />
            <Beacon name="redirect" x={480} y={294} tone="ice" size={step === 2 ? 110 : 65} />
          </g>
          <Beacon name="redirect" x={60} y={184} tone="ice" size={94} />
          <circle cx={215} cy={184} r={4} fill="#e9efff" />
        </Field>
        <span>Upload</span>
        <span>Region redirect</span>
        <span>{status}</span>
      </div>
      <div className="upload-actions">
        <button type="button" onClick={() => setStep((step + 1) % stages.length)}>
          {action}
          <ControlIcon name="arrow" />
        </button>
        <span role="status">{explanation}</span>
      </div>
    </>
  );
}
