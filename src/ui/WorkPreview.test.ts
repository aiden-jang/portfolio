// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WorkPreview } from '../../work/WorkPreview';
import { kamchatkaExample } from '../data/kamchatkaExample';
import example from '../data/iodineExample.json';

let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function render(id: 'meanwhile' | 'iodine') {
  act(() => root.render(createElement(WorkPreview, { id })));
  return host.querySelector('button')!;
}
function point(button: HTMLButtonElement, action: string, pointerType: string) {
  act(() => {
    button.dispatchEvent(new PointerEvent(action, { pointerType, bubbles: true }));
  });
}
function advance() {
  act(() => {
    vi.advanceTimersByTime(200);
  });
}

it('previews the recorded quake on hover and cancels a passing pointer', () => {
  const button = render('meanwhile');
  expect(button.getAttribute('aria-describedby')).toBe('preview-quake');
  point(button, 'pointerover', 'mouse');
  point(button, 'pointerout', 'mouse');
  advance();
  expect(host.textContent).toContain(kamchatkaExample.date);
  point(button, 'pointerover', 'mouse');
  advance();
  const source = kamchatkaExample.sources[0];
  expect(host.textContent).toContain(source.depthKm.toFixed(1) + ' km deep · ' + source.name);
  point(button, 'pointerout', 'mouse');
  expect(host.textContent).toContain(kamchatkaExample.date);
});

it('reveals a preview with keyboard focus and leaves focus in place on Escape', () => {
  const button = render('iodine');
  expect(button.getAttribute('aria-describedby')).toBe('preview-edit');
  act(() => button.focus());
  expect(host.textContent).toContain('Restored');
  act(() => {
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  });
  expect(host.textContent).toContain('Agent edit');
  expect(document.activeElement).toBe(button);
  act(() => button.click());
  expect(host.textContent).toContain('Restored');
});

it('undoes only the recorded Iodine change on a tap, then replays it', () => {
  const button = render('iodine');
  const tap = () => {
    point(button, 'pointerover', 'touch');
    point(button, 'pointerdown', 'touch');
    point(button, 'pointerup', 'touch');
    point(button, 'pointerout', 'touch');
    act(() => button.click());
    advance();
  };
  const line = () => host.querySelector('code')?.textContent;
  expect(line()).toBe(example.after.split('\n')[1].trim());
  tap();
  expect(line()).toBe(example.restored.split('\n')[1].trim());
  expect(button.textContent).toContain('Replay edit');
  tap();
  expect(line()).toBe(example.after.split('\n')[1].trim());
});
