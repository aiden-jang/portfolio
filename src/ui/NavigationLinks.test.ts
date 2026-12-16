// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { NavigationLinks } from './NavigationLinks';

it('dismisses navigation on link selection, Escape and outside focus', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const host = document.createElement('nav');
  const outside = document.createElement('button');
  document.body.append(host, outside);
  const root = createRoot(host);
  try {
    await act(() =>
      root.render(
        createElement(NavigationLinks, {
          children: createElement('a', { href: '#projects' }, 'Projects'),
        }),
      ),
    );
    const toggle = host.querySelector('button')!;
    const link = host.querySelector('a')!;
    link.onclick = (event) => event.preventDefault();
    expect(document.getElementById(toggle.getAttribute('aria-controls')!)?.contains(link)).toBe(
      true,
    );
    const open = async () => {
      await act(() => toggle.click());
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
    };
    await open();
    await act(() => link.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await open();
    link.focus();
    await act(() => {
      link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    await open();
    await act(() => outside.focus());
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  } finally {
    await act(() => root.unmount());
    host.remove();
    outside.remove();
  }
});
