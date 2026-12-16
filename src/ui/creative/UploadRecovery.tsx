import './engineering-example.css';
import { useState } from 'react';

const stages = [
  [
    'The upload redirects.',
    'The signed URL points to a different region. The client can request a new URL within the original time limit.',
    'Request fresh URL',
    'Waiting for retry',
  ],
  [
    'A fresh URL arrives.',
    'The client retries with the remaining time. The original deadline stays in effect.',
    'Retry upload',
    'Fresh URL issued',
  ],
  [
    'Preview ready.',
    'The publisher can review the GIF before saving. The existing ad keeps serving.',
    'Replay redirect',
    'Preview ready',
  ],
] as const;

export default function UploadRecovery() {
  const [step, advance] = useState(0);
  const [heading, description, action, status] = stages[step];
  const ready = step === 2;
  return (
    <>
      <div className="viz">
        <svg
          className="route"
          viewBox="0 0 550 250"
          role="img"
          aria-label={'Upload redirected. ' + status + '. Existing ad still live.'}
        >
          <g fill="none" strokeWidth="3" strokeLinecap="round">
            <path d="M60 122H145C225 122 192 55 273 55H465" stroke="#f1ae98" />
            <path d="M145 122C225 122 192 193 273 193H465" stroke="#564c64" />
            {step > 0 && (
              <path
                className="trace"
                key={step}
                d={'M145 122C225 122 192 193 273 193H' + (ready ? 465 : 316)}
                stroke="#c8b4fe"
              />
            )}
          </g>
          <g fill="#302939" stroke="#cabaf5" strokeWidth="2">
            <circle cx="60" cy="122" r="12" />
            <circle cx="145" cy="122" r="7" />
            <circle cx="465" cy="55" r="13" stroke="#f1ae98" />
            <circle cx="465" cy="193" r="13" fill={ready ? '#d7c7ff' : '#302939'} />
          </g>
          <path d="m460 50 10 10m0-10-10 10" stroke="#f1ae98" strokeWidth="2.5" />
          <g fontSize="22" fill="#f8f2ff">
            <text x="20" y="88">
              Upload
            </text>
            <text x="266" y="35" fill="#ffbeab">
              Region redirect
            </text>
            <text x="266" y="169" fill={step ? '#d7c7ff' : '#c3becd'}>
              {status}
            </text>
            <text x="20" y="237" fontSize="19" fill="#b9d9c0">
              ● Existing ad still live
            </text>
          </g>
        </svg>
      </div>
      <div className="readout">
        <div aria-live="polite" aria-atomic="true">
          <strong key={heading}>{heading}</strong>
          <p>{description}</p>
        </div>
        <div className="bar">
          <button
            type="button"
            className="solid"
            onClick={() => advance((step + 1) % stages.length)}
          >
            {action}
          </button>
        </div>
      </div>
    </>
  );
}
