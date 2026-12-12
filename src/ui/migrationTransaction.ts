export const migrationSteps = [
  {
    label: 'Inventory',
    color: '#81e8c3',
    icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  },
  {
    label: 'Campaigns',
    color: '#95c7fa',
    icon: 'M3 9h6l11-5v16L9 15H3zM9 9v6l2 5H7l-2-5',
  },
  {
    label: 'Permissions',
    color: '#f1c38a',
    icon: 'M12 3l8 3v6c0 4-4 8-8 9-4-1-8-5-8-9V6zM9 12l2 2 4-5',
  },
] as const;

const stepMs = 660;
const failureHoldMs = 400;
const rollbackMs = 790;

function ease(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  return t * t * (3 - 2 * t);
}

export function transactionAt(elapsed: number, failure: number | null) {
  const stop = (failure === null ? migrationSteps.length : failure + 0.82) * stepMs;
  const rollingBack = failure !== null && elapsed >= stop;
  const undo = rollingBack ? ease((elapsed - stop - failureHoldMs) / rollbackMs) : 0;
  const done = failure === null ? elapsed >= stop : undo === 1;
  const progress = migrationSteps.map(
    (_, step) => ease(Math.min(elapsed, stop) / stepMs - step) * (1 - undo),
  );
  if (rollingBack) {
    const message = done ? 'All three remain with the source account.' : 'Undoing the transaction.';
    return {
      progress,
      done,
      failed: failure,
      active: null,
      outcome: 'rollback',
      title: done ? 'Rolled back' : 'Rolling back',
      message: migrationSteps[failure].label + ' failed. ' + message,
    };
  }
  if (done) {
    return {
      progress,
      done,
      failed: null,
      active: null,
      outcome: 'commit',
      title: 'Committed',
      message: 'All three moved to the destination account together.',
    };
  }
  const active = Math.floor(elapsed / stepMs);
  return {
    progress,
    done,
    failed: null,
    active,
    outcome: 'running',
    title: 'In progress',
    message: 'Staging ' + migrationSteps[active].label.toLowerCase() + ' for transfer.',
  };
}
