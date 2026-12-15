// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { PublisherRewriteOpening } from './PublisherRewriteOpening';

let cleanup: () => void;
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function mount(reduced = false) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: reduced }));
  vi.useFakeTimers();
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  cleanup = () => {
    act(() => root.unmount());
    host.remove();
  };
  act(() => root.render(createElement(PublisherRewriteOpening)));
  const button = (name: string) => {
    const entry = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.startsWith(name),
    );
    if (!entry) throw new Error('Missing control: ' + name);
    return entry;
  };
  return {
    click: (name: string) => act(() => button(name).click()),
    current: () => host.querySelector('[aria-current="step"] strong')?.textContent,
    status: () => host.querySelector('[role="status"]')?.textContent,
  };
}

it('pauses an inventory edit and traces it through storage and ad export', () => {
  const { click, current, status } = mount();
  click('Trace request');
  expect(current()).toBe('React + TypeScript');
  click('Pause trace');
  act(() => {
    vi.advanceTimersByTime(10000);
  });
  expect(current()).toBe('React + TypeScript');
  click('Continue trace');
  expect(current()).toBe('Django REST');
  act(() => {
    vi.advanceTimersByTime(10000);
  });
  expect(current()).toBe('PostgreSQL');
  expect(status()).toContain('The export still reads the existing line-item records');
  click('Replay request');
  expect(current()).toBe('React + TypeScript');
});

it('cancels an in-flight trace when a visitor compares the old inventory flow', () => {
  const { click, current, status } = mount();
  click('Trace request');
  click('Before migration');
  act(() => {
    vi.advanceTimersByTime(10000);
  });
  expect(status()).toContain('45,000+');
  click('View new flow');
  expect(current()).toBeUndefined();
  click('Django REST');
  expect(status()).toContain('keeps explicit overrides');
});

it('keeps the inventory trace under manual control with reduced motion', () => {
  const { click, current } = mount(true);
  click('Trace request');
  act(() => {
    vi.advanceTimersByTime(10000);
  });
  expect(current()).toBe('React + TypeScript');
  click('Continue trace');
  expect(current()).toBe('Django REST');
  click('Continue trace');
  expect(current()).toBe('PostgreSQL');
});
