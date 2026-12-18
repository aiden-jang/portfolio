import { useEffect, useState, type KeyboardEvent } from 'react';
import { useReducedMotion } from '../hooks/reducedMotion';
import { ControlIcon } from './ControlIcon';
import { PublisherStack } from './PublisherStack';
import './publisher-rewrite-opening.css';

const layers = [
  {
    title: 'React + TypeScript',
    work: 'The wizard sets shared inventory on the campaign and Targeted Sends per line item.',
    status: 'The wizard sends the selected inventory to the campaign API.',
  },
  {
    title: 'Django REST',
    work: 'I wired the API to copy campaign inventory onto line items that inherit it.',
    status: 'The API copies inventory to inheriting line items and keeps explicit overrides.',
  },
  {
    title: 'PostgreSQL',
    work: 'I added campaign inventory storage and wrote a backfill with a dry run and rollback.',
    status:
      'PostgreSQL stores campaign inventory. The export still reads the existing line-item records.',
  },
];

function chooseWithArrows(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
  const selected = buttons.findIndex((button) => button === event.target);
  if (selected < 0) return;
  let next: number;
  switch (event.key) {
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = buttons.length - 1;
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      next = (selected + buttons.length - 1) % buttons.length;
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      next = (selected + 1) % buttons.length;
      break;
    default:
      return;
  }
  event.preventDefault();
  buttons[next]?.focus();
  buttons[next]?.click();
}

export function PublisherRewriteOpening() {
  const [legacy, setLegacy] = useState(false);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const reduced = useReducedMotion();
  const finished = step === layers.length - 1;
  const playing = running && !reduced && !finished;
  const layer = layers[step];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setStep(step + 1), 2600);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  function select(index: number) {
    setRunning(false);
    setStep(index);
  }
  function compare(old: boolean) {
    setLegacy(old);
    select(-1);
  }
  function trace() {
    if (legacy) return compare(false);
    if (playing) return setRunning(false);
    setRunning(!reduced);
    setStep(finished ? 0 : step + 1);
  }

  return (
    <section
      className="rewrite-flow"
      aria-label="Sponsorship inventory before and after the migration"
      data-legacy={legacy}
    >
      <h2>{legacy ? 'Inventory on the line item' : 'From campaign editor to ad export'}</h2>
      <p className="rewrite-intro">
        I moved shared inventory to the campaign. Line items inherited it or kept their existing
        inventory overrides. Targeted Sends was configured per line item, and the ad export kept
        reading line-item records.
      </p>
      <div
        className="rewrite-switch"
        role="group"
        aria-label="Compare inventory storage"
        onKeyDown={chooseWithArrows}
      >
        <button type="button" aria-pressed={legacy} onClick={() => compare(true)}>
          Before migration
        </button>
        <button type="button" aria-pressed={!legacy} onClick={() => compare(false)}>
          After migration
        </button>
      </div>
      <div className="rewrite-diagram">
        <PublisherStack step={step} />
        {legacy ? (
          <div className="rewrite-past">
            <strong>Placeholder line item</strong>
            <span>
              The wizard created a placeholder line item to store inventory before the user saved
              the first real one.
            </span>
          </div>
        ) : (
          <div
            className="rewrite-steps"
            role="group"
            aria-label="Request layers"
            onKeyDown={chooseWithArrows}
          >
            {layers.map(({ title, work }, index) => (
              <button
                key={title}
                type="button"
                aria-current={step === index ? 'step' : undefined}
                onClick={() => select(index)}
              >
                <strong>{title}</strong>
                <span>{work}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="rewrite-controls">
        <button className="rewrite-trace" type="button" onClick={trace}>
          <ControlIcon name={playing ? 'pause' : 'play'} />
          {legacy
            ? 'View new flow'
            : playing
              ? 'Pause trace'
              : finished
                ? 'Replay request'
                : layer
                  ? 'Continue trace'
                  : 'Trace request'}
        </button>
        <div role="status" aria-atomic="true">
          {layer ? (
            <>
              <span className="rewrite-position">0{step + 1} / 03</span>
              {layer.status}
            </>
          ) : (
            <span>
              The platform serves <strong>45,000+</strong> active publisher newsletters.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
