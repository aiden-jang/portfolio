import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cancelCarHint, hintGarageCar } from './warmCars';

const fetchModel = vi.fn(async () => new Response('model'));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('navigator', { connection: { effectiveType: '4g' } });
  vi.stubGlobal('document', { hidden: false });
  vi.stubGlobal('fetch', fetchModel);
});

afterEach(() => {
  cancelCarHint();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('only warms a car after deliberate interest and never fetches its neighbors', async () => {
  hintGarageCar(20);
  await vi.advanceTimersByTimeAsync(150);
  hintGarageCar(10);
  await vi.advanceTimersByTimeAsync(1000);
  expect(fetchModel).toHaveBeenCalledTimes(1);
  expect(fetchModel).toHaveBeenCalledWith(
    '/models/mazda-mx5-na.glb',
    expect.objectContaining({ priority: 'low' }),
  );
});

it('cancels the pending download when the visitor leaves the control', async () => {
  hintGarageCar(1);
  cancelCarHint();
  await vi.advanceTimersByTimeAsync(1000);
  expect(fetchModel).not.toHaveBeenCalled();
});

it('leaves large models on demand on unknown, limited or metered connections', async () => {
  for (const connection of [
    undefined,
    { effectiveType: '3g' },
    { effectiveType: '4g', saveData: true },
  ]) {
    vi.stubGlobal('navigator', { connection });
    hintGarageCar(18);
    await vi.advanceTimersByTimeAsync(1000);
    expect(fetchModel).not.toHaveBeenCalled();
  }
});
