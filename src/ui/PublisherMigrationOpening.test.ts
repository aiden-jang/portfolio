// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { PublisherMigrationOpening } from './PublisherMigrationOpening';

it('switches transaction outcomes with the keyboard without navigating the reader', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const navigate = vi.fn();
  const onKey = (event: KeyboardEvent) => {
    if (!event.defaultPrevented && ['ArrowLeft', 'ArrowRight'].includes(event.key)) navigate();
  };
  window.addEventListener('keydown', onKey);
  try {
    await act(() => root.render(createElement(PublisherMigrationOpening)));
    const commit = Array.from(host.querySelectorAll('button')).find(
      (b) => b.textContent === 'Commit',
    )!;
    const rollback = Array.from(host.querySelectorAll('button')).find(
      (b) => b.textContent === 'Roll back',
    )!;
    const outcome = host.querySelector('[role="status"]')!;
    expect(commit.getAttribute('aria-pressed')).toBe('true');
    expect(outcome.textContent).toContain('all three move together');
    commit.focus();
    const press = async (key: string) => {
      await act(() => {
        document.activeElement!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
        );
      });
    };
    await press('ArrowRight');
    expect(document.activeElement).toBe(rollback);
    expect(rollback.getAttribute('aria-pressed')).toBe('true');
    expect(outcome.textContent).toContain('all three stay with the source account');
    await press('ArrowLeft');
    expect(document.activeElement).toBe(commit);
    expect(commit.getAttribute('aria-pressed')).toBe('true');
    expect(navigate).not.toHaveBeenCalled();
  } finally {
    window.removeEventListener('keydown', onKey);
    await act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
