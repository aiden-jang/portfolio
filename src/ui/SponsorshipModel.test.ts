// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SponsorshipModel } from './SponsorshipModel';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let slots: NodeListOf<HTMLButtonElement>;
let blackout: HTMLButtonElement;
let booking: HTMLButtonElement;
const selected = () => host.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!;
const status = () => host.querySelector('[role="status"]')?.textContent;
const issue = () => document.getElementById(selected().getAttribute('aria-controls')!)!.textContent;
const click = (button: HTMLButtonElement) => act(() => button.click());

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(createElement(SponsorshipModel)));
  slots = host.querySelectorAll('button[aria-pressed]');
  blackout = host.querySelector('button[role="switch"]')!;
  booking = host.querySelector('button[data-mode]')!;
});

afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it('blocks both issues on a day without overwriting their individual bookings', async () => {
  expect(selected()).toBe(slots[1]);
  expect(blackout.getAttribute('aria-checked')).toBe('false');
  expect(issue()).toContain('Sponsored by Vale Rail');
  expect(status()).toContain('both newsletters');
  await click(booking);
  expect(issue()).toContain('Field report');
  expect(booking.textContent).toBe('Schedule ad');
  await click(blackout);
  expect(blackout.getAttribute('aria-checked')).toBe('true');
  expect(booking.disabled).toBe(true);
  expect(slots[1].getAttribute('aria-label')).toContain('blackout, unscheduled');
  expect(slots[6].getAttribute('aria-label')).toContain('blackout, scheduled');
  await click(slots[6]);
  expect(status()).toContain('blocked');
  expect(issue()).toContain('Field report');
  await click(slots[2]);
  expect(blackout.getAttribute('aria-checked')).toBe('false');
  expect(status()).toContain('both newsletters');
  await click(slots[6]);
  await click(blackout);
  expect(booking.disabled).toBe(false);
  expect(status()).toContain('only in Evening');
  expect(issue()).toContain('Sponsored by Vale Rail');
  await click(slots[1]);
  expect(issue()).toContain('Field report');
  await click(booking);
  expect(status()).toContain('runs in both');
});

it('moves focus and preview together, leaving modified arrow shortcuts to the browser', async () => {
  const press = (key: string, metaKey = false) =>
    act(() => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, metaKey, bubbles: true, cancelable: true }),
      );
    });
  const navigate = vi.fn();
  window.addEventListener('keydown', navigate);
  try {
    selected().focus();
    await press('ArrowDown');
    expect(document.activeElement).toBe(slots[6]);
    expect(issue()).toContain('Evening');
    await press('Home');
    expect(selected()).toBe(slots[5]);
    expect(issue()).toContain('Monday');
    await press('ArrowUp');
    expect(selected()).toBe(slots[0]);
    await press('End');
    expect(selected()).toBe(slots[4]);
    expect(booking.getAttribute('aria-label')).toContain('Daybreak on Friday');
    await press('ArrowLeft');
    expect(selected()).toBe(slots[3]);
    expect(booking.disabled).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
    await press('ArrowRight', true);
    expect(document.activeElement).toBe(slots[3]);
    expect(navigate).toHaveBeenCalledOnce();
  } finally {
    window.removeEventListener('keydown', navigate);
  }
});
