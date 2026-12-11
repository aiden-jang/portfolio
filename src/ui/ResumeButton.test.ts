// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { ResumeButton } from './ResumeButton';

it('keeps the résumé link stationary and opens the PDF separately', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    await act(() => root.render(createElement(ResumeButton)));
    const link = host.querySelector('a')!;
    link.dispatchEvent(new MouseEvent('mousemove', { clientX: 30, clientY: 10 }));
    expect(link.style.transform).toBe('');
    expect(link.getAttribute('href')).toBe('/Aiden_Jang_Resume.pdf');
    expect(link.target).toBe('_blank');
  } finally {
    await act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
