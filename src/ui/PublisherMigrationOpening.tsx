import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { prefersReducedMotion } from '../hooks/reducedMotion';
import { ControlIcon } from './ControlIcon';
import { MigrationDiagram } from './MigrationDiagram';
import { migrationSteps, transactionAt } from './migrationTransaction';
import './publisher-migration-opening.css';

function chooseAction(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const controls = Array.from(event.currentTarget.querySelectorAll('button'));
  const index = controls.findIndex((button) => button === event.target);
  if (index < 0) return;
  let next: number;
  switch (event.key) {
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = controls.length - 1;
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      next = (index + controls.length - 1) % controls.length;
      break;
    case 'ArrowDown':
    case 'ArrowRight':
      next = (index + 1) % controls.length;
      break;
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  controls[next].focus();
  controls[next].click();
}

export function PublisherMigrationOpening() {
  const [transaction, setTransaction] = useState<ReturnType<typeof transactionAt> | null>(null);
  const frame = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );

  function run(failure: number | null) {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    const start = performance.now();
    function tick(now: number) {
      const elapsed = prefersReducedMotion() ? Infinity : Math.max(0, now - start);
      const next = transactionAt(elapsed, failure);
      setTransaction(next);
      frame.current = next.done ? null : requestAnimationFrame(tick);
    }
    tick(start);
  }

  return (
    <section
      className="migration-note"
      aria-label="Publisher migrations and example transaction"
      data-outcome={transaction?.outcome ?? 'ready'}
    >
      <div className="migration-summary">
        <div className="migration-metric">
          <span className="migration-count">13</span>
          <div>
            <strong>completed migrations</strong>
            <p>Including BuzzFeed and Dotdash&nbsp;Meredith.</p>
          </div>
        </div>
        <p className="migration-intro">
          I wrote scripts that moved inventory, campaigns and permissions between publisher accounts
          in one transaction.
        </p>
      </div>
      <figure className="migration-figure" onKeyDown={chooseAction}>
        <figcaption>
          Transaction simulator
          <span>{transaction?.title ?? 'Ready'}</span>
        </figcaption>
        <div className="migration-stage">
          <MigrationDiagram progress={transaction?.progress} />
          <div className="migration-accounts">
            <span>Source</span>
            <span>Destination</span>
          </div>
          <div className="migration-steps" role="group" aria-label="Simulate a failure">
            {migrationSteps.map(({ label, icon, color }, i) => (
              <button
                key={label}
                type="button"
                aria-label={'Simulate a failure at ' + label}
                data-active={i === transaction?.active}
                data-failed={i === transaction?.failed}
                style={{ '--step-color': color } as CSSProperties}
                onClick={() => run(i)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={icon} />
                </svg>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="migration-actions">
          <p role="status" aria-atomic="true">
            {transaction?.message ?? 'Run the migration or select a step to simulate a failure.'}
          </p>
          <button type="button" onClick={() => run(null)}>
            {transaction?.outcome === 'commit' ? 'Run again' : 'Run migration'}
            <ControlIcon name="arrow" />
          </button>
        </div>
      </figure>
    </section>
  );
}
