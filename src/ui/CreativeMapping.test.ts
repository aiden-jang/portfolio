// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CreativeMapping } from './CreativeMapping';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let banner: HTMLButtonElement;
let inline: HTMLButtonElement;

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(createElement(CreativeMapping)));
  [banner, inline] = host.querySelectorAll('button');
});

afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it('moves the same creative between newsletter placements while retaining the rule delivery path', async () => {
  const preview = host.querySelector('[role="img"]')!;
  const delivery = () => Array.from(host.querySelectorAll('li'), (item) => item.textContent);
  expect(banner.getAttribute('aria-controls')).toBe(preview.id);
  expect(inline.getAttribute('aria-controls')).toBe(preview.id);
  expect(banner.getAttribute('aria-pressed')).toBe('true');
  expect(preview.getAttribute('aria-label')).toContain('newsletter’s top banner');
  const pipeline = ['Angular editor', 'REST API', 'MySQL', 'XML delivery'];
  expect(delivery()).toEqual(pipeline);

  await act(() => inline.click());
  expect(banner.getAttribute('aria-pressed')).toBe('false');
  expect(inline.getAttribute('aria-pressed')).toBe('true');
  expect(preview.getAttribute('aria-label')).toContain('inline');
  expect(delivery()).toEqual(pipeline);

  await act(() => banner.click());
  expect(preview.getAttribute('aria-label')).toContain('newsletter’s top banner');
  expect(inline.getAttribute('aria-pressed')).toBe('false');
});

it('moves focus and placement together without firing case navigation or swallowing shortcuts', async () => {
  const navigate = vi.fn();
  window.addEventListener('keydown', navigate);
  const press = (key: string, options: KeyboardEventInit = {}) =>
    act(() => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }),
      );
    });
  try {
    banner.focus();
    await press('ArrowLeft');
    expect(document.activeElement).toBe(inline);
    expect(inline.getAttribute('aria-pressed')).toBe('true');
    await press('ArrowRight');
    expect(document.activeElement).toBe(banner);
    await press('End');
    expect(document.activeElement).toBe(inline);
    await press('Home');
    expect(document.activeElement).toBe(banner);
    expect(banner.getAttribute('aria-pressed')).toBe('true');
    expect(navigate).not.toHaveBeenCalled();
    await press('ArrowLeft', { altKey: true });
    await press('Escape');
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(banner);
  } finally {
    window.removeEventListener('keydown', navigate);
  }
});
