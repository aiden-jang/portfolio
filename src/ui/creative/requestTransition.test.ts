// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { animateRequests } from './requestTransition';

const source = new DOMRect(60, 70, 300, 120);
let draw: FrameRequestCallback;
const fillRect = vi.fn();

beforeEach(() => {
  document.body.innerHTML =
    '<section class="batch-case-opening"><svg class="waterfall-trace"></svg></section>';
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(10, 330, 360, 100),
  );
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn((callback: FrameRequestCallback) => {
      draw = callback;
      return 1;
    }),
  );
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const canvas: { getContext(type: '2d'): CanvasRenderingContext2D | null } =
    HTMLCanvasElement.prototype;
  vi.spyOn(canvas, 'getContext').mockReturnValue({
    scale: vi.fn(),
    fillRect,
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
  } as unknown as CanvasRenderingContext2D);
});

afterEach(() => {
  window.dispatchEvent(new Event('resize'));
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  fillRect.mockClear();
});

it('moves requests onto the visible chart without covering the headline', () => {
  animateRequests(source);
  expect(document.querySelector('.request-transfer')).toBeTruthy();
  draw(performance.now() + 350);
  expect(fillRect).not.toHaveBeenCalled();
  draw(performance.now() + 800);
  expect(document.querySelector('.request-transfer')).toBeNull();
});

it('reveals the settled chart immediately when the reader interrupts the transfer', () => {
  animateRequests(source);
  expect(document.querySelector('.request-transfer')).toBeTruthy();
  document.dispatchEvent(new Event('pointerdown'));
  expect(document.querySelector('.request-transfer')).toBeNull();
  expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
});

it('leaves the chart ready for reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  expect(animateRequests(source)).toBeUndefined();
  expect(requestAnimationFrame).not.toHaveBeenCalled();
});
