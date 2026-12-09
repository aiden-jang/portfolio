// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useHeaderVisibility } from './useHeaderVisibility';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let reduced: boolean;
let preference: EventTarget;
let frame: FrameRequestCallback | undefined;
let clock: number;

function Header() {
  const { header, reveal } = useHeaderVisibility();
  return createElement(
    'div',
    { ref: header, onFocusCapture: reveal, onClickCapture: reveal },
    createElement('a', { href: '#projects' }, 'Projects'),
  );
}

function scroll(top: number) {
  vi.stubGlobal('scrollY', top);
  window.dispatchEvent(new Event('scroll'));
  const pending = frame;
  frame = undefined;
  pending?.(clock);
}

beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  reduced = false;
  clock = 2000;
  frame = undefined;
  preference = new EventTarget();
  Object.defineProperty(preference, 'matches', { get: () => reduced });
  vi.stubGlobal('matchMedia', () => preference);
  vi.stubGlobal('innerHeight', 800);
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frame = callback;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    frame = undefined;
  });
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(createElement(Header)));
  clock += 1300;
});

afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('stays visible over Intro, retreats on deliberate downward scroll and returns on upward scroll', () => {
  const header = host.firstElementChild!;
  scroll(700);
  expect(header.hasAttribute('data-away')).toBe(false);
  scroll(900);
  expect(header.hasAttribute('data-away')).toBe(true);
  scroll(895);
  expect(header.hasAttribute('data-away')).toBe(true);
  scroll(880);
  expect(header.hasAttribute('data-away')).toBe(false);
  scroll(900);
  expect(header.hasAttribute('data-away')).toBe(false);
  scroll(950);
  expect(header.hasAttribute('data-away')).toBe(true);
});

it('reveals focused navigation and keeps it visible during a section jump', () => {
  const header = host.firstElementChild!;
  scroll(900);
  host.querySelector('a')!.focus();
  expect(header.hasAttribute('data-away')).toBe(false);
  scroll(1100);
  expect(header.hasAttribute('data-away')).toBe(false);
  host.querySelector('a')!.blur();
  clock += 1300;
  scroll(1200);
  expect(header.hasAttribute('data-away')).toBe(true);
  window.dispatchEvent(new Event('popstate'));
  expect(header.hasAttribute('data-away')).toBe(false);
  scroll(2000);
  expect(header.hasAttribute('data-away')).toBe(false);
});

it('keeps navigation visible when reduced motion is enabled during a scroll', () => {
  const header = host.firstElementChild!;
  scroll(900);
  expect(header.hasAttribute('data-away')).toBe(true);
  reduced = true;
  preference.dispatchEvent(new Event('change'));
  clock += 2000;
  scroll(1500);
  expect(header.hasAttribute('data-away')).toBe(false);
});
