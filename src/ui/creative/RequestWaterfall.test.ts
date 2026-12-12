// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RequestWaterfall } from './RequestWaterfall';
import { requestTiles } from '../sections/requestPrint';
import { waterfallRows } from './waterfall';

const host = document.createElement('div');
let root: ReturnType<typeof createRoot>;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers();
  root = createRoot(host);
  act(() => root.render(createElement(RequestWaterfall)));
});
afterEach(() => {
  act(() => root.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('keeps one bounded waterfall row for each of the 120 request tiles', () => {
  expect(waterfallRows).toHaveLength(120);
  expect(waterfallRows).toHaveLength(requestTiles.length);
  expect(
    waterfallRows.every(
      ({ x, y, width }) => x >= 0 && width > 0 && x + width <= 960 && y >= 0 && y < 240,
    ),
  ).toBe(true);
  expect(waterfallRows.at(-1)!.x + waterfallRows.at(-1)!.width).toBe(960);
});

it('shows the single response at two seconds and retains both totals when scrubbed', () => {
  const input = host.querySelector('input')!;
  function seek(seconds: number) {
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
        input,
        String(seconds),
      );
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  seek(1.5);
  expect(host.textContent).not.toContain('All line items loaded');
  expect(input.getAttribute('aria-valuetext')).toContain('Both loading');
  seek(2);
  expect(host.textContent).toContain('All line items loaded');
  expect(input.getAttribute('aria-valuetext')).toContain('Batched response ready');
  expect(host.querySelector('dl')?.textContent).toContain('120 requests · ~60s');
  expect(host.querySelector('dl')?.textContent).toContain('1 request · 2s');
});

it('can pause and resume a replay without leaving a timer running', () => {
  const button = host.querySelector('button')!;
  const input = host.querySelector('input')!;
  act(() => button.click());
  expect(input.valueAsNumber).toBe(0);
  act(() => {
    vi.advanceTimersByTime(900);
  });
  act(() => button.click());
  const paused = input.valueAsNumber;
  expect(paused).toBeGreaterThan(0);
  act(() => {
    vi.advanceTimersByTime(500);
  });
  expect(input.valueAsNumber).toBe(paused);
  act(() => button.click());
  act(() => {
    vi.advanceTimersByTime(7500);
  });
  expect(input.valueAsNumber).toBe(60);
  expect(button.textContent).toBe('Replay');
  expect(vi.getTimerCount()).toBe(0);
});

it('preserves the result without presenting controls in the static case', () => {
  const html = renderToStaticMarkup(createElement(RequestWaterfall, { interactive: false }));
  expect(html).toContain('120 requests');
  expect(html).toContain('1 request');
  expect(html).not.toMatch(/<button|<input/);
});
