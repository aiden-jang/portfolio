// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SECTION_IDS } from '../config';
import { useAppStore } from '../store';
import { smoothScrollTo } from './scrollNavigation';
import { useNavigation } from './useNavigation';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root;
let offset: number;
let frames: FrameRequestCallback[];
let finishFonts: () => void;
let fontDescriptor: PropertyDescriptor | undefined;
let previous: ReturnType<typeof useAppStore.getState>;

let cameraProgress: () => number;
function Probe() {
  cameraProgress = useNavigation().getScrollT;
  return null;
}

beforeEach(async () => {
  previous = useAppStore.getState();
  offset = 8;
  frames = [];
  vi.stubGlobal('innerHeight', 900);
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const index = SECTION_IDS.indexOf(this.id as (typeof SECTION_IDS)[number]);
    const top = offset + Math.max(0, index) * 900;
    return { top, bottom: top + 900 } as DOMRect;
  });
  fontDescriptor = Object.getOwnPropertyDescriptor(document, 'fonts');
  const ready = new Promise<void>((resolve) => {
    finishFonts = resolve;
  });
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready } });
  document.body.innerHTML = SECTION_IDS.map((id) => `<section id="${id}"></section>`).join('');
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(() => {
    useAppStore.setState({ sectionIndex: 0, isContactVisible: false });
    root.render(createElement(Probe));
  });
});

afterEach(async () => {
  await act(() => root.unmount());
  document.body.replaceChildren();
  delete document.body.dataset.carControls;
  delete document.body.dataset.carView;
  delete document.body.dataset.contactView;
  if (fontDescriptor) Object.defineProperty(document, 'fonts', fontDescriptor);
  else Reflect.deleteProperty(document, 'fonts');
  useAppStore.setState(previous);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('refreshes controls after initial position settling without a resize or scroll', async () => {
  expect(document.body.dataset.carControls).toBe('hidden');
  offset = 0;
  await act(() => {
    for (const frame of frames.splice(0)) frame(performance.now());
  });
  expect(document.body.dataset.carControls).toBe('visible');
});

it('refreshes controls when font layout settles after the first frame', async () => {
  await act(() => {
    for (const frame of frames.splice(0)) frame(performance.now());
  });
  expect(document.body.dataset.carControls).toBe('hidden');
  offset = 0;
  await act(async () => finishFonts());
  expect(document.body.dataset.carControls).toBe('visible');
});

it('recovers the visible project after the index returns a cached page at the wrong offset', async () => {
  const project = document.createElement('article');
  project.id = 'project-bloomnote';
  let top = 84;
  vi.spyOn(project, 'getBoundingClientRect').mockImplementation(
    () => ({ top, bottom: top + 840 }) as DOMRect,
  );
  const link = document.createElement('a');
  link.href = '/work/#projects-heading';
  document.body.append(project, link);
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const saved = history.state;
  try {
    await act(() => frames.splice(0).forEach((frame) => frame(performance.now())));
    history.replaceState({ paint: 'original' }, '', '#project-bloomnote');
    window.addEventListener('click', (event) => event.preventDefault(), { once: true });
    link.click();
    expect(history.state.paint).toBe('original');
    top = 1950;
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    await act(() => frames.splice(0).forEach((frame) => frame(performance.now())));
    expect(scroll).toHaveBeenCalledWith({ top: 1866, behavior: 'instant' });
  } finally {
    history.replaceState(saved, '', '/');
  }
});

it('measures page navigation before scene writes and ignores nested scrolls', async () => {
  const flush = () => act(() => frames.splice(0).forEach((frame) => frame(performance.now())));
  await flush();
  const measure = vi.mocked(Element.prototype.getBoundingClientRect);
  measure.mockClear();
  const panel = document.getElementById('sec-work')!;
  panel.dispatchEvent(new Event('scroll'));
  await flush();
  expect(measure).not.toHaveBeenCalled();

  const paint = vi.fn();
  document.addEventListener('scroll', () => requestAnimationFrame(paint), { once: true });
  offset = -900;
  document.dispatchEvent(new Event('scroll', { bubbles: true }));
  await flush();
  expect(measure).toHaveBeenCalledBefore(paint);
  expect(useAppStore.getState().sectionIndex).toBe(1);
});

it('lets the camera track scroll between navigation measurements without reading layout again', async () => {
  await act(() => frames.splice(0).forEach((frame) => frame(performance.now())));
  const measure = vi.mocked(Element.prototype.getBoundingClientRect);
  measure.mockClear();
  vi.stubGlobal('scrollY', 458);
  offset = -450;
  expect(cameraProgress()).toBeCloseTo(0.5 / (SECTION_IDS.length - 1));
  vi.stubGlobal('scrollY', 908);
  offset = -900;
  expect(cameraProgress()).toBeCloseTo(1 / (SECTION_IDS.length - 1));
  expect(measure).not.toHaveBeenCalled();
  offset = -450;
  await act(() => {
    window.dispatchEvent(new Event('resize'));
  });
  expect(cameraProgress()).toBeCloseTo(0.5 / (SECTION_IDS.length - 1));
});

it('yields a section jump to the first fine vertical scroll, including line-mode wheels', () => {
  for (const input of [{ deltaY: -0.5 }, { deltaY: 3, deltaMode: 1 }]) {
    smoothScrollTo(1200);
    const pending = frames.length;
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 80, ctrlKey: true }));
    expect(cancelAnimationFrame).not.toHaveBeenCalledWith(pending);
    window.dispatchEvent(new WheelEvent('wheel', input));
    expect(cancelAnimationFrame).toHaveBeenCalledWith(pending);
  }
});
