import { afterEach, expect, it, vi } from 'vitest';
import { garageDownloadSignal, trackGarageDownloads } from './standalone';

afterEach(() => vi.unstubAllGlobals());

it('stops active and late Garage downloads until a cached visit resumes', () => {
  const page = new EventTarget();
  vi.stubGlobal('window', page);
  const resume = vi.fn();
  trackGarageDownloads(resume);
  page.dispatchEvent(new Event('pageshow'));
  expect(resume).not.toHaveBeenCalled();

  const car = new AbortController();
  const request = garageDownloadSignal(car.signal);
  expect(request.aborted).toBe(false);
  page.dispatchEvent(new Event('beforeunload'));
  expect(request.aborted).toBe(true);
  expect(garageDownloadSignal(car.signal).aborted).toBe(true);
  page.dispatchEvent(new Event('pagehide'));
  page.dispatchEvent(new Event('pageshow'));
  expect(resume).toHaveBeenCalledOnce();

  const next = garageDownloadSignal(car.signal);
  expect(next.aborted).toBe(false);
  car.abort();
  expect(next.aborted).toBe(true);
});
