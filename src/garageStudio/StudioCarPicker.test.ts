// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { useAppStore } from '../store';
import { StudioCarPicker } from './StudioCarPicker';
import { f40PickerWarmup } from './f40Warmup';

it.each(['focus', 'idle', 'dismiss'])(
  'defers F40 preparation while opening the picker (%s)',
  async (mode) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const showModal = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    const scroll = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = vi.fn();
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const prepare = vi.fn();
    const cancel = vi.fn();
    f40PickerWarmup.addEventListener('open', prepare);
    f40PickerWarmup.addEventListener('cancel', cancel);
    const before = useAppStore.getState();
    useAppStore.setState({ carIndex: 20, isCarLoading: false });
    try {
      await act(() =>
        root.render(
          createElement(StudioCarPicker, { matched: true, returnFocus: null, onClose: () => {} }),
        ),
      );
      await new Promise(requestAnimationFrame);
      const dialog = document.querySelector('dialog[open]')!;
      expect(dialog).toBeTruthy();
      expect(prepare).not.toHaveBeenCalled();
      const ferrari = dialog.querySelector<HTMLButtonElement>('[aria-label^="Show Ferrari F40,"]')!;
      if (mode === 'focus') {
        await act(() => ferrari.focus());
        expect(prepare).toHaveBeenCalledOnce();
      }
      if (mode !== 'dismiss') {
        vi.advanceTimersByTime(1200);
        expect(prepare).toHaveBeenCalledOnce();
      }
    } finally {
      await act(() => root.unmount());
      vi.advanceTimersByTime(1200);
      vi.useRealTimers();
      host.remove();
      useAppStore.setState(before, true);
      f40PickerWarmup.removeEventListener('open', prepare);
      f40PickerWarmup.removeEventListener('cancel', cancel);
      if (showModal) HTMLDialogElement.prototype.showModal = showModal;
      else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
      if (scroll) HTMLElement.prototype.scrollIntoView = scroll;
      else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
    expect(cancel).toHaveBeenCalledOnce();
    expect(prepare).toHaveBeenCalledTimes(mode === 'dismiss' ? 0 : 1);
  },
);
