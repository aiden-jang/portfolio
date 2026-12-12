// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { PlaywrightSequence } from './PlaywrightSequence';

it('keeps a manual save independent of a failed locator and replays the scenario from the plan', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const button = (name: string) =>
    [...host.querySelectorAll('button')].find((b) => b.textContent === name)!;
  const click = (name: string) => act(() => button(name).click());
  const confirmation = () => host.querySelector('[role="status"]')!.textContent;
  const digest = () => host.querySelector('[role="switch"]')!.getAttribute('aria-checked');
  try {
    await act(() => root.render(createElement(PlaywrightSequence)));
    expect(confirmation()).toBe('');
    await click('Save changes');
    expect(confirmation()).toBe('Saved');
    expect(host.textContent).toContain('No match');
    await click('Weekly digest');
    expect(confirmation()).toBe('');
    expect(digest()).toBe('false');

    const advance = button('Repair test');
    advance.focus();
    await click('Repair test');
    expect(document.activeElement).toBe(button('Replay'));
    expect(confirmation()).toBe('Saved');
    expect(host.textContent).toContain('Test passed');
    await click('Replay');
    expect(digest()).toBe('false');
    expect(confirmation()).toBe('');
    expect(button('Plan').getAttribute('aria-pressed')).toBe('true');
    await click('Generate test');
    expect(button('Save')).toBeTruthy();
    expect(digest()).toBe('true');
    expect(confirmation()).toBe('Saved');
    await click('Rename Save');
    expect(button('Save changes')).toBeTruthy();
    expect(confirmation()).toBe('');
    expect(button('Repair test')).toBe(advance);
    expect(host.textContent).toContain('No match');
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
