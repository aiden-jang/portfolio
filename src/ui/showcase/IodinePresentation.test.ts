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

it('hands the last story rule to the live edit and yields to focus and manual changes', () => {
  const stories = document.createElement('div');
  stories.id = 'sec-experience';
  stories.innerHTML =
    '<div class="experience-followup"><details class="experience-more"><summary>Three more stories</summary><button data-work-row></button></details></div>';
  host.before(stories);
  try {
    render();
    const editor = host.querySelector<HTMLElement>('#project-iodine')!;
    const expression = editor.querySelector<HTMLElement>('.undo-expression')!;
    const source = stories.querySelector('summary')!;
    vi.spyOn(source, 'getBoundingClientRect').mockReturnValue(new DOMRect(30, 520, 600, 40));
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

    stories.querySelector('details')!.open = true;
    const last = stories.querySelector('button')!;
    vi.spyOn(last, 'getBoundingClientRect').mockReturnValue(new DOMRect(72, 530, 740, 50));
    scroll(-0.1);
    scroll(0.08);
    expect(visual()?.style.getPropertyValue('--edge-x')).toBe('72px');
    act(() => playback()!.focus());
    expect(visual()).toBeNull();
    scroll(-0.1);
    scroll(0.12);
    expect(visual()).toBeNull();
    playback()!.blur();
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
