// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { followWorkRow, returnToWorkIndex, useWorkIndexReturn } from './workIndexNavigation';

it('keeps the selected Work URL when opening a project demo', () => {
  const previous = { state: history.state, url: location.href };
  const row = document.createElement('a');
  row.href = '/work/studio/#project-bloomnote';
  row.dataset.workRow = 'demo-bloomnote';
  history.replaceState(null, '', '/work/#project-bloomnote');
  const original = document.URL;
  const assign = vi.fn();
  try {
    vi.stubGlobal('location', { href: original, assign });
    followWorkRow({
      currentTarget: row,
      button: 0,
      preventDefault: vi.fn(),
    } as unknown as Parameters<typeof followWorkRow>[0]);
    expect(assign).toHaveBeenCalledOnce();
    expect(history.state.workIndexPlace.row).toBe('demo-bloomnote');
    expect(document.URL).toBe(original);
  } finally {
    vi.unstubAllGlobals();
    sessionStorage.removeItem('portfolio:index-entry');
    history.replaceState(previous.state, '', previous.url);
  }
});

function DinnerLink() {
  useWorkIndexReturn();
  return createElement(
    'a',
    { href: '/work/dinner/', 'data-work-row': 'demo-wherever' },
    'Choose dinner',
  );
}

it.each(['mount', 'pageshow', 'popstate', 'missing state'])(
  'restores the saved demo link on %s without a timing entry',
  async (phase) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('performance', { getEntriesByType: () => [], now: () => 0 });
    vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    const saved = { state: history.state, url: location.href };
    const host = document.createElement('div');
    const fonts = Object.getOwnPropertyDescriptor(document, 'fonts');
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: Promise.resolve() },
    });
    document.body.append(host);
    const root = createRoot(host);
    try {
      const place = { workIndexPlace: { row: 'demo-wherever', top: 76 } };
      if (phase === 'missing state') {
        const back = vi.spyOn(history, 'go').mockImplementation(() => {});
        const workOrigin = { row: 'demo-wherever', depth: 1 };
        history.replaceState({ workOrigin }, '', '/work/dinner/#project-worth');
        expect(returnToWorkIndex()).toBe(true);
        expect(back).toHaveBeenCalledWith(-1);
      }
      history.replaceState(phase === 'mount' ? place : null, '', '/work/#project-wherever');
      await act(() => root.render(createElement(DinnerLink)));
      if (phase === 'pageshow' || phase === 'popstate') {
        expect(document.activeElement).not.toBe(host.querySelector('a'));
        history.replaceState(place, '');
        window.dispatchEvent(new Event(phase));
      }
      await new Promise(requestAnimationFrame);
      expect(document.activeElement).toBe(host.querySelector('a'));
      expect(location.hash).toBe('#project-wherever');
      if (phase === 'missing state') {
        await act(() => root.render(null));
        await act(() => root.render(createElement(DinnerLink)));
        expect(document.activeElement).not.toBe(host.querySelector('a'));
      } else {
        expect(window.scrollBy).toHaveBeenCalledWith({ top: -76, behavior: 'instant' });
      }
    } finally {
      await act(() => root.unmount());
      host.remove();
      history.replaceState(saved.state, '', saved.url);
      if (fonts) Object.defineProperty(document, 'fonts', fonts);
      else Reflect.deleteProperty(document, 'fonts');
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  },
);
