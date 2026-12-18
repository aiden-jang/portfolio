// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RequestComparison } from './RequestComparison';
import { requestTiles } from '../sections/requestPrint';
import { requestGrid } from './requestGrid';

const host = document.createElement('div');
let root: ReturnType<typeof createRoot>;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

  root = createRoot(host);
  act(() => root.render(createElement(RequestComparison)));
});
afterEach(() => {
  act(() => root.unmount());

  vi.unstubAllGlobals();
});

it('maps every tile into the grid without overlap', () => {
  expect(requestGrid).toHaveLength(requestTiles.length);
  expect(new Set(requestGrid.map(({ x, y }) => x + ',' + y)).size).toBe(120);
  for (const { x, y, width, height } of requestGrid) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(x + width).toBeLessThanOrEqual(960);
    expect(y + height).toBeLessThanOrEqual(240);
  }
});

it('changes the request count and label together', () => {
  const button = host.querySelector('button')!;
  expect(host.textContent).toContain('120 individual requests');
  act(() => button.click());
  expect(host.textContent).toContain('1 batched request');
  expect(button.textContent).toContain('Separate the requests');
});

it('can return to the individual requests with focus intact', () => {
  document.body.append(host);
  try {
    const button = host.querySelector('button')!;
    button.focus();
    act(() => button.click());
    act(() => button.click());
    expect(document.activeElement).toBe(button);
    expect(host.querySelector('section')!.dataset.batched).toBe('false');
    expect(button.textContent).toContain('Batch the requests');
  } finally {
    host.remove();
  }
});

it('preserves the result without presenting controls in the static case', () => {
  const html = renderToStaticMarkup(createElement(RequestComparison, { interactive: false }));

  const article = new DOMParser().parseFromString(html, 'text/html');
  expect(article.body.textContent).toContain('120 individual requests');
  expect(html).toContain('1 batched request');
  expect(html).not.toMatch(/<button|<input/);
});

it('shows the pattern without claiming a duration for an illustrative example', () => {
  expect(host.textContent).not.toMatch(/\d+\s*(?:s\b|seconds)/);
  expect(host.querySelectorAll('[data-request]')).toHaveLength(120);
});
