// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { openProjectNotes } from './workJumps';
import { Sections } from './Sections';
import { runMorph } from './morph';
import { WORK_ITEMS } from '../data/workItems';
import type { WorkDetail } from '../types';

vi.mock('./morph', () => ({ runMorph: vi.fn((update: () => void) => update()) }));
vi.mock('./sections/Intro', () => ({ IntroSection: () => null }));
vi.mock('./sections/Experience', () => ({ ExperienceSection: () => null }));
vi.mock('./sections/RearFinish', () => ({ RearFinish: () => null }));
vi.mock('./sections/Work', () => ({
  WorkSection: () => null,
  MoreProjectsSection: ({ onOpen }: { onOpen: (item: WorkDetail, el: HTMLElement) => void }) =>
    createElement(
      'button',
      {
        onClick: (event) =>
          onOpen(
            WORK_ITEMS.find((item) => item.shortName === 'bloomnote')!,
            event.currentTarget,
          ),
      },
      'Open story',
    ),
}));
vi.mock('./WorkModal', () => ({
  WorkModal: ({ item }: { item: WorkDetail | null }) =>
    item ? createElement('div', { role: 'dialog' }, item.title) : null,
}));

it('morphs a history close once even when popstate and hashchange report the same route', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const originalUrl = location.href;
  history.replaceState(null, '', '#sec-work');
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(() => root.render(createElement(Sections)));
    await act(() => host.querySelector('button')!.click());
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();
    vi.mocked(runMorph).mockClear();
    history.replaceState(null, '', '#sec-work');
    await act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(runMorph).toHaveBeenCalledOnce();
    expect(vi.mocked(runMorph).mock.calls[0][2]).toBe(false);
  } finally {
    await act(() => root.unmount());
    host.remove();
    history.replaceState(null, '', originalUrl);
    vi.clearAllMocks();
  }
});

it('restores the search trigger after history moves focus back to the section', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const originalUrl = location.href;
  history.replaceState(null, '', '#sec-contact');
  const trigger = document.createElement('button');
  const host = document.createElement('div');
  document.body.append(trigger, host);
  const root = createRoot(host);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  try {
    await act(() => root.render(createElement(Sections)));
    trigger.focus();
    await act(() => openProjectNotes('/#work/platform'));
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();
    expect(vi.mocked(runMorph).mock.lastCall?.[1]).toBeNull();
    history.replaceState(null, '', '#sec-contact');
    await act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    host.querySelector('button')!.focus();
    await new Promise(requestAnimationFrame);
    expect(document.activeElement).toBe(trigger);
  } finally {
    await act(() => root.unmount());
    trigger.remove();
    host.remove();
    history.replaceState(null, '', originalUrl);
    vi.restoreAllMocks();
    vi.clearAllMocks();
  }
});
