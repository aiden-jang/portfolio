// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CareerEvidence } from './CareerEvidence';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let york: HTMLButtonElement;
let jersey: HTMLButtonElement;

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(() =>
    root.render(createElement(CareerEvidence, { id: 'google-ad-manager-native-integration' })),
  );
  [jersey, york] = host.querySelectorAll<HTMLButtonElement>(
    '[aria-label="Reader location"] button',
  );
});

afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it('applies the targeting rule directly from the two accessible map pins', async () => {
  const result = host.querySelector('[role="status"]')!;
  const paper = host.querySelector('[aria-label="Illustrative newsletter"]')!;
  const pin = host.querySelector<HTMLButtonElement>('[aria-label="Place reader in New Jersey"]')!;
  expect(host.querySelectorAll('button')).toHaveLength(2);
  expect(pin).toBe(jersey);
  expect(pin.tabIndex).toBe(0);
  expect(york.getAttribute('aria-controls')).toBe(paper.id);
  expect(york.getAttribute('aria-pressed')).toBe('true');
  expect(result.textContent).toBe('Ad eligible');
  expect(paper.textContent).toContain('Sponsored by River Line');

  await act(() => pin.click());
  expect(jersey.getAttribute('aria-pressed')).toBe('true');
  expect(york.getAttribute('aria-pressed')).toBe('false');
  expect(pin.getAttribute('aria-controls')).toBe(paper.id);
  expect(result.textContent).toBe('Ad excluded');
  expect(host.textContent).toContain('New York only');
  expect(paper.textContent).not.toContain('Sponsored');
  expect(paper.textContent).toContain('Along the Hudson');

  await act(() => york.click());
  expect(pin.getAttribute('aria-pressed')).toBe('false');
  expect(result.textContent).toBe('Ad eligible');
  expect(paper.textContent).toContain('See the city by water');
});

it('keeps focus on the selected location and leaves browser shortcuts available', async () => {
  const navigate = vi.fn();
  window.addEventListener('keydown', navigate);
  const press = (key: string, altKey = false) =>
    act(() => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, altKey, bubbles: true, cancelable: true }),
      );
    });
  try {
    york.focus();
    await press('ArrowRight');
    expect(document.activeElement).toBe(jersey);
    expect(host.querySelector('[role="status"]')?.textContent).toBe('Ad excluded');
    await press('ArrowDown');
    expect(document.activeElement).toBe(york);
    await press('Home');
    expect(document.activeElement).toBe(jersey);
    await press('End');
    expect(document.activeElement).toBe(york);
    expect(navigate).not.toHaveBeenCalled();
    await press('ArrowLeft', true);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(york.getAttribute('aria-pressed')).toBe('true');
  } finally {
    window.removeEventListener('keydown', navigate);
  }
});
