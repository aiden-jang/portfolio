import { useState, type KeyboardEvent } from 'react';
import './publisher-migration-opening.css';

const outcomes = {
  commit: {
    label: 'Commit',
    status: 'Committed',
    account: 'Destination account',
    description: 'When all steps succeed, all three move together.',
  },
  rollback: {
    label: 'Roll back',
    status: 'Rolled back',
    account: 'Source account',
    description: 'If a step fails, all three stay with the source account.',
  },
} as const;

const choices = ['commit', 'rollback'] as const;
type Outcome = (typeof choices)[number];

export function PublisherMigrationOpening() {
  const [outcome, setOutcome] = useState<Outcome>('commit');
  const selected = outcomes[outcome];

  function handleChoiceKey(event: KeyboardEvent<HTMLButtonElement>, choice: Outcome) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    let next: Outcome;
    switch (event.key) {
      case 'Home':
        next = 'commit';
        break;
      case 'End':
        next = 'rollback';
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        next = choice === 'commit' ? 'rollback' : 'commit';
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    setOutcome(next);
    event.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>(`[data-state="${next}"]`)
      ?.focus({ preventScroll: true });
  }

  return (
    <section
      className="migration-note"
      aria-label="Publisher migrations and example transaction"
      data-outcome={outcome}
    >
      <div className="migration-metric">
        <span className="migration-count">13</span>
        <div>
          <strong>completed migrations</strong>
          <p>Including BuzzFeed and Dotdash Meredith.</p>
        </div>
      </div>
      <p className="migration-intro">
        I wrote transactional scripts to move inventory, campaigns and permissions between publisher
        accounts.
      </p>
      <figure className="migration-figure">
        <figcaption className="migration-figure-head">
          <span>Illustrative transaction</span>
          <span className="migration-choice" role="group" aria-label="Transaction outcome">
            {choices.map((choice) => (
              <button
                key={choice}
                type="button"
                data-state={choice}
                aria-pressed={choice === outcome}
                onClick={() => setOutcome(choice)}
                onKeyDown={(event) => handleChoiceKey(event, choice)}
              >
                {outcomes[choice].label}
              </button>
            ))}
          </span>
        </figcaption>
        <div className="migration-diagram">
          <ul className="migration-entities">
            <li>Inventory</li>
            <li>Campaigns</li>
            <li>Permissions</li>
          </ul>
          <svg
            viewBox="0 0 100 99"
            preserveAspectRatio="none"
            className="migration-join"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
          >
            <path
              d="M0 16.5h18q8 0 8 8V42q0 7.5 9 7.5h60 M0 49.5h36 M0 82.5h18q8 0 8-8V57q0-7.5 9-7.5"
              vectorEffect="non-scaling-stroke"
            />
            <path d="m92 46 4 3.5-4 3.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="migration-result">
            <small>{selected.status}</small>
            <strong>{selected.account}</strong>
          </div>
        </div>
        <p className="migration-outcome" role="status" aria-live="polite">
          {selected.description}
        </p>
      </figure>
    </section>
  );
}
