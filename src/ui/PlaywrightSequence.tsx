import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ControlIcon } from './ControlIcon';
import './playwright-sequence.css';

const stages = ['Plan', 'Generate', 'Repair'] as const;
type Step = (typeof stages)[number] | 'Repaired';

const steps = {
  Plan: {
    title: (
      <>
        What should <em>Save do?</em>
      </>
    ),
    action: 'Generate test',
    next: 'Generate',
  },
  Generate: {
    title: (
      <>
        Playwright finds <em>Save.</em>
      </>
    ),
    action: 'Rename Save',
    next: 'Repair',
  },
  Repair: {
    title: (
      <>
        A rename <em>broke the test.</em>
      </>
    ),
    action: 'Repair test',
    next: 'Repaired',
  },
  Repaired: {
    title: (
      <>
        The test <em>passes again.</em>
      </>
    ),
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
        <Fragment key={label}>
          {index > 0 && <ControlIcon name="arrow" />}
          <button
            type="button"
            aria-pressed={label === stage}
            onClick={() => onChoose(label)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {label}
          </button>
        </Fragment>
      ))}
      <span>Playwright demo</span>
    </div>
  );
}

function TestScript({ step, locator }: { step: Step; locator: string }) {
  const target = useRef<HTMLElement>(null);
  useEffect(() => {
    if (step === 'Repaired')
      target.current?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
  }, [step]);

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
        <strong ref={target}>{`name: '${locator}',`}</strong>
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
      <div className="playwright-cover">Field Notes</div>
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
  const { title, action, next } = steps[step];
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
        <h4 aria-live="polite">{title}</h4>
        <TestScript step={step} locator={locator} />
        <FieldNotes key={step} label={buttonName} passed={passed} planned={step === 'Plan'} />
        <div className="playwright-actions">
          <button type="button" onClick={() => setStep(next)}>
            {action}
            <ControlIcon name="arrow" />
          </button>
          <span>{step === 'Plan' ? 'Plan ready' : passed ? 'Test passed' : 'No match'}</span>
        </div>
      </div>
    </figure>
  );
}
