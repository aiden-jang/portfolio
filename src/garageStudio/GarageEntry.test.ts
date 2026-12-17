// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { GarageEntry } from './GarageEntry';
import { useGarageStudio } from './state';

const download = vi.hoisted(() => {
  let reject!: (error: Error) => void;
  const pending = new Promise<never>((_, fail) => {
    reject = fail;
  });
  return { pending, reject };
});
vi.mock('./GarageStudio', () => download.pending);

it('keeps the page mounted and the Garage escapable across a stalled and failed import', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const close = vi.fn();
  const saved = useGarageStudio.getState();
  useGarageStudio.setState({ active: true, close });
  const render = () =>
    root.render(createElement('main', null, 'Portfolio', createElement(GarageEntry)));
  try {
    await act(render);
    const page = host.querySelector('main');
    expect(host.querySelector('[role=status]')).toBeNull();
    await act(() => {
      vi.advanceTimersByTime(350);
    });
    vi.useRealTimers();
    expect(host.querySelector('[role=status]')?.textContent).toMatch(/loading garage/i);
    await act(async () => {
      download.reject(new Error('Garage script unavailable'));
      await vi.dynamicImportSettled();
    });
    expect(host.querySelector('main')).toBe(page);
    expect(host.querySelector('[role=alert]')?.textContent).toMatch(/garage/i);
    expect(host.querySelector('button')).toBe(document.activeElement);
    const replace = vi.fn();
    vi.stubGlobal('location', { href: location.origin + '/?light=blue#sec-intro', replace });
    host.querySelectorAll('button')[1].click();
    expect(replace).toHaveBeenCalledOnce();
    const retry = new URL(replace.mock.calls[0][0]);
    expect(retry.searchParams.get('garage')).toBe('studio');
    expect(retry.hash).toBe('');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(close).toHaveBeenCalledOnce();
    await act(() => root.unmount());
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(close).toHaveBeenCalledOnce();
  } finally {
    if (host.childElementCount) await act(() => root.unmount());
    host.remove();
    useGarageStudio.setState(saved, true);
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  }
});
