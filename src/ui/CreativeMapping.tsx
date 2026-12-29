import { useId, useState, type KeyboardEvent } from 'react';
import { fan } from './engineeringPaths';
import { Beacon, Field, Threads } from './SignalPaths';
import './creative-mapping.css';

const placements = ['Top banner', 'Inline'] as const;
type Placement = (typeof placements)[number];
const pipeline = [
  ['Angular', ' editor'],
  ['REST', ' API'],
  ['MySQL', ''],
  ['XML', ' delivery'],
];

const wires = (y: number) =>
  fan(
    36,
    (t) =>
      'M65 204 C' +
      Math.round(224 + t * 183) +
      ' ' +
      Math.round(204 - 315 * t) +
      ' ' +
      Math.round(204 + 116 * t) +
      ' ' +
      Math.round(y + 199 * t) +
      ' 381 ' +
      y,
  );
const top = wires(100),
  middle = wires(257);
const copy = [205, 172, 197, 125];

function Newsletter({ id, inline }: { id: string; inline: boolean }) {
  return (
    <div
      id={id}
      className="mapping-newsletter"
      role="img"
      aria-label={
        inline
          ? 'A weekend rail ad appears inline beneath the newsletter’s first story.'
          : 'A weekend rail ad appears in the newsletter’s top banner.'
      }
      data-inline={inline}
    >
      <Field name="placement" height={408}>
        <g className="mapping-target">
          <rect
            x="381"
            y="10"
            width="282"
            height="388"
            rx="7"
            stroke="#7f9bc6"
            strokeOpacity=".65"
          />
          <path d="M402 40H478" stroke="#c3d3f2" strokeWidth="8" />
          <path d="M604 40H642" stroke="#7892bb" strokeWidth="4" />
          <g className="mapping-article">
            <path d="M405 177h144" stroke="#9bb3d6" strokeWidth="8" />
            {copy.map((w, i) => (
              <path
                key={i}
                d={'M405 ' + (201 + i * 18) + 'h' + w}
                stroke="#6983ac"
                strokeWidth="4"
              />
            ))}
          </g>
          <path
            d="M405 318h135 M405 337h227 M405 356h185 M405 375h78"
            stroke="#6781a8"
            strokeOpacity=".6"
            strokeWidth="4"
          />
        </g>
        <g className="mapping-top">
          <Threads name="placement" paths={top} />
        </g>
        <g className="mapping-mid">
          <Threads name="placement" paths={middle} />
        </g>
        <g className="mapping-slot">
          <rect
            x="380"
            y="61"
            width="284"
            height="78"
            rx="2"
            fill="#ff6839"
            fillOpacity=".14"
            stroke="#ff8d63"
            strokeWidth="2"
          />
          <path d="M414 100H479" stroke="#ffb389" strokeWidth="4" />
          <text
            x="640"
            y="107"
            textAnchor="end"
            fontSize="22"
            fill="#ffccab"
            fontFamily="monospace"
          >
            AD
          </text>
          <Beacon name="placement" x={381} y={100} size={81} />
        </g>
        <Beacon name="placement" x={65} y={204} tone="ice" size={99} />
      </Field>
      <span className="mapping-label">Creative</span>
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
      <Newsletter id={previewId} inline={placement === 'Inline'} />
      <figcaption>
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
              {label}
            </button>
          ))}
        </div>
      </figcaption>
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
