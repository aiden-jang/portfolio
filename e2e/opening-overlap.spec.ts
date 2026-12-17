import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });

test('the settled car stays in front of the stationary title on a short desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1380, height: 614 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
  await page.goto('/');
  const title = page.getByRole('heading', { name: 'Aiden Jang', exact: true });
  const before = await title.boundingBox();
  await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
  const overlap = page.locator('.car-type-overlap');
  // The stationary roof clears the lettering on a wide screen.
  await expect(overlap).toHaveCount(1);
  await expect(overlap).toBeHidden();
  expect(await title.boundingBox()).toEqual(before);

  // Narrowing the same short viewport brings the roof across the signature.
  await page.setViewportSize({ width: 1140, height: 614 });
  const narrow = await title.boundingBox();
  await expect(overlap).toBeVisible();
  expect(await title.boundingBox()).toEqual(narrow);
  const painted = await overlap.evaluate((layer: HTMLCanvasElement) => {
    const pixels = layer.getContext('2d')!.getImageData(0, 0, layer.width, layer.height).data;
    return pixels.some((value, i) => i % 4 === 3 && value > 0);
  });
  expect(painted).toBe(true);

  await page.evaluate(() => (location.hash = 'sec-experience'));
  await expect(overlap).toHaveCount(0);
});
