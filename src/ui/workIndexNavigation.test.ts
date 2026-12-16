// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { useWorkIndexReturn } from './workIndexNavigation';

function DinnerLink() {
  useWorkIndexReturn();
  return createElement(
    'a',
    { href: '/work/dinner/', 'data-work-row': 'demo-wherever' },
    'Choose dinner',
  );
}

it('restores the saved demo link when a history return has no timing entry', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('performance', { getEntriesByType: () => [], now: () => 0 });
  vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
  const saved = history.state;
  const host = document.createElement('div');
  const fonts = Object.getOwnPropertyDescriptor(document, 'fonts');
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  });
  document.body.append(host);
  const root = createRoot(host);
  try {
    history.replaceState({ workIndexPlace: { row: 'demo-wherever', top: 76 } }, '');
    await act(() => root.render(createElement(DinnerLink)));
    await new Promise(requestAnimationFrame);
    expect(document.activeElement).toBe(host.querySelector('a'));
    expect(window.scrollBy).toHaveBeenCalledWith({ top: -76, behavior: 'instant' });
  } finally {
    await act(() => root.unmount());
    host.remove();
    history.replaceState(saved, '');
    if (fonts) Object.defineProperty(document, 'fonts', fonts);
    else Reflect.deleteProperty(document, 'fonts');
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
