import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { prefersReducedMotion } from '../hooks/reducedMotion';
import { ControlIcon } from './ControlIcon';
import { MigrationDiagram } from './MigrationDiagram';
import { transactionAt } from './migrationTransaction';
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
      <figure className="migration-figure" onKeyDown={chooseAction}>
        <figcaption>
          Transfer
          <span>{transaction?.title ?? 'Ready'}</span>
        </figcaption>
        <div className="migration-stage">
          <MigrationDiagram
            progress={transaction?.progress}
            active={transaction?.active}
            failed={transaction?.failed}
            onFail={run}
          />
        </div>
        <div className="migration-actions">
          <p role="status" aria-atomic="true">
            {transaction?.message ?? 'Select a step to test a rollback.'}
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
