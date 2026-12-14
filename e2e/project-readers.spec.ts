import { expect, test } from '@playwright/test';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
]) {
  test.describe('Project notes at ' + width, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 700, isMobile: width < 700 });
    test('Bean’s room keeps the pet interaction and opens the complete app screenshot', async ({
      page,
    }) => {
      await page.goto('/#work/mrrp');
      const reader = page.getByRole('dialog', { name: /mrrp:/ });
      const room = reader.locator('figure[data-project="mrrp"]');
      const inspect = room.getByRole('button', { name: /View full screenshot/ });
      const image = room.locator('.screenshot-image');
      await expect(image).toBeVisible();
      expect((await image.boundingBox())!.width).toBeGreaterThan(
        (await room.boundingBox())!.width * 2,
      );
      await room.getByRole('button', { name: 'Pet Bean' }).click();
      await expect(room.getByRole('status')).toHaveText('mrrp.');
      await inspect.click();
      const viewer = page.getByRole('dialog', { name: 'mrrp screenshot', exact: true });
      await expect(viewer.getByRole('img')).toHaveAttribute('src', '/projects/mrrp-room.jpg');
      await viewer.press('Escape');
      await expect(inspect).toBeFocused();
    });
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
    for (const opening of [
      {
        id: 'platform',
        name: 'Shared sign-in screenshot',
        frames: ['Choose worth in the hub', 'Open worth, already signed in'],
        assets: ['platform-hub', 'platform-app'],
      },
      {
        id: 'wherever',
        name: 'wherever screenshot',
        frames: ['Pizza, mid-swipe', 'Ramen wins, 2 of 2'],
        assets: ['wherever-vote', 'wherever-winner'],
      },
    ]) {
      test(opening.id + ' shows both frames and inspects the chosen one', async ({ page }) => {
        await page.goto('/#work/' + opening.id);
        const reader = page.getByRole('dialog');
        if (opening.id === 'platform') {
          await expect(
            reader.getByRole('heading', { name: 'Shared sign-in', exact: true }),
          ).toBeVisible();
        }
        const frames = opening.frames.map((title) =>
          reader.getByRole('button', { name: 'Inspect screenshot: ' + title, exact: true }),
        );
        for (const frame of frames) await expect(frame.getByRole('img')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const [first, second] = await Promise.all(frames.map((frame) => frame.boundingBox()));
        if (width < 700) expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height - 1);
        else expect(second!.x).toBeGreaterThanOrEqual(first!.x + first!.width - 1);
        if (height >= 800) await expect(frames[1]).toBeInViewport({ ratio: 0.99 });
        if (opening.id === 'wherever') {
          const summary = (await reader.locator('.work-modal-summary').boundingBox())!;
          expect(summary.y).toBeGreaterThanOrEqual(second!.y + second!.height - 1);
          const icon = (await frames[0].locator('svg').boundingBox())!;
          expect(icon.width).toBeLessThanOrEqual(24);
          expect(icon.height).toBeLessThanOrEqual(24);
        }
        for (const [index, trigger] of frames.entries()) {
          await trigger.click();
          const viewer = page.getByRole('dialog', { name: opening.name, exact: true });
          const fullImage = viewer.getByRole('img');
          await expect(fullImage).toHaveAttribute(
            'src',
            '/projects/' + opening.assets[index] + '.webp',
          );
          await expect(fullImage).toHaveAttribute('aria-busy', 'false');
          await expect(fullImage).toBeInViewport({ ratio: 0.99 });
          await expect(viewer.getByText(opening.frames[index]!, { exact: true })).toBeVisible();
          await viewer.getByRole('button', { name: 'Next screenshot', exact: true }).click();
          await expect(fullImage).toHaveAttribute(
            'src',
            '/projects/' + opening.assets[1 - index] + '.webp',
          );
          await viewer.press('Escape');
          await expect(trigger).toBeFocused();
        }
      });
    }
    test('owewell leads with the split receipt and opens the original bill', async ({ page }) => {
      await page.goto('/#work/owewell');
      const reader = page.getByRole('dialog');
      const receipt = reader.getByRole('button', { name: /Inspect full bill.*Alex owes you \$24/ });
      await expect(receipt).toBeInViewport({ ratio: 1 });
      const amount = receipt.getByText('Alex owes you', { exact: true });
      await expect(amount).toBeVisible();
      const bill = (await receipt.boundingBox())!;
      expect((await reader.locator('.work-modal-summary').boundingBox())!.y).toBeGreaterThanOrEqual(
        bill.y + bill.height - 1,
      );
      await receipt.click();
      const viewer = page.getByRole('dialog', { name: 'owewell screenshot' });
      await expect(viewer.getByRole('img')).toHaveAttribute('src', '/projects/owewell.jpg');
      await viewer.press('Escape');
      await expect(receipt).toBeFocused();
    });
    test('worth shows the full verdict and lets visitors rerank the sample', async ({ page }) => {
      await page.goto('/#work/worth');
      const opening = page.getByRole('region', { name: 'Verdict and sample revisit' });
      const verdict = opening.getByRole('button', {
        name: 'Inspect screenshot: Goose Island IPA marked Favorite in worth',
      });
      const image = verdict.getByRole('img');
      await expect(image).toHaveAttribute('aria-busy', 'false');
      const photo = (await image.boundingBox())!,
        frame = (await verdict.boundingBox())!;
      expect(photo.y).toBeGreaterThanOrEqual(frame.y - 1);
      expect(photo.y + photo.height).toBeLessThanOrEqual(frame.y + frame.height + 1);
      const intrinsicRatio = await image.evaluate(
        (node: HTMLImageElement) => node.naturalWidth / node.naturalHeight,
      );
      expect(photo.width / photo.height).toBeCloseTo(intrinsicRatio, 2);
      const summary = (await page
        .getByRole('dialog')
        .locator('.work-modal-summary')
        .boundingBox())!;
      const sample = (await opening.boundingBox())!;
      expect(summary.y).toBeGreaterThanOrEqual(sample.y + sample.height - 1);
      await verdict.click();
      const viewer = page.getByRole('dialog', { name: 'worth screenshot' });
      const fullVerdict = viewer.getByRole('img');
      await expect(fullVerdict).toHaveAttribute('aria-busy', 'false');
      const nativeWidth = await fullVerdict.evaluate((img: HTMLImageElement) => img.naturalWidth);
      await expect
        .poll(async () => (await fullVerdict.boundingBox())!.width)
        .toBeCloseTo(nativeWidth, 0);
      await expect(fullVerdict).toBeInViewport({ ratio: 0.99 });
      await viewer.getByRole('button', { name: 'Zoom in' }).click();
      await expect
        .poll(async () => (await fullVerdict.boundingBox())!.width)
        .toBeGreaterThan(nativeWidth);
      await viewer.getByRole('button', { name: 'Fit image' }).click();
      await expect
        .poll(async () => (await fullVerdict.boundingBox())!.width)
        .toBeCloseTo(nativeWidth, 0);
      await viewer.press('Escape');
      await expect(verdict).toBeFocused();
      const status = opening.getByRole('status');
      await expect(status).toContainText('#4');
      await opening.getByRole('button', { name: 'Revisit and move up' }).click();
      await expect(status).toContainText('#2');
      await expect(status).toContainText('Second visit');
      await opening.getByRole('button', { name: 'Reset example' }).click();
      await expect(status).toContainText('#4');
      await expect(status).not.toContainText('Second visit');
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
          hash === '#work/platform'
            ? page.getByRole('heading', { name: 'Shared sign-in', exact: true })
            : page.locator(hash),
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
  await page.getByRole('button', { name: 'Preview iguess', exact: true }).click();
  const entry = page.getByRole('link', { name: 'Project notes for iguess', exact: true });
  await expect(entry).toBeVisible();
  const titles = page.locator('.index-project-name');
  const names = await titles.evaluateAll((links) =>
    links.map((link) => link.getAttribute('data-work-row')),
  );
  const index = names.indexOf('iguess');
  expect(index).toBe(3);
  await entry.click();
  await expect(page).toHaveURL(/\/cases\/iguess\/$/);
  await expect(page.locator('.pp-next')).toHaveAttribute('href', '/cases/mrrp/');
  await page.locator('.pp-next').press('Enter');
  await expect(page).toHaveURL(/\/cases\/mrrp\/$/);
  await page.locator('.pp-nav a').click();
  await expect(entry).toBeFocused();

  await page.goto('/#project-iguess');
  const quickNotes = page.getByRole('button', { name: 'Project notes for iguess', exact: true });
  await quickNotes.click();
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
  await expect(quickNotes).toBeFocused();
});
