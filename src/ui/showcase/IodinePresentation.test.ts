// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { IodinePresentation } from './IodinePresentation';

let root: Root;
let host: HTMLElement;
let reduced: boolean;
beforeEach(() => {
  reduced = false;
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: reduced }));
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private sample: (entries: Partial<IntersectionObserverEntry>[]) => void) {}
      observe() {
        this.sample([{ isIntersecting: true, intersectionRatio: 1 }]);
      }
      disconnect() {}
    },
  );
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const render = () => act(() => root.render(createElement(IodinePresentation)));
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const playback = () => host.querySelector<HTMLButtonElement>('.undo-playback');
const status = () => host.querySelector('[role="status"]')?.textContent;

it('pauses both sides of the edit loop and resumes with the remaining time and focus', () => {
  render();
  advance(1500);
  const button = playback();
  expect(button?.getAttribute('aria-label')).toBe('Pause edit demo');
  button!.focus();
  act(() => button!.click());
  expect(button!.getAttribute('aria-label')).toBe('Resume edit demo');
  advance(3000);
  expect(status()).toBe('Agent edit');
  act(() => button!.click());
  advance(550);
  expect(status()).toBe('Edit undone');
  advance(1600);
  act(() => button!.click());
  advance(3000);
  expect(status()).toBe('Edit undone');
  act(() => button!.click());
  advance(600);
  expect(status()).toBe('Agent edit');
  expect(document.activeElement).toBe(button);
});

it('resumes from the manually selected edit without skipping its reading time', () => {
  render();
  act(() => host.querySelector<HTMLButtonElement>('[data-action="undo"]')!.click());
  advance(4000);
  expect(status()).toBe('Edit undone');
  const progress = playback()?.querySelector('circle[pathLength]');
  expect(progress?.getAttribute('stroke-dashoffset')).toBe('0');
  act(() => host.querySelector<HTMLButtonElement>('[data-action="reset"]')!.click());
  expect(progress?.getAttribute('stroke-dashoffset')).toBe('1');
  act(() => host.querySelector<HTMLButtonElement>('[data-action="undo"]')!.click());
  expect(playback()?.getAttribute('aria-label')).toBe('Resume edit demo');
  act(() => playback()!.click());
  advance(1900);
  expect(status()).toBe('Edit undone');
  advance(400);
  expect(status()).toBe('Agent edit');
});

it('keeps reduced motion manual and starts with the original line restored', () => {
  reduced = true;
  render();
  expect(playback()).toBeNull();
  expect(status()).toBe('Edit undone');
  act(() => host.querySelector<HTMLButtonElement>('[data-action="reset"]')!.click());
  advance(9000);
  expect(status()).toBe('Agent edit');
});
