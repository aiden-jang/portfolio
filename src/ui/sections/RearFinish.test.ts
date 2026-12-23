// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { createFinishArt, framePath } from './rear-finish-art';
import { lightFinish } from './rear-finish-light';
import { RearFinish } from './RearFinish';

let cleanup: (() => void) | undefined;
afterEach(() => {
  cleanup?.();
  cleanup = undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup(reduced: boolean) {
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', (query: string) =>
    Object.assign(new EventTarget(), { matches: reduced && query.includes('reduced-motion') }),
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private report: (entries: Partial<IntersectionObserverEntry>[]) => void) {}
      observe() {
        this.report([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );
  let measure: () => void;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(onResize: () => void) {
        measure = onResize;
      }
      observe() {}
      disconnect() {}
    },
  );
  const requests: string[] = [];
  vi.stubGlobal(
    'Image',
    class {
      set src(path: string) {
        requests.push(path);
      }
      decode() {
        return Promise.reject(new Error('Image unavailable'));
      }
    },
  );

  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  cleanup = () => {
    act(() => root.unmount());
    host.remove();
  };
  act(() => root.render(createElement(RearFinish)));
  const lane = host.querySelector<HTMLElement>('.scroll-film-track')!;
  const slider = host.querySelector('input')!;
  const contact = host.querySelector<HTMLElement>('#sec-contact')!;
  const link = contact.querySelector('a')!;
  let scroll = 0;
  const distance = 700;
  const move = vi.fn(({ top }: ScrollToOptions) => {
    scroll = top!;
    dispatchEvent(new Event('scroll'));
  });
  vi.stubGlobal('scrollTo', move);
  Object.defineProperty(lane, 'offsetHeight', { value: reduced ? 0 : distance });
  lane.getBoundingClientRect = () => new DOMRect(0, -scroll);
  contact.getBoundingClientRect = () => new DOMRect(0, (reduced ? innerHeight : distance) - scroll);
  measure!();
  vi.advanceTimersByTime(20);
  function scrub(value: number) {
    slider.value = String(value);
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    vi.advanceTimersByTime(20);
  }
  return { slider, link, requests, move, distance, scrub };
}

it('keeps manual finish available without loading a movie or scrolling in reduced motion', () => {
  const { slider, requests, move, scrub } = setup(true);
  slider.focus();
  scrub(40);
  expect(slider.getAttribute('aria-valuetext')).toBe('40% paint');
  scrub(100);
  expect(slider.getAttribute('aria-valuetext')).toBe('Paint');
  expect(document.activeElement).toBe(slider);
  expect(move).not.toHaveBeenCalled();
  expect(requests).toEqual([]);
});

it('defers the middle frames, preserves scrub values, and hands focus back on reverse scroll', () => {
  const { slider, link, requests, move, distance, scrub } = setup(false);
  expect(requests).toHaveLength(0);
  slider.focus();
  scrub(37);
  expect(slider.value).toBe('37');
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.length).toBeLessThan(4);
  move({ top: distance * 0.79 });
  vi.advanceTimersByTime(20);
  expect(slider.value).toBe('100');
  expect(document.activeElement).toBe(link);
  move({ top: distance * 0.3 });
  vi.advanceTimersByTime(20);
  expect(document.activeElement).toBe(slider);
});

it('decodes one frame ahead and only repaints for the current pair', async () => {
  const pending = new Map<string, () => void>();
  vi.stubGlobal(
    'Image',
    class {
      src = '';
      decode() {
        return new Promise<void>((resolve) => pending.set(this.src, resolve));
      }
    },
  );
  const stage = document.createElement('div');
  stage.innerHTML =
    '<canvas></canvas><div class="rear-clay"><img></div><div class="rear-paint"><img></div>';
  const redraw = vi.fn();
  const art = createFinishArt(stage, redraw);
  const path = (n: number) => framePath('desktop', n);
  art.draw('desktop', 0.3, 0.21);
  expect([...pending.keys()]).toEqual([path(2), path(3), path(4)]);
  art.draw('desktop', 0.5, 0.71);
  pending.get(path(2))!();
  await Promise.resolve();
  expect(redraw).not.toHaveBeenCalled();
  pending.get(path(8))!();
  await Promise.resolve();
  expect(redraw).toHaveBeenCalledOnce();
  art.draw('desktop', 0.45, 0.56);
  expect(pending.has(path(5))).toBe(true);
  art.dispose();
  pending.get(path(5))!();
  await Promise.resolve();
  expect(redraw).toHaveBeenCalledOnce();
});

it('settles the zoom before the address fades in and keeps the slider available at full paint', () => {
  const { slider, link, move, distance, scrub } = setup(false);
  const stage = document.querySelector<HTMLElement>('.rear-finish-stage')!;
  const contact = document.getElementById('sec-contact')!;
  const at = (p: number) => {
    move({ top: distance * p });
    vi.advanceTimersByTime(20);
  };
  at(0.52);
  const zoom = stage.style.getPropertyValue('--finish-zoom');
  at(0.72);
  expect(stage.style.getPropertyValue('--finish-zoom')).toBe(zoom);
  expect(contact.hasAttribute('data-show-email')).toBe(true);
  slider.focus();
  scrub(100);
  expect(document.activeElement).toBe(slider);
  at(0.85);
  expect(contact.style.getPropertyValue('--finish-email')).toBe('1');
  expect(document.activeElement).toBe(link);
});

it('keeps a reverse scroll past the Ferrari study intact while allowing keyboard entry', () => {
  const { link, slider, move, distance } = setup(false);
  const lane = slider.closest<HTMLElement>('.scroll-film-track')!;
  const finale = lane.closest<HTMLElement>('.rear-finish')!;
  const reveal = vi.fn();
  lane.scrollIntoView = reveal;
  move({ top: distance });
  vi.advanceTimersByTime(20);
  link.focus();
  expect(document.activeElement).toBe(link);
  finale.setAttribute('data-before-worth-cut', '');
  move({ top: -400 });
  vi.advanceTimersByTime(20);
  expect(reveal).not.toHaveBeenCalled();
  expect(document.activeElement).not.toBe(slider);
  slider.focus();
  expect(reveal).toHaveBeenCalledOnce();
});

it('groups social profiles with email while retaining credits and privacy in the footer', () => {
  const { link } = setup(true);
  const section = link.closest('section')!;
  const actions = section.querySelector('.contact-email-actions')!;
  expect([...actions.querySelectorAll('a,button')].map((item) => item.textContent?.trim())).toEqual(
    ['me@aidenjang.com', 'Copy email', 'GitHub ↗', 'LinkedIn ↗'],
  );
  expect(section.querySelector('footer')?.querySelectorAll('button,a')).toHaveLength(2);
});

it('bridges one missing blend and continues the sweep during a fast scrub', () => {
  const stage = document.createElement('div');
  stage.innerHTML =
    '<canvas></canvas><div class="rear-clay"><img></div><div class="rear-paint"><img></div>';
  vi.stubGlobal(
    'Image',
    class {
      decode() {
        return new Promise(() => {});
      }
    },
  );
  const paint = stage.querySelector('.rear-paint img')!;
  Object.defineProperties(paint, { naturalWidth: { value: 1440 }, naturalHeight: { value: 900 } });
  const canvas = stage.querySelector('canvas')!;
  const draw = vi.fn();
  const ctx = new Proxy(
    { canvas },
    {
      get: (obj, key) =>
        key === 'canvas'
          ? obj.canvas
          : key === 'createLinearGradient' || key === 'createRadialGradient'
            ? () => ({ addColorStop: vi.fn() })
            : draw,
    },
  );
  Object.defineProperty(canvas, 'getContext', { value: () => ctx });
  const art = createFinishArt(stage, vi.fn());
  art.draw('desktop', 0, 0);
  expect([canvas.width, canvas.height]).toEqual([1440, 900]);
  expect(draw).not.toHaveBeenCalled();
  expect(art.draw('desktop', 0.94, 1)).toBe(true);
  draw.mockClear();
  expect(art.draw('desktop', 0.43, 0.43)).toBe(true);
  expect(draw).not.toHaveBeenCalled();
  // A fast scrub can outrun several pairs. The light must keep moving over the stills.
  expect(art.draw('desktop', 0.38, 0.32)).toBe(true);
  expect(draw).toHaveBeenCalled();
  expect(art.draw('phone', 0.43, 0.43)).toBeFalsy();
  art.dispose();
});

it('skips the transparent side of the finish without cutting into the diagonal sweep', () => {
  const painted = new Image();
  const drawImage = vi.fn();
  const ctx = new Proxy(
    { canvas: { width: 1440, height: 900 }, drawImage },
    {
      get: (obj, key) => Reflect.get(obj, key) ?? (() => ({ addColorStop: vi.fn() })),
    },
  );
  lightFinish(
    ctx as unknown as CanvasRenderingContext2D,
    'desktop',
    painted,
    () => undefined,
    1,
    0.1,
    0.2,
  );
  const [image, x, y, width, height] = drawImage.mock.calls[0];
  expect(image).toBe(painted);
  expect([x, y, height]).toEqual([0, 0, 900]);
  // At 10% travel the fading edge hits the top row just past x=935.
  expect(width).toBeGreaterThanOrEqual(936);
  expect(width).toBeLessThan(950);
});
