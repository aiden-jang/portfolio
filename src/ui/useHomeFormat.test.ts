// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { PortfolioFormat } from './PortfolioFormat';
import { useHomeFormat } from './useHomeFormat';

function Header() {
  const { agent, changeFormat } = useHomeFormat();
  return createElement(PortfolioFormat, { agent, onChange: changeFormat });
}

it('preserves the selected car and reading location across format switches and history traversal', async () => {
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  const original = location.href;
  const state = history.state;
  const url = '/?car=0&light=night#project-bloomnote';
  const active = () => document.querySelector('a[aria-current=page]')?.textContent;
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  try {
    history.replaceState(null, '', url);
    await act(() => root.render(createElement(Header)));
    expect(active()).toBe('Human');
    await act(() => document.querySelector<HTMLAnchorElement>('a[href="#agent"]')!.click());
    expect(location.hash).toBe('#agent');
    expect(active()).toBe('Agent');
    await act(() => document.querySelector<HTMLAnchorElement>('a[href="#human"]')!.click());
    expect(location.pathname + location.search + location.hash).toBe(url);
    expect(active()).toBe('Human');
    await act(async () => {
      const traversed = new Promise((resolve) =>
        window.addEventListener('popstate', resolve, { once: true }),
      );
      history.back();
      await traversed;
    });
    expect(active()).toBe('Agent');
  } finally {
    await act(() => root.unmount());
    history.replaceState(state, '', original);
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});
