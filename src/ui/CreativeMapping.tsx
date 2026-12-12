import { useId, useState, type KeyboardEvent } from 'react';
import './creative-mapping.css';

const placements = ['Top banner', 'Inline'] as const;
type Placement = (typeof placements)[number];
const pipeline = [
  ['Angular', ' editor'],
  ['REST', ' API'],
  ['MySQL', ''],
  ['XML', ' delivery'],
];

function PlacementIcon({ inline }: { inline: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect x="3" y="2" width="18" height="20" rx="2" />
      <rect
        x="6"
        y={inline ? 9 : 5}
        width="12"
        height="6"
        rx=".7"
        fill="currentColor"
        stroke="none"
      />
      <path d={inline ? 'M7 6H17M7 18H14' : 'M7 14.5H17M7 18H14'} />
    </svg>
  );
}

function Newsletter({ id, inline }: { id: string; inline: boolean }) {
  return (
    <div
      id={id}
      className="mapping-newsletter"
      role="img"
      aria-label={
        inline
          ? 'A sunset creative appears inline beneath the newsletter’s coastal trail story.'
          : 'A sunset creative appears in the newsletter’s top banner.'
      }
      data-inline={inline}
    >
      <div className="mapping-masthead">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path
            d="M16 3v25M16 5L4 17h24ZM16 11 2 25h28Z"
            fill="#286152"
            stroke="#286152"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M8 18L16 10 24 18" stroke="#fbf6e9" fill="none" strokeWidth="1.5" />
        </svg>
        Fieldnotes
        <small>The weekend edition</small>
      </div>
      <div className="mapping-content">
        <div className="mapping-position">
          <div className="mapping-creative">
            <strong>
              Chase the
              <br />
              sunset.
            </strong>
            <span>Ad</span>
          </div>
        </div>
        <div className="mapping-story">
          <b>The coastal trail</b>
          <span>Follow the ridge through the pines to the sea.</span>
        </div>
      </div>
    </div>
  );
}

export function CreativeMapping() {
  const previewId = useId();
  const [choice, setChoice] = useState<Placement>();
  const placement = choice ?? placements[0];

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = {
      ArrowRight: 1 - index,
      ArrowLeft: 1 - index,
      ArrowDown: 1 - index,
      ArrowUp: 1 - index,
      Home: 0,
      End: 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    setChoice(placements[next]);
    event.currentTarget.parentElement
      ?.querySelectorAll('button')
      [next]?.focus({ preventScroll: true });
  }

  return (
    <figure className="career-example mapping-example">
      <figcaption>
        <span>Example placement rule</span>
        <h4>
          Where should <br />
          the ad run?
        </h4>
        <div className="mapping-placements" role="group" aria-label="Ad placement">
          {placements.map((label, index) => (
            <button
              type="button"
              key={label}
              aria-controls={previewId}
              aria-pressed={label === placement}
              onClick={() => setChoice(label)}
              onKeyDown={(event) => move(event, index)}
            >
              <PlacementIcon inline={label === 'Inline'} />
              {label}
            </button>
          ))}
        </div>
      </figcaption>
      <Newsletter id={previewId} inline={placement === 'Inline'} />
      <ol
        key={choice}
        className="mapping-flow"
        role="list"
        aria-label="Placement rule delivery"
        data-running={!!choice}
      >
        {pipeline.map(([label, detail], index) => (
          <li key={label} style={{ animationDelay: index * 170 + 'ms' }}>
            <span>
              {label}
              {detail && <span>{detail}</span>}
            </span>
            {index < pipeline.length - 1 && <i aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </figure>
  );
}
