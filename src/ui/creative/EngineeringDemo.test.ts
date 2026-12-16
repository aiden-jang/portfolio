// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EngineeringPage } from './EngineeringPage';

const host = document.createElement('div');
let root: ReturnType<typeof createRoot>;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});
async function openCase(id: 'cerberus' | 'sales-pricing' | 'liveslides') {
  await act(async () => {
    root.render(createElement(EngineeringPage, { id }));
  });
  await act(async () => {
    await vi.dynamicImportSettled();
  });
  const demo = host.querySelector('#demo');
  expect(demo).toBeTruthy();
  return demo!;
}
function choose(name: string) {
  const button = [...host.querySelectorAll<HTMLButtonElement>('#demo button')].find(
    (b) => b.textContent === name,
  );
  expect(button).toBeDefined();
  act(() => button!.click());
}
it('reveals a reverted pause between matching XML snapshots', async () => {
  const demo = await openCase('cerberus');
  const state = () => demo.querySelector('code')?.textContent;
  expect(state()).toContain('paused');
  choose('09:00');
  const start = state();
  expect(start).toContain('active');
  choose('09:30');
  expect(state()).toContain('paused');
  choose('09:45');
  expect(state()).toBe(start);
  expect(demo.querySelector('[aria-pressed=true]')?.textContent).toBe('09:45');
});
it('recovers a redirected upload without replacing the live ad', async () => {
  const demo = await openCase('liveslides');
  expect(demo.textContent).toContain('redirects');
  choose('Request fresh URL');
  expect(demo.textContent).toContain('remaining time');
  choose('Retry upload');
  expect(demo.textContent).toContain('Preview ready');
  expect(demo.textContent).toContain('Existing ad still live');
  choose('Replay redirect');
  expect(demo.textContent).toContain('Request fresh URL');
});
it('recalculates the example price without changing delivery', async () => {
  const demo = await openCase('sales-pricing');
  const schedule = demo.querySelector('ol')?.textContent;
  expect(schedule).toContain('20,000');
  for (const [model, cost] of [
    ['Per drop', '$800'],
    ['CPM', '$960'],
    ['Flat fee', '$900'],
  ]) {
    choose(model);
    expect(demo.querySelector('output')?.textContent).toBe(cost);
    expect(demo.querySelector('ol')?.textContent).toBe(schedule);
  }
});
