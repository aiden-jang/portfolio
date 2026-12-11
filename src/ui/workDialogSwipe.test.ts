// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { WORK_ITEMS } from '../data/workItems';
import { WorkModal } from './WorkModal';

function swipe(target: Element, from: number, to: number) {
  const point = (x: number) => ({ clientX: x, clientY: 50 });
  target.dispatchEvent(
    Object.assign(new Event('touchstart', { bubbles: true }), { touches: [point(from)] }),
  );
  target.dispatchEvent(
    Object.assign(new Event('touchend', { bubbles: true }), { changedTouches: [point(to)] }),
  );
}

it('keeps swiping a Shared sign-in preview separate from swiping the project notes', async () => {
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
    for (const label of ['Choose worth in the hub', 'Open worth, already signed in']) {
      const preview = document.querySelector(
        `button[aria-label="Inspect screenshot: ${label}"] img`,
      );
      expect(preview).toBeTruthy();
      await act(() => swipe(preview!, 200, 110));
      await act(() => swipe(preview!, 110, 200));
    }
    expect(next).not.toHaveBeenCalled();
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
