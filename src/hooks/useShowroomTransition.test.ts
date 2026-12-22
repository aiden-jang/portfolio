// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { Object3D } from 'three';
import { expect, it, vi } from 'vitest';
import { useAppStore } from '../store';
import { useShowroomTransition } from './useShowroomTransition';

function Showroom() {
  useShowroomTransition();
  return null;
}

it('parks a loaded car before the next frame and releases it on return', () => {
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
  vi.stubGlobal('scrollY', 0);
  document.body.innerHTML =
    '<div id="sec-intro"></div><div id="sec-work"></div><div id="sec-contact"></div>';
  document.getElementById('sec-work')!.getBoundingClientRect = () =>
    ({ top: innerHeight - scrollY }) as DOMRect;
  const app = useAppStore.getState();
  const root = createRoot(document.createElement('div'));
  const parked = () => document.documentElement.hasAttribute('data-showroom-parked');
  try {
    useAppStore.setState({ isCarLoading: false, refs: { ...app.refs, carModel: new Object3D() } });
    act(() => root.render(createElement(Showroom)));
    expect(parked()).toBe(false);
    vi.stubGlobal('scrollY', 10);
    window.dispatchEvent(new Event('scroll'));
    expect(parked()).toBe(true);
    vi.stubGlobal('scrollY', 0);
    window.dispatchEvent(new Event('scroll'));
    vi.advanceTimersToNextFrame();
    expect(parked()).toBe(false);
  } finally {
    act(() => root.unmount());
    useAppStore.setState(app, true);
    document.body.replaceChildren();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});
