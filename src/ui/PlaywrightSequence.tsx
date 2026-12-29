import { useState, type KeyboardEvent } from 'react';
import { Field, Beacon, Threads } from './SignalPaths';
import { fan } from './engineeringPaths';
import { ControlIcon } from './ControlIcon';
import './playwright-sequence.css';

const stages = ['Plan', 'Generate', 'Repair'] as const;
type Step = (typeof stages)[number] | 'Repaired';

const steps = {
  Plan: {
    action: 'Generate test',
    next: 'Generate',
  },
  Generate: {
    action: 'Rename Save',
    next: 'Repair',
  },
  Repair: {
    action: 'Repair test',
    next: 'Repaired',
  },
  Repaired: {
    action: 'Replay',
    next: 'Plan',
  },
} as const;

function StagePicker({ step, onChoose }: { step: Step; onChoose: (step: Step) => void }) {
  const stage = step === 'Repaired' ? 'Repair' : step;
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = {
      ArrowLeft: (index + stages.length - 1) % stages.length,
      ArrowRight: (index + 1) % stages.length,
      Home: 0,
      End: stages.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    onChoose(stages[next]);
    event.currentTarget.parentElement
      ?.querySelectorAll('button')
      [next]?.focus({ preventScroll: true });
  }
  return (
    <div role="group" aria-label="Choose a test stage" className="playwright-stages">
      {stages.map((label, index) => (
        <button
          key={label}
          type="button"
          aria-pressed={label === stage}
          onClick={() => onChoose(label)}
          onKeyDown={(event) => navigate(event, index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function TestScript({ step, locator }: { step: Step; locator: string }) {
  if (step === 'Plan')
    return (
      <ol className="playwright-plan" role="list">
        <li>Turn on the weekly digest.</li>
        <li>
          Click <em>Save</em>.
        </li>
        <li>
          Check that <em>Saved</em> appears.
        </li>
      </ol>
    );
  return (
    <code className="playwright-code">
      <span>
        <b>await</b> page.getByRole(<i>'button'</i>, {'{'}
      </span>
      <span className="playwright-target">
        <strong>{`name: '${locator}',`}</strong>
        {step !== 'Generate' && (
          <span className="playwright-wire" aria-hidden="true">
            <ControlIcon name={step === 'Repair' ? 'close' : 'check'} />
          </span>
        )}
      </span>
      <span>
        exact: <b>true</b>
      </span>
      <span>{'}).click()'}</span>
      <span>
        <b>await</b> expect(saved).toBeVisible()
      </span>
    </code>
  );
}

const connected = fan(
  28,
  (t) => 'M48 66 C193 ' + (66 + t * 148) + ' 408 ' + (66 - t * 225) + ' 652 66',
);
const source = fan(
  23,
  (t) => 'M48 66 C139 ' + (66 + t * 155) + ' 231 ' + (66 - t * 114) + ' 317 49',
);
const destination = fan(
  23,
  (t) => 'M383 83 C467 ' + (83 + t * 145) + ' 536 ' + (66 - t * 178) + ' 652 66',
);

function LocatorMatch({ step }: { step: Step }) {
  const split = step === 'Repair';
  return (
    <div className="locator-match" aria-hidden="true">
      <Field name="locator" height={132}>
        {split ? (
          <g key="split">
            <Threads name="locator" paths={source} tone="ice" />
            <Beacon name="locator" x={317} y={49} tone="ice" size={68} />
            <Threads name="locator" paths={destination} />
            <Beacon name="locator" x={383} y={83} size={68} />
          </g>
        ) : (
          <g key="linked">
            <Threads name="locator" paths={connected} tone="ice" trail={step !== 'Plan'} />
          </g>
        )}
        <Beacon name="locator" x={48} y={66} tone="ice" size={80} />
        <Beacon name="locator" x={652} y={66} tone={split ? 'ember' : 'ice'} size={83} />
      </Field>
    </div>
  );
}

function FieldNotes({
  label,
  passed,
  planned,
}: {
  label: string;
  passed: boolean;
  planned: boolean;
}) {
  const [weekly, setWeekly] = useState(!planned);
  const [saved, setSaved] = useState(passed);
  return (
    <div className="playwright-paper" role="group" aria-label="Example publisher settings">
      <button
        type="button"
        role="switch"
        aria-checked={weekly}
        onClick={() => {
          setWeekly(!weekly);
          setSaved(false);
        }}
      >
        Weekly digest
        <span aria-hidden="true" />
      </button>
      <button type="button" className="playwright-save" onClick={() => setSaved(true)}>
        {label}
      </button>
      <span role="status">
        {saved && (
          <>
            <ControlIcon name="check" />
            Saved
          </>
        )}
      </span>
    </div>
  );
}

export function PlaywrightSequence() {
  const [step, setStep] = useState<Step>('Repair');
  const { action, next } = steps[step];
  const renamed = step === 'Repair' || step === 'Repaired';
  const buttonName = renamed ? 'Save changes' : 'Save';
  const locator = step === 'Repaired' ? 'Save changes' : 'Save';
  const passed = step !== 'Plan' && locator === buttonName;
  return (
    <figure
      className="career-example playwright-sequence"
      data-step={step}
      aria-label="Playwright demo"
    >
      <StagePicker step={step} onChoose={setStep} />
      <div className="playwright-run">
        <TestScript step={step} locator={locator} />
        <LocatorMatch step={step} />
        <FieldNotes key={step} label={buttonName} passed={passed} planned={step === 'Plan'} />
        <div className="playwright-actions">
          <button type="button" onClick={() => setStep(next)}>
            {action}
            <ControlIcon name="arrow" />
          </button>
          <span aria-live="polite">
            {step === 'Plan' ? 'Plan ready' : passed ? 'Test passed' : 'No match'}
          </span>
        </div>
      </div>
    </figure>
  );
}
