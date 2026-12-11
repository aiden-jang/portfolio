import { expect, test } from '@playwright/test';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
]) {
  test.describe('Project notes at ' + width, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 700, isMobile: width < 700 });
    test('the iguess round leads the notes and opens the full game screenshot', async ({
      page,
    }) => {
      await page.goto('/#work/iguess');
      const reader = page.getByRole('dialog', { name: /iguess:/ });
      const sketch = reader.getByRole('button', { name: 'Inspect screenshot: iguess case study' });
      const reply = reader.getByText('“I’m going with square.”', { exact: true });
      await expect(sketch).toHaveAccessibleDescription('Your word is turnstile');
      await expect(sketch.getByRole('img')).toHaveAttribute(
        'src',
        '/projects/iguess-turnstile.webp',
      );
      await expect(reader.getByText('dogbot’s guess', { exact: true })).toBeVisible();
      await expect(reply).toBeInViewport();
      const drawing = (await sketch.boundingBox())!;
      const quote = (await reply.boundingBox())!;
      const summary = (await reader.locator('.work-modal-summary').boundingBox())!;
      if (width < 700) expect(quote.y).toBeGreaterThanOrEqual(drawing.y + drawing.height - 1);
      else expect(quote.x).toBeGreaterThanOrEqual(drawing.x + drawing.width - 1);
      expect(summary.y).toBeGreaterThanOrEqual(
        Math.max(quote.y + quote.height, drawing.y + drawing.height) - 1,
      );

      await sketch.click();
      const viewer = page.getByRole('dialog', { name: 'iguess screenshot', exact: true });
      await expect(viewer.getByRole('img')).toHaveAttribute('src', '/projects/iguess.jpg');
      await viewer.press('Escape');
      await expect(sketch).toBeFocused();
    });
    test('both sign-in screenshots, tools and captions fit their panel', async ({ page }) => {
      await page.goto('/#work/platform');
      const pair = page.locator('.work-story .preview-sequence');
      for (const title of ['Choose an app', 'Already signed in']) {
        await pair.getByRole('button', { name: title, exact: true }).click();
        const panel = (await pair.boundingBox())!;
        const stage = (await pair.locator('.preview-sequence-stage').boundingBox())!;
        const tools = (await pair.locator('.preview-sequence-tools').boundingBox())!;
        const caption = (await pair.locator('figcaption').boundingBox())!;
        expect(tools.y).toBeGreaterThanOrEqual(stage.y + stage.height - 1);
        expect(caption.y + caption.height).toBeLessThanOrEqual(panel.y + panel.height + 1);
        const inspect = pair.getByRole('button', { name: 'Inspect screenshot: ' + title });
        const button = (await inspect.boundingBox())!;
        expect(button.x + button.width).toBeLessThanOrEqual(panel.x + panel.width + 1);
        await inspect.click();
        await page.locator('dialog[open]').press('Escape');
        await expect(inspect).toBeFocused();
      }
      await page.goto('/#work/wherever');
      const trigger = page.locator('.story-image-trigger').first();
      const icon = (await trigger.locator('svg').boundingBox())!;
      expect(icon.width).toBeLessThanOrEqual(24);
      expect(icon.height).toBeLessThanOrEqual(24);
    });
    test('Garage holds the selected car still until the first rendered frame', async ({ page }) => {
      let resume!: () => void;
      const hold = new Promise<void>((resolve) => {
        resume = resolve;
      });
      const modelRequest = page.waitForRequest('**/models/*.glb');
      await page.route('**/models/*.glb', async (route) => {
        await hold;
        await route.continue();
      });
      try {
        await page.goto('/?garage=studio&car=20&paint=original&light=night', {
          waitUntil: 'domcontentloaded',
        });
        await modelRequest;
        const studio = page.locator('.garage-studio'),
          still = studio.locator('.garage-arrival-poster img');
        const size = width >= 768 ? 'desktop' : height < 700 ? 'short' : 'phone';
        await expect(studio).toHaveAttribute('data-ready', 'false');
        await expect(still).toBeVisible();
        await expect
          .poll(() =>
            still.evaluate((image) => {
              const img = image as HTMLImageElement;
              return img.complete && img.naturalWidth > 0 ? new URL(img.currentSrc).pathname : '';
            }),
          )
          .toBe('/showroom/garage-entry/night-' + size + '.webp');
        resume();
        await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 90_000 });
        await expect(still).toHaveCount(0);
      } finally {
        resume();
      }
    });
    test('opening a reading link fetches the car only when returning to Intro', async ({
      page,
    }) => {
      const files: string[] = [];
      await page.route('**/models/*.glb', (route) => {
        files.push(new URL(route.request().url()).pathname);
        return route.abort();
      });
      for (const hash of ['#work/platform', '#project-bloomnote']) {
        await page.goto('/' + hash);
        await expect(
          page.locator(hash === '#work/platform' ? '.work-story' : hash),
        ).toBeInViewport();
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('.portfolio-scene')).toHaveCount(0);
        await expect(page.locator('.car-choice-status')).toHaveCount(0);
        expect(files).toEqual([]);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await expect.poll(() => files).toContain('/models/corvette-opening.glb');
    });
  });
}

test('the project footer follows the title links in the Work index', async ({ page }) => {
  await page.goto('/work/#projects-heading');
  const entry = page.getByRole('link', { name: 'iguess — Project notes', exact: true });
  await expect(entry).toBeVisible();
  const titles = page.locator('.index-project-name');
  const names = await titles.evaluateAll((links) =>
    links.map((link) => link.getAttribute('data-work-row')),
  );
  const index = names.indexOf('iguess');
  expect(index).toBe(3);
  await entry.click();

  const previous = page.getByRole('link', {
    name: 'Previous project: ' + names[index - 1],
    exact: true,
  });
  const next = page.getByRole('link', { name: 'Next project: ' + names[index + 1], exact: true });
  await expect(previous).toHaveText('bloomnote');
  await expect(next).toHaveText('mrrp');
  await expect(page.getByText('4 / 9', { exact: true })).toBeVisible();
  await expect(next).toHaveAttribute('href', '/#work/mrrp');
  await next.press('Enter');
  await expect(page).toHaveURL(/#work\/mrrp$/);
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/#work\/iguess$/);
  await previous.click();
  await expect(page).toHaveURL(/#work\/bloomnote$/);
  await page.keyboard.press('Escape');
  await expect(entry).toBeFocused();
});
