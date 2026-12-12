// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { transactionAt } from './migrationTransaction';
import { PublisherMigrationOpening } from './PublisherMigrationOpening';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let reduce = false;
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') && reduce,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.useFakeTimers();
  reduce = false;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(createElement(PublisherMigrationOpening)));
});

afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function action(label: string) {
  const button = Array.from(host.querySelectorAll('button')).find((b) => b.textContent === label);
  if (!button) throw new Error('Missing action ' + label);
  return button;
}
const status = () => host.querySelector('[role="status"]')?.textContent;
const click = (label: string) => act(() => action(label).click());
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

it('keeps keyboard choices within the simulator instead of changing the case study', async () => {
  reduce = true;
  const navigate = vi.fn();
  host.parentElement!.addEventListener('keydown', navigate);
  const press = (key: string) =>
    act(() => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    });
  try {
    action('Run migration').focus();
    await press('ArrowRight');
    expect(document.activeElement).toBe(action('Inventory'));
    expect(status()).toContain('Inventory failed');
    await press('ArrowDown');
    expect(document.activeElement).toBe(action('Campaigns'));
    await press('End');
    expect(document.activeElement).toBe(action('Run again'));
    expect(status()).toContain('destination account');
    await press('ArrowLeft');
    expect(document.activeElement).toBe(action('Permissions'));
    await press('Home');
    expect(document.activeElement).toBe(action('Inventory'));
    expect(navigate).not.toHaveBeenCalled();
  } finally {
    host.parentElement!.removeEventListener('keydown', navigate);
  }
});

it.each(['Inventory', 'Campaigns', 'Permissions'])(
  'rolls back every staged change if %s fails',
  async (step) => {
    await click(step);
    expect(status()).toContain('Staging inventory');
    await advance(3200);
    expect(status()).toContain(step + ' failed');
    expect(status()).toContain('All three remain with the source account');
    expect(host.textContent).toContain('Rolled back');
    await click('Run migration');
    await advance(2200);
    expect(host.textContent).toContain('Committed');
    expect(status()).toContain('All three moved to the destination account together');
  },
);

it('allows a new run to interrupt a rollback without stale progress', async () => {
  await click('Permissions');
  await advance(770);
  expect(status()).toContain('Staging campaigns');
  await advance(650);
  expect(status()).toContain('Staging permissions');
  await advance(650);
  expect(status()).toContain('Undoing');
  await click('Run migration');
  await advance(1350);
  expect(status()).toContain('Staging permissions');
  reduce = true;
  await advance(32);
  expect(host.textContent).toContain('Committed');
  await advance(3000);
  expect(host.textContent).toContain('Committed');
});

it('moves the same three layers to one account after either outcome', () => {
  expect(transactionAt(0, null).progress).toEqual([0, 0, 0]);
  const failure = transactionAt(1900, 2);
  expect(failure.progress.slice(0, 2)).toEqual([1, 1]);
  expect(failure.progress[2]).toBeGreaterThan(0);
  expect(failure.progress[2]).toBeLessThan(1);
  const undo = transactionAt(2700, 2);
  undo.progress.forEach((progress, i) => {
    expect(progress).toBeGreaterThan(0);
    expect(progress).toBeLessThan(failure.progress[i]);
  });
  for (const step of [0, 1, 2]) {
    expect(transactionAt(Infinity, step).progress).toEqual([0, 0, 0]);
  }
  expect(transactionAt(Infinity, null).progress).toEqual([1, 1, 1]);
});
