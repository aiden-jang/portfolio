import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });

test('the settled car stays in front of the stationary title on a short desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1380, height: 614 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
  await page.goto('/?car=20');
  const title = page.getByRole('heading', { name: 'Aiden Jang', exact: true });
  await expect(title).toBeVisible();
  const before = await title.boundingBox();
  await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
  const overlap = page.locator('.car-type-overlap');
  await expect(page.locator('.opening-poster img')).toHaveCount(0, { timeout: 60_000 });
  // The wide wordmark clears the parked car without allocating a matte.
  await expect(overlap).toHaveCount(0);
  expect(before!.width).toBeGreaterThan(1380 * 0.6);
  expect(before!.y + before!.height).toBeLessThan(614 * 0.3);
  expect(await title.boundingBox()).toEqual(before);

  // Exercise both sides of the occlusion boundary without relying on font metrics.
  // Only move the lettering. The actual camera, model and silhouette pass stay live.
  await page.addStyleTag({
    content: '@media (max-width: 1200px) { #sec-intro h1 { translate: 0 35vh; } }',
  });
  await page.setViewportSize({ width: 1140, height: 614 });
  const narrow = await title.boundingBox();
  await expect(overlap).toHaveCount(1);
  await expect(overlap).toBeVisible();
  expect(await title.boundingBox()).toEqual(narrow);
  const painted = await overlap.evaluate((layer: HTMLCanvasElement) => {
    const pixels = layer.getContext('2d')!.getImageData(0, 0, layer.width, layer.height).data;
    return pixels.some((value, i) => i % 4 === 3 && value > 0);
  });
  expect(painted).toBe(true);

  await page.setViewportSize({ width: 1380, height: 614 });
  await expect(overlap).toBeHidden();
  await expect(overlap).toHaveCount(1);
  expect(await title.boundingBox()).toEqual(before);

  await page.evaluate(() => (location.hash = 'sec-experience'));
  await expect(overlap).toHaveCount(0);
});
