// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useAppStore } from '../store';
import { enterGarage } from './enterGarage';
import { useGarageStudio } from './state';

const trigger = document.createElement('button');
const open = vi.fn();
const original = useGarageStudio.getState().open;
const animate = vi.fn(() => ({ cancel: vi.fn(), onfinish: null as (() => void) | null }));
const { animate: originalAnimate } = Element.prototype;

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  useGarageStudio.setState({ open });
  useAppStore.setState({ themeName: 'blue' });
  Element.prototype.animate = animate as unknown as typeof originalAnimate;
  document.body.append(trigger);
});

afterEach(() => {
  window.dispatchEvent(new Event('scroll'));
  document.body.replaceChildren();
  if (originalAnimate) Element.prototype.animate = originalAnimate;
  else Reflect.deleteProperty(Element.prototype, 'animate');
  useGarageStudio.setState({ open: original });
  useAppStore.setState(useAppStore.getInitialState(), true);
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('opens the Garage once while the camera change is covered and releases the overlay', () => {
  enterGarage(trigger);
  expect(open).not.toHaveBeenCalled();
  animate.mock.results[0].value.onfinish();
  expect(open).toHaveBeenCalledOnce();
  animate.mock.results[1].value.onfinish();
  expect(document.querySelector('.garage-entry-light')).toBeNull();
});

it('ignores late animation callbacks if the visitor changes their mind', () => {
  enterGarage(trigger);
  const finish = animate.mock.results[0].value.onfinish;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  finish();
  expect(open).not.toHaveBeenCalled();
  expect(document.querySelector('.garage-entry-light')).toBeNull();
});

it('opens immediately without an overlay for reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  enterGarage(trigger);
  expect(open).toHaveBeenCalledOnce();
  expect(animate).not.toHaveBeenCalled();
});
