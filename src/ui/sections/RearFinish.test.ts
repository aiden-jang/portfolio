// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { RearFinish } from './RearFinish';

let cleanup: () => void;
afterEach(() => {
  cleanup?.();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup(reduced: boolean) {
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', (query: string) =>
    Object.assign(new EventTarget(), { matches: reduced && query.includes('reduced-motion') }),
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private report: (entries: Partial<IntersectionObserverEntry>[]) => void) {}
      observe() {
        this.report([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );
  let measure: () => void;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(onResize: () => void) {
        measure = onResize;
      }
      observe() {}
      disconnect() {}
    },
  );
  const requests: string[] = [];
  vi.stubGlobal(
    'Image',
    class {
      set src(path: string) {
        requests.push(path);
      }
      decode() {
        return Promise.reject(new Error('Image unavailable'));
      }
    },
  );

  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  cleanup = () => {
    act(() => root.unmount());
    host.remove();
  };
  act(() => root.render(createElement(RearFinish)));
  const lane = host.querySelector<HTMLElement>('.scroll-film-track')!;
  const slider = host.querySelector('input')!;
  const contact = host.querySelector<HTMLElement>('#sec-contact')!;
  const link = contact.querySelector('a')!;
  let scroll = 0;
  const distance = 700;
  const move = vi.fn(({ top }: ScrollToOptions) => {
    scroll = top!;
    dispatchEvent(new Event('scroll'));
  });
  vi.stubGlobal('scrollTo', move);
  Object.defineProperty(lane, 'offsetHeight', { value: reduced ? 0 : distance });
  lane.getBoundingClientRect = () => new DOMRect(0, -scroll);
  contact.getBoundingClientRect = () => new DOMRect(0, (reduced ? innerHeight : distance) - scroll);
  measure!();
  vi.advanceTimersByTime(20);
  function scrub(value: number) {
    slider.value = String(value);
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    vi.advanceTimersByTime(20);
  }
  return { slider, link, requests, move, distance, scrub };
}

it('keeps manual finish available without loading a movie or scrolling in reduced motion', () => {
  const { slider, requests, move, scrub } = setup(true);
  slider.focus();
  scrub(40);
  expect(slider.getAttribute('aria-valuetext')).toBe('40% paint');
  scrub(100);
  expect(slider.getAttribute('aria-valuetext')).toBe('Paint');
  expect(document.activeElement).toBe(slider);
  expect(move).not.toHaveBeenCalled();
  expect(requests).toEqual([]);
});

it('defers the middle frames, preserves scrub values, and hands focus back on reverse scroll', () => {
  const { slider, link, requests, move, distance, scrub } = setup(false);
  expect(requests).toHaveLength(0);
  slider.focus();
  scrub(37);
  expect(slider.value).toBe('37');
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.length).toBeLessThan(4);
  move({ top: distance * 0.79 });
  vi.advanceTimersByTime(20);
  expect(slider.value).toBe('100');
  expect(document.activeElement).toBe(link);
  move({ top: distance * 0.3 });
  vi.advanceTimersByTime(20);
  expect(document.activeElement).toBe(slider);
});
