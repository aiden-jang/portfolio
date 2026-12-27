// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ProjectCovers } from '../../work/covers/ProjectCovers';

let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});

function render(hash = '') {
  history.replaceState(null, '', '/work/' + hash);
  act(() => root.render(createElement(ProjectCovers)));
}
const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
function click(selector: string) {
  act(() => find(selector).click());
}
function key(selector: string, name: string) {
  act(() => {
    find(selector).dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
  });
}

it.each([
  ['bloomnote', 'studio'],
  ['iguess', 'studio'],
  ['mrrp', 'studio'],
  ['wherever', 'dinner'],
  ['owewell', 'dinner'],
  ['worth', 'dinner'],
  ['platform', null],
] as const)('links %s to its own case, demo and external app', (id, path) => {
  render();
  const selector = 'button[data-work-row="' + id + '"]';
  click(selector);
  expect(location.hash).toBe('#projects/' + id);
  expect(find(selector).getAttribute('aria-pressed')).toBe('true');
  expect(find('.cover-stage').dataset.id).toBe(id);
  expect(find('.cover-read').getAttribute('href')).toBe(
    '/cases/' + (id === 'platform' ? 'shared-sign-in' : id) + '/',
  );
  const external = find('.index-project-' + id + ' .cover-external');
  expect(external.getAttribute('href')).toMatch(/^https:\/\//);
  expect(external.getAttribute('rel')).toContain('noopener');
  if (path)
    expect(find('.cover-demo').getAttribute('href')).toBe('/work/' + path + '/#project-' + id);
  else expect(find('.cover-demo')).toBeNull();
  const label = find('.cover-play').textContent;
  click('.cover-play');
  expect(find('.cover-play').textContent).not.toBe(label);
  if (id === 'wherever') expect(find('.meal[aria-pressed=true]').textContent).toBe('Pizza');
  click('.cover-play');
  if (id === 'wherever') expect(find('.meal[aria-pressed=true]').textContent).toBe('Tacos');
  else expect(find('.cover-play').textContent).toBe(label);
});

it('selects the right preview before a deep-linked origin is focused', () => {
  render('#row-cover-mrrp');
  expect(find('.cover-read').dataset.workRow).toBe('cover-mrrp');
  act(() => {
    history.replaceState(null, '', '/work/#row-demo-worth');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(find('.cover-demo').dataset.workRow).toBe('demo-worth');
});

it('wraps keyboard selection, reveals a specific note and dismisses it with Escape', () => {
  render('#row-platform');
  key('[data-work-row="platform"]', 'ArrowDown');
  const flower = find('[data-work-row="bloomnote"]');
  expect(document.activeElement).toBe(flower);
  click('.anemone');
  expect(find('.letter[aria-hidden=false]').textContent).toContain('You notice the little things.');
  key('.anemone', 'Escape');
  expect(find('.letter').getAttribute('aria-hidden')).toBe('true');
  key('[data-work-row="bloomnote"]', 'ArrowUp');
  expect(document.activeElement).toBe(find('[data-work-row="platform"]'));
});
