// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useOpeningRenderer } from './useShowroomEntry';

let root: Root;
let workTop: number;
let scene: ReturnType<typeof useOpeningRenderer>;

function Opening({ required = false }) {
  scene = useOpeningRenderer(true, required);
  return null;
}
function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}
function move(y: number) {
  workTop = innerHeight - y;
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
  document.body.innerHTML = '<section id="sec-work"></section>';
  document.body.dataset.openingMedia = '';
  document.body.dataset.openingPoster = '';
  workTop = innerHeight;
  document.querySelector('section')!.getBoundingClientRect = () => ({ top: workTop }) as DOMRect;
  root = createRoot(document.createElement('div'));
  act(() => root.render(createElement(Opening)));
});
afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  delete document.body.dataset.openingMedia;
  delete document.body.dataset.openingPoster;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it('keeps an early swipe on the poster, then reuses the mounted scene on later returns', () => {
  tick(650);
  expect(scene.renderScene).toBe(false);
  move(28);
  move(innerHeight);
  tick(2200);
  expect(scene.renderScene).toBe(false);
  move(0);
  tick(300);
  expect(scene.renderScene).toBe(true);
  act(() => scene.onSceneCreated());
  move(innerHeight);
  expect(scene.renderScene).toBe(true);
});
it('starts a settled opening and cancels an outstanding import on a partial scroll', () => {
  tick(1300);
  expect(scene.renderScene).toBe(true);
  move(10);
  expect(scene.renderScene).toBe(false);
  tick(300);
  expect(scene.renderScene).toBe(true);
});
it('lets an explicit opening interaction bypass the automatic delay', () => {
  act(() => {
    window.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse' }));
  });
  expect(scene.renderScene).toBe(true);
});
it('starts Garage even if the visitor left the hero', () => {
  move(innerHeight);
  act(() => root.render(createElement(Opening, { required: true })));
  expect(scene.renderScene).toBe(true);
});

it('waits through a touch-down but responds to a completed tap', () => {
  act(() => {
    window.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
  });
  expect(scene.renderScene).toBe(false);
  act(() => {
    window.dispatchEvent(new PointerEvent('click', { pointerType: 'touch' }));
  });
  expect(scene.renderScene).toBe(true);
});

it('waits for a background tab to become visible before starting the renderer', () => {
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  try {
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    tick(1600);
    expect(scene.renderScene).toBe(false);
    visibility.mockReturnValue('visible');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    tick(300);
    expect(scene.renderScene).toBe(true);
  } finally {
    visibility.mockRestore();
  }
});

it('starts sooner on a loaded poster while still allowing an early swipe', () => {
  const poster = document.createElement('picture');
  poster.className = 'opening-poster';
  const photo = new Image();
  Object.defineProperty(photo, 'naturalWidth', { value: 1440 });
  poster.append(photo);
  document.body.append(poster);
  tick(650);
  expect(scene.renderScene).toBe(false);
  tick(100);
  expect(scene.renderScene).toBe(true);
  move(innerHeight);
  tick(600);
  expect(scene.renderScene).toBe(false);
});

it('keeps the longer opening delay while the poster is still loading', () => {
  tick(800);
  expect(scene.renderScene).toBe(false);
  tick(250);
  expect(scene.renderScene).toBe(true);
});
