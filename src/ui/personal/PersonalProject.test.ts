// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PersonalProject } from './PersonalProject';
import { personalHref, personalIds, playableHref, type PersonalId } from '../personalRoutes';

const host = document.createElement('div');
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});

function render(id: PersonalId) {
  act(() => root.render(createElement(PersonalProject, { id })));
}

function choose(label: string, selector = '#demo [data-answer]') {
  const button = [...host.querySelectorAll<HTMLButtonElement>(selector)].find(
    (node) => node.textContent === label,
  )!;
  act(() => button.click());
  expect(button.getAttribute('aria-pressed')).toBe('true');
  expect(host.querySelectorAll(selector + '[aria-pressed=true]')).toHaveLength(1);
}

it('keeps direct navigation and evidence available before the app loads', () => {
  const pages = new Set<string>();
  for (const id of personalIds) {
    const initialUrl = new URL(personalHref(id), 'https://example.com');
    const page = document.createElement('template');
    page.innerHTML = renderToStaticMarkup(createElement(PersonalProject, { id, initialUrl }));
    const link = (selector: string) => page.content.querySelector(selector)?.getAttribute('href');
    expect(page.content.querySelector('h1')?.textContent).toBeTruthy();
    expect(link('nav a')).toBe('/work/#row-' + id);
    expect(link('.pp-play')).toBe(playableHref(id) ?? '/cases/worth/');
    expect(link('.pp-screens a')).toMatch(/^\/projects\//);
    expect(link('[target=_blank]')).toMatch(/^https:\/\//);
    expect(page.content.querySelector('input')?.value).toBe(initialUrl.href);
    pages.add(link('.pp-next')!);
  }
  expect(pages).toEqual(new Set(personalIds.map(personalHref)));
});

it('keeps the garden, guess and check-in independent when changing projects', () => {
  render('bloomnote');
  choose('“I still look for you in every crowd.”');
  expect(host.querySelector('.pp-active-flower')?.getAttribute('src')).toContain('anemone.svg');
  render('iguess');
  expect(host.querySelector('.pp-stamp')?.textContent).toBe('?');
  choose('Rabbit');
  expect(host.querySelector('.pp-result')?.textContent).toContain('Try again');
  choose('Cat');
  expect(host.querySelector('.pp-result')?.textContent).toContain('1–0');
  render('mrrp');
  choose('Rough');
  expect(host.querySelector('.pp-result')?.textContent).toContain('closer');
});

it('transfers the deciding vote instead of giving both restaurants a majority', () => {
  render('wherever');
  choose('Vote tacos');
  expect(host.querySelector('.pp-chosen b')?.textContent).toBe('Tacos');
  choose('Vote pizza');
  expect(host.querySelector('.pp-chosen b')?.textContent).toBe('Pizza');
  expect(host.querySelector('.pp-lost small')?.textContent).toBe('1 vote');
});

it('balances each share with the rest of the receipt and updates the verdict', () => {
  render('owewell');
  for (const [label, due, rest] of [
    ['1 of 3', '$16.00', '$32.01'],
    ['2 of 3', '$32.01', '$16.00'],
    ['1 of 2', '$24.01', '$24.00'],
  ]) {
    choose(label);
    expect(host.querySelector('.pp-due strong')?.textContent).toBe(due);
    expect(host.querySelector('.pp-detail + div')?.textContent).toContain(rest);
    expect(host.querySelector('.pp-result')?.textContent).toContain(due);
  }
  render('worth');
  choose('Not again');
  expect(host.querySelector('.pp-verdict-text')?.textContent).toBe('Try something else.');
});

it('syncs the diagram and list in both directions without signing into an app', () => {
  render('platform');
  choose('bloomnote');
  const node = (id: string) =>
    host.querySelector<HTMLButtonElement>('[aria-label="Open ' + id + ' as Alex"]')!;
  expect(node('bloomnote').getAttribute('aria-pressed')).toBe('true');
  act(() => node('owewell').click());
  expect(host.querySelector('[data-answer][aria-pressed=true]')?.textContent).toBe('owewell');
  expect(host.querySelector('.pp-result')?.textContent).toContain('owewell');
  choose('Expired', '.pp-session button');
  expect(host.querySelector('.pp-result')?.textContent).toContain('Sign in again');
  choose('Unavailable', '.pp-session button');
  expect(host.querySelector('.pp-result')?.textContent).toContain('can’t verify');
  choose('Valid', '.pp-session button');
  expect(host.querySelector('.pp-result')?.textContent).toContain('signed in to owewell');
});

it('shares only the page URL and retains the original index row for Back', async () => {
  const writeText = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error('Denied'));
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  history.replaceState(
    { workOrigin: { row: 'iguess', depth: 2 } },
    '',
    '/cases/shared-sign-in/?visit=private#detail',
  );
  render('platform');
  expect(host.querySelector('nav a')?.getAttribute('href')).toBe('/work/#row-iguess');
  const share = host.querySelector<HTMLButtonElement>('nav button')!;
  const link = host.querySelector<HTMLInputElement>('nav input')!;
  await act(async () => share.click());
  expect(writeText).toHaveBeenCalledWith(location.origin + '/cases/shared-sign-in/');
  expect(host.querySelector('nav [role=status]')?.textContent).toBe('Link copied');
  act(() => share.click());
  await act(async () => share.click());
  expect(host.querySelector('nav [role=status]')?.textContent).toBe('Copy this link');
  expect(link.value).toBe(location.origin + '/cases/shared-sign-in/');
  expect(document.activeElement).toBe(link);
  expect(link.selectionStart).toBe(0);
  expect(link.selectionEnd).toBe(link.value.length);
  act(() => {
    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  });
  expect(share.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(share);
});
