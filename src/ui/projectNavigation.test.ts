// @vitest-environment jsdom
import { act, createElement, Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { CommandMenu } from './CommandMenu';
import { Sections } from './Sections';

vi.mock('./showcase/ProjectHandoffs', () => ({ ProjectHandoffs: () => null }));
vi.mock('./sections/Intro', () => ({ IntroSection: () => null }));
vi.mock('./sections/Experience', () => ({ ExperienceSection: () => null }));
vi.mock('./sections/Work', () => ({ WorkSection: () => null, MoreProjectsSection: () => null }));
vi.mock('./sections/RearFinish', () => ({ RearFinish: () => null }));
vi.mock('./WorkStory', () => ({ WorkStory: () => null }));
vi.mock('./WorkStoryOpening', () => ({ WorkStoryOpening: () => null }));

it('opens project notes from search and returns to the same position and control', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const scrollTo = vi.fn();
  vi.stubGlobal('scrollTo', scrollTo);
  vi.stubGlobal('scrollY', 1250);
  const host = document.createElement('div');
  const trigger = document.createElement('button');
  document.body.append(trigger, host);
  const root = createRoot(host);
  history.replaceState(null, '', '#sec-contact');
  try {
    await act(() =>
      root.render(
        createElement(
          Fragment,
          null,
          createElement(Sections),
          createElement(CommandMenu, { onSection: vi.fn() }),
        ),
      ),
    );
    trigger.focus();
    await act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
    });
    const input = document.querySelector<HTMLInputElement>('[role="combobox"]')!;
    await act(() => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setValue.call(input, 'bloomnote');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(input.getAttribute('aria-activedescendant')).toBe('command-project-bloomnote');
    await act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(location.hash).toBe('#work/bloomnote');
    expect(document.querySelector('#work-modal-title')?.textContent).toMatch(/bloomnote/i);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
    scrollTo.mockClear();
    await act(async () => {
      const back = new Promise((resolve) =>
        window.addEventListener('popstate', resolve, { once: true }),
      );
      document.querySelector<HTMLButtonElement>('.work-modal-close')!.click();
      await back;
    });
    await new Promise(requestAnimationFrame);
    expect(location.hash).toBe('#sec-contact');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(scrollTo).toHaveBeenCalledWith({ top: 1250, behavior: 'instant' });
  } finally {
    await act(() => root.unmount());
    trigger.remove();
    host.remove();
    history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
  }
});
