// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { WORK_ITEMS } from '../data/workItems';
import { WorkModal } from './WorkModal';

function swipe(target: Element, from: number, to: number) {
  const point = (x: number) => ({ clientX: x, clientY: 50 });
  const pointer = { bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true };
  target.dispatchEvent(new PointerEvent('pointerdown', { ...pointer, ...point(from) }));
  target.dispatchEvent(
    Object.assign(new Event('touchstart', { bubbles: true }), { touches: [point(from)] }),
  );
  target.dispatchEvent(new PointerEvent('pointerup', { ...pointer, ...point(to) }));
  target.dispatchEvent(
    Object.assign(new Event('touchend', { bubbles: true }), { changedTouches: [point(to)] }),
  );
}

it('swipes Shared sign-in screenshots independently of case-study navigation', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const next = vi.fn();
  const previous = vi.fn();
  try {
    await act(() =>
      root.render(
        createElement(WorkModal, {
          item: WORK_ITEMS.find((item) => item.mark === 'auth')!,
          onClose: vi.fn(),
          onNext: next,
          onPrevious: previous,
        }),
      ),
    );
    const stage = document.querySelector<HTMLElement>('.preview-sequence-stage')!;
    stage.setPointerCapture = vi.fn();
    const frame = stage.querySelector('img')!;
    const second = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'Already signed in',
    )!;
    await act(() => swipe(frame, 200, 110));
    expect(second.getAttribute('aria-pressed')).toBe('true');
    expect(next).not.toHaveBeenCalled();
    await act(() => swipe(frame, 110, 200));
    expect(second.getAttribute('aria-pressed')).toBe('false');
    expect(previous).not.toHaveBeenCalled();

    const title = document.getElementById('work-modal-title')!;
    await act(() => swipe(title, 200, 110));
    await act(() => swipe(title, 110, 200));
    expect(next).toHaveBeenCalledOnce();
    expect(previous).toHaveBeenCalledOnce();
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
