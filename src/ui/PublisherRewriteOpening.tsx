import { useEffect, useState, type KeyboardEvent } from 'react';
import { useReducedMotion } from '../hooks/reducedMotion';
import { ControlIcon } from './ControlIcon';
import { PublisherStack } from './PublisherStack';
import './publisher-rewrite-opening.css';

const layers = [
  {
    title: 'React + TypeScript',
    work: 'I built the components and hooks that send the form.',
    status: 'A publisher submits the signup form.',
  },
  {
    title: 'Django REST',
    work: 'I wrote the serializers that validate the data.',
    status: 'The API checks the form data.',
  },
  {
    title: 'PostgreSQL',
    work: 'I designed the models that store publisher data.',
    status: 'The database saves the validated data.',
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
      aria-label="Publisher onboarding before and after the rewrite"
      data-legacy={legacy}
    >
      <h4>{legacy ? 'The original backend' : 'From form to database'}</h4>
      <p className="rewrite-intro">
        Another engineer and I rebuilt publisher onboarding in six months.
        {!legacy && <span> My work spanned all three layers.</span>}
      </p>
      <div
        className="rewrite-switch"
        role="group"
        aria-label="Compare onboarding systems"
        onKeyDown={chooseWithArrows}
      >
        <button type="button" aria-pressed={legacy} onClick={() => compare(true)}>
          PHP monolith
        </button>
        <button type="button" aria-pressed={!legacy} onClick={() => compare(false)}>
          Replacement
        </button>
      </div>
      <div className="rewrite-diagram">
        <PublisherStack step={step} />
        {legacy ? (
          <div className="rewrite-past">
            <strong>PHP monolith</strong>
            <span>
              The original backend handled publisher onboarding while we built its replacement.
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
            ? 'View replacement'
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
              The platform serves <strong>30,000+</strong> active publisher newsletters.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
