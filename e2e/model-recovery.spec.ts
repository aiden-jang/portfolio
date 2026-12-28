import { expect, test } from '@playwright/test';
import { PNG } from 'pngjs';

test('a direct Contact link shows the fixed F40 without requesting its model', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/models/ferrari-f120-f40.glb')) requests.push(request.url());
  });
  await page.goto('/#sec-contact', { waitUntil: 'domcontentloaded' });
  const poster = page.locator('.rear-paint img');
  await expect(page.locator('body')).toHaveAttribute('data-contact-view', 'visible');
  await expect.poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(390);
  await expect(page.locator('.car-loading-progress')).toBeHidden();
  await page.getByRole('link', { name: /me@aidenjang.com/ }).click({ trial: true });
  await expect(poster).toBeVisible();
  expect(requests).toEqual([]);
});

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
]) {
  test(`the fixed F40 holds without a model download at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', {
        value: { effectiveType: '4g', saveData: false },
      });
    });
    const modelRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().endsWith('.glb')) modelRequests.push(new URL(request.url()).pathname);
    });
    await page.goto('/classic/?car=20', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.opening-poster img')).toHaveCount(0, { timeout: 60_000 });
    expect(modelRequests).toContain('/models/corvette-opening.glb');
    expect(modelRequests).not.toContain('/models/ferrari-f120-f40.glb');
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    const track = page.locator('.scroll-film-track');
    const contact = page.locator('#sec-contact');
    const position = (offset: number) =>
      contact.evaluate((el, distance) => {
        scrollBy({ top: el.getBoundingClientRect().top - distance, behavior: 'instant' });
      }, offset);
    const outline = async () => {
      // Scroll progress can reach 100% before the lazy photograph and its lighting layer are ready.
      await page.locator('.rear-paint img').evaluate((img: HTMLImageElement) => img.decode());
      await expect(page.locator('.rear-finish')).toHaveAttribute('data-frames-ready', '');
      const image = PNG.sync.read(await page.screenshot());
      const bounds = [width, height, 0, 0];
      for (let y = Math.floor(height * 0.25); y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          const i = (image.width * y + x) * 4;
          const [r, g, b] = image.data.subarray(i, i + 3);
          if (r < 130 || r < g * 1.9 || r < b * 1.7) continue;
          bounds[0] = Math.min(x, bounds[0]);
          bounds[1] = Math.min(y, bounds[1]);
          bounds[2] = Math.max(x, bounds[2]);
          bounds[3] = Math.max(y, bounds[3]);
        }
      }
      expect(bounds[2] - bounds[0]).toBeGreaterThan(width * 0.32);
      return bounds;
    };
    await track.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect
      .poll(() => track.evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
      .toBeLessThan(2);
    await track.evaluate((el) => {
      const travel =
        (el as HTMLElement).offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight;
      scrollBy({ top: el.getBoundingClientRect().top + travel * 0.83, behavior: 'instant' });
    });
    await expect(page.locator('.rear-finish')).toHaveAttribute('data-finish', '1');
    const held = await outline();
    await position(0);
    await expect(page.locator('.rear-finish')).toHaveAttribute('data-finish', '1');
    await expect(contact.getByRole('link', { name: /me@aidenjang.com/ })).toBeInViewport();
    const after = await outline();
    expect(Math.max(...held.map((edge, axis) => Math.abs(edge - after[axis])))).toBeLessThanOrEqual(
      2,
    );

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await track.scrollIntoViewIfNeeded();
    await track.getByRole('slider').fill('100');
    await expect(track.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Paint');
    await expect(page.locator('.rear-paint')).toHaveCSS('opacity', '1');
    expect(modelRequests).not.toContain('/models/mercedes-benz-w198-300-sl.glb');
    expect(modelRequests).not.toContain('/models/ferrari-f120-f40.glb');
  });
}

test('a failed car download preserves the portfolio and can retry the original model', async ({
  page,
}) => {
  let requests = 0;
  await page.route('**/models/ferrari-f120-f40.glb', (route) => {
    requests++;
    return requests === 1 ? route.fulfill({ status: 503, body: 'Unavailable' }) : route.continue();
  });
  await page.goto('/?car=0');
  const notice = page.getByRole('alert').filter({ hasText: /Couldn.t load Ferrari F40/ });
  await expect(notice).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('#sec-intro')).toBeVisible();
  await notice.getByRole('button', { name: 'Retry car', exact: true }).click();
  await expect(notice).toHaveCount(0);
  await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
  expect(requests).toBe(2);
  await expect(
    page.getByRole('button', { name: /Browse cars. Ferrari F40/ }).filter({ visible: true }),
  ).toBeEnabled();
});
