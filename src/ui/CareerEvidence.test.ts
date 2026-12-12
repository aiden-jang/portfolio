// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { CareerEvidence } from './CareerEvidence';

it('retains the confirmation check when repairing the exact button name without leaving the case study', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const navigate = vi.fn();
  window.addEventListener('keydown', navigate);
  try {
    await act(() =>
      root.render(createElement(CareerEvidence, { id: 'agentic-ai-playwright-framework' })),
    );
    const [plan, generate, repair] = host.querySelectorAll('button');
    const press = (key: string) =>
      act(() => {
        document.activeElement!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
        );
      });
    const assertion = 'await expect(saved).toBeVisible()';
    expect(repair.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('code')?.textContent).toContain("name: 'Save'");
    expect(host.textContent).toContain('No match');
    const fix = [...host.querySelectorAll('button')].find(
      (button) => button.textContent === 'Repair test',
    )!;
    await act(() => fix.click());
    expect(host.querySelector('code')?.textContent).toContain("name: 'Save changes'");
    expect(host.textContent).toContain('Test passed');
    expect(host.querySelector('code')?.textContent).toContain(assertion);
    repair.focus();
    await press('ArrowLeft');
    expect(document.activeElement).toBe(generate);
    expect(generate.getAttribute('aria-pressed')).toBe('true');
    const original = host.querySelector('code')!.textContent;
    expect(original).toContain("name: 'Save'");
    expect(original).toContain('exact: true');
    expect(original).toContain(assertion);
    expect(original).not.toContain("'Save changes'");
    await press('Home');
    expect(document.activeElement).toBe(plan);
    expect(host.querySelector('code')).toBeNull();
    await press('ArrowLeft');
    expect(document.activeElement).toBe(repair);
    expect(host.querySelector('code')?.textContent).toContain(assertion);
    expect(navigate).not.toHaveBeenCalled();
  } finally {
    window.removeEventListener('keydown', navigate);
    await act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
