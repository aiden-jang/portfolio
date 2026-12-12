import { Fragment } from 'react';

const steps = { wherever: 'Pick', owewell: 'Split', worth: 'Save' };

function PencilCircle() {
  return (
    <svg
      className="meal-pencil-circle"
      viewBox="0 0 78 36"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path
        strokeWidth="1.85"
        d="M53 4C34 -1 2 4 1.5 19C1.2 33 32 36 53 32C73 29 83 17 71 9C63 3 42 0 29 3.5"
      />
      <path opacity=".7" d="M7 10C-8 27 19 38 51 33" />
    </svg>
  );
}

function StepArrow() {
  return (
    <svg className="meal-step-arrow" fill="none" stroke="currentColor" aria-hidden="true">
      <line x1="0" y1="6" x2="100%" y2="6" />
      <svg x="100%" overflow="visible">
        <path
          d="M-5 2l4.5 4-4.5 4"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </svg>
  );
}

export function DinnerProgress({ app }: { app: keyof typeof steps }) {
  return (
    <div className="meal-progress" role="group" aria-label="Dinner progress">
      {Object.entries(steps).map(([id, label], index) => (
        <Fragment key={id}>
          {index > 0 && <StepArrow />}
          <span aria-current={app === id ? 'step' : undefined}>
            {label}
            {app === id && <PencilCircle />}
          </span>
        </Fragment>
      ))}
    </div>
  );
}
