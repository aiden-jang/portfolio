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

it('runs both sides of the edit loop without a pause control', () => {
  render();
  advance(1500);
  expect(status()).toBe('Agent edit');
  expect(playback()).toBeNull();
  advance(550);
  expect(status()).toBe('Edit undone');
  expect(playback()).toBeNull();
  advance(2300);
  expect(status()).toBe('Agent edit');
});

it('resumes from the manually selected edit without skipping its reading time', () => {
  render();
  act(() => host.querySelector<HTMLButtonElement>('[data-action="undo"]')!.click());
  advance(4000);
  expect(status()).toBe('Edit undone');
  act(() => host.querySelector<HTMLButtonElement>('[data-action="reset"]')!.click());
  expect(status()).toBe('Agent edit');
  act(() => host.querySelector<HTMLButtonElement>('[data-action="undo"]')!.click());
  expect(playback()?.getAttribute('aria-label')).toBe('Play edit demo');
  act(() => playback()!.click());
  expect(playback()).toBeNull();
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

it('hands the last story rule to the live edit and yields to focus and manual changes', () => {
  const stories = document.createElement('div');
  stories.id = 'sec-experience';
  stories.innerHTML =
    '<div class="experience-followup"><div class="engineering-stories"><a data-work-row></a><a data-work-row></a></div></div>';
  host.before(stories);
  try {
    render();
    const editor = host.querySelector<HTMLElement>('#project-iodine')!;
    const expression = editor.querySelector<HTMLElement>('.undo-expression')!;
    const source = stories.querySelector('[data-work-row]:last-child')!;
    const sourceRect = vi
      .spyOn(source, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(30, 520, 600, 40));
    vi.spyOn(expression, 'getBoundingClientRect').mockReturnValue(new DOMRect(610, 500, 160, 34));
    const box = vi.spyOn(editor, 'getBoundingClientRect');
    const scroll = (progress: number) => {
      box.mockReturnValue(new DOMRect(0, innerHeight * (1 - progress), innerWidth, innerHeight));
      window.dispatchEvent(new WheelEvent('wheel', { deltaY: 18 }));
      window.dispatchEvent(new Event('scroll'));
      advance(32);
    };
    const visual = () => editor.querySelector<HTMLElement>('.editor-arrival[data-active]');
    scroll(0.12);
    expect(visual()?.getAttribute('aria-hidden')).toBe('true');
    for (let step = 1; step <= 10; step++) {
      scroll(0.12 + step * 0.043);
      advance(200);
    }
    expect(visual()?.querySelector('code')?.textContent).toBe(expression.textContent);
    expect(status()).toBe('Agent edit');
    advance(850);
    expect(visual()).toBeNull();
    expect(editor.style.getPropertyValue('--arriving-line')).toBe('');

    sourceRect.mockReturnValue(new DOMRect(72, 530, 740, 50));
    scroll(-0.1);
    scroll(0.08);
    expect(visual()?.style.getPropertyValue('--edge-x')).toBe('72px');
    expect(visual()?.style.getPropertyValue('--edge-y')).toBe('579px');
    const undo = editor.querySelector<HTMLButtonElement>('[data-action="undo"]')!;
    act(() => undo.focus());
    expect(visual()).toBeNull();
    scroll(-0.1);
    scroll(0.12);
    expect(visual()).toBeNull();
    undo.blur();
    act(() => editor.querySelector<HTMLButtonElement>('[data-action="undo"]')!.click());
    scroll(-0.1);
    scroll(0.12);
    scroll(0.55);
    advance(4000);
    expect(visual()).toBeNull();
    expect(status()).toBe('Edit undone');
  } finally {
    stories.remove();
  }
});
