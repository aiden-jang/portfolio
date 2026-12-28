import { expect, test } from '@playwright/test';

// Keep desktop framing without competing with video capture for GPU readbacks.
test.use({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'no-preference',
  deviceScaleFactor: 0.5,
  trace: { mode: 'retain-on-failure', screenshots: false },
});

test('the desktop opening orbit overlaps a stationary intro title', async ({ page }) => {
  await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
  // The globe prepares offscreen. Its separate WebGL scene can starve the car in headless CI.
  await page.route('**/projects/globe-geography.bin.gz', (route) => route.abort());
  let releaseModel!: () => void;
  const modelGate = new Promise<void>((resolve) => {
    releaseModel = resolve;
  });
  await page.route('**/models/corvette-opening.glb', async (route) => {
    await modelGate;
    await route.continue();
  });
  await page.goto('/classic/?car=20', { waitUntil: 'domcontentloaded' });
  const intro = page.getByRole('heading', { name: 'Aiden Jang', exact: true });
  const before = await intro.boundingBox();
  releaseModel();
  expect(before).not.toBeNull();
  await expect(page.getByRole('button', { name: 'Pause opening camera' })).toBeVisible({
    timeout: 60_000,
  });

  const during = await page.waitForFunction(
    () => {
      const heading = document.querySelector('#sec-intro h1');
      const layer = document.querySelector<HTMLCanvasElement>('.car-type-overlap:not([hidden])');
      if (!heading || !layer) return;
      const mask = layer.getContext('2d')!.getImageData(0, 0, layer.width, layer.height);
      if (!mask.data.some((value, index) => index % 4 === 3 && value > 0)) return;
      const { x, y } = heading.getBoundingClientRect();
      return { x, y };
    },
    undefined,
    { timeout: 90_000 },
  );
  const position = await during.jsonValue();
  expect(position?.x).toBeCloseTo(before!.x, 0);
  expect(position?.y).toBeCloseTo(before!.y, 0);
});
