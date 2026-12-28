import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 375, height: 667 },
]) {
  const phone = viewport.width < 768;
  const short = viewport.height === 667;
  const device = short ? 'short mobile' : phone ? 'mobile' : 'desktop';
  const poster = short ? 'phone-short' : phone ? 'phone' : 'desktop';
  for (const density of [1, 2]) {
    test.describe(`${device} at ${density}×`, () => {
      test.use({ viewport, deviceScaleFactor: density });
      test('the opening chooses the right Corvette still and framing', async ({ page }) => {
        await page.route('**/assets/Scene-*.js', () => {});
        const posterRequests = new Set<string>();
        page.on('request', (request) => {
          if (request.url().includes('/showroom/corvette/after-hours-'))
            posterRequests.add(request.url());
        });
        let resume!: () => void;
        const gate = new Promise<void>((resolve) => {
          resume = resolve;
        });
        const entry = '**/assets/classic-*.js';
        await page.route(entry, async (route) => {
          await gate;
          await route.continue();
        });
        const initial = page.locator('#home-opening-frame');
        let firstTitle, firstImage, firstSource;
        const title = page.locator('#sec-intro h1');
        const art = page.locator('.opening-poster img');
        try {
          // Prove the entry is blocked before comparing the poster with the hydrated app.
          await Promise.all([
            page.waitForRequest(entry),
            page.goto('/classic/?car=20', { waitUntil: 'commit' }),
          ]);
          await expect(initial).toBeVisible();
          await expect
            .poll(() => art.evaluate((el) => (el as HTMLImageElement).naturalWidth))
            .toBeGreaterThan(0);
          // WebKit can wait for the gated entry module before resolving document.fonts.ready.
          const faces = await title.evaluate(async (element) => {
            const { fontWeight, fontSize, fontFamily } = getComputedStyle(element);
            const fonts = await document.fonts.load(`${fontWeight} ${fontSize} ${fontFamily}`);
            return fonts.length;
          });
          expect(faces).toBeGreaterThan(0);
          firstTitle = await title.boundingBox();
          firstImage = await art.boundingBox();
          firstSource = await art.evaluate((el) => (el as HTMLImageElement).currentSrc);
        } finally {
          resume();
        }
        await expect(initial).toHaveCount(0);
        await expect(title).toBeVisible();
        expect(await title.boundingBox()).toEqual(firstTitle);
        expect(await art.boundingBox()).toEqual(firstImage);
        expect(await art.evaluate((el) => (el as HTMLImageElement).currentSrc)).toBe(firstSource);
        await expect(art).toBeVisible();
        expect([...posterRequests]).toEqual([firstSource]);
        await expect
          .poll(() =>
            art.evaluate((node) => {
              const photo = node as HTMLImageElement;
              return [photo.currentSrc.split('/').pop(), photo.naturalWidth, photo.naturalHeight];
            }),
          )
          .toEqual([
            `after-hours-${poster}${density === 2 ? '@2x' : ''}.webp`,
            viewport.width,
            viewport.height,
          ]);
      });
    });
  }

  const tag = phone ? ' @intro-detail' : '';
  test(`live After Hours Corvette handoff on ${device}${tag}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: phone ? 'reduce' : 'no-preference' });
    await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
    let resume!: () => void;
    const gate = new Promise<void>((resolve) => {
      resume = resolve;
    });
    await page.route('**/models/corvette-opening.glb', async (route) => {
      await gate;
      await route.continue();
    });
    let resumeFloor!: () => void;
    const floorGate = new Promise<void>((resolve) => {
      resumeFloor = resolve;
    });
    await page.route('**/showroom/studio/floor.jpg', async (route) => {
      await floorGate;
      await route.continue();
    });
    try {
      await page.goto('/classic/?car=20', { waitUntil: 'domcontentloaded' });
      const title = page.getByRole('heading', { name: 'Aiden Jang', exact: true });
      await expect(title).toBeVisible();
      const art = page.locator('.opening-poster img');
      await expect(art).toBeVisible({ timeout: 8_000 });
      await expect
        .poll(() => art.evaluate((photo) => (photo as HTMLImageElement).currentSrc))
        .toContain(`/corvette/after-hours-${poster}.webp`);
      const firstPosition = await title.boundingBox();
      await expect(page.locator('.car-choice-status').first()).toContainText(/loading/i);
      resume();
      await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
      await expect(art).toBeVisible();
      resumeFloor();
      await expect(art).toHaveCount(0, { timeout: 60_000 });
      await expect(page.locator('.car-choice-status').first()).toHaveText('');
      expect(await title.boundingBox()).toEqual(firstPosition);
      const opening = page.getByRole('button', { name: 'Pause opening camera' });
      if (phone) {
        await expect(opening).toHaveCount(0);
      } else {
        await expect(opening).toBeVisible();
        await opening.click();
        const work = page.locator('#sec-work');
        await work.evaluate((el) =>
          scrollBy({
            top: el.getBoundingClientRect().top - innerHeight * 0.84,
            behavior: 'instant',
          }),
        );
        const stage = page.locator('.portfolio-scene');
        await expect(stage).toHaveCSS('mask-image', /blob:.*radial-gradient/);
        const matte = await stage.evaluate((el) => getComputedStyle(el).maskImage);
        const pose = await stage.evaluate((el) => getComputedStyle(el).transform);
        await page.evaluate(() => scrollBy({ top: 60, behavior: 'instant' }));
        await expect(stage).not.toHaveCSS('transform', pose);
        await expect(stage).toHaveCSS('mask-image', matte);
        await work.evaluate((section) => section.scrollIntoView());
        await expect(opening).toHaveCount(0);
        await page.getByRole('button', { name: 'Aiden Jang, back to the top' }).click();
        await expect(opening).toBeVisible();
      }
    } finally {
      resume();
      resumeFloor();
    }
  });
}

test('Behind the render switches finishes and returns focus to Garage @garage-detail', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
  await page.goto('/?car=0');
  const garage = page.getByRole('button', { name: 'Enter garage', exact: true }).filter({
    visible: true,
  });
  await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
  await garage.press('Control+k');
  await page.getByRole('combobox').fill('Behind the render');
  await page.getByRole('option', { name: /Behind the render/ }).click();
  const study = page.getByRole('dialog', { name: 'Behind the render' });
  await expect(study.getByRole('button', { name: 'Studio' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await study.getByRole('button', { name: 'Clay' }).click();
  await expect(study.getByRole('button', { name: 'Clay' })).toHaveAttribute('aria-pressed', 'true');
  await study
    .locator('summary')
    .filter({ hasText: /^Behind the render$/ })
    .click();
  await expect(study.getByText(/The floor renders a second view/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(study).toHaveCount(0);
  await expect(garage).toBeFocused();
});

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
]) {
  test(`About keeps the finish study and credits available at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
    await page.goto('/#sec-about', { waitUntil: 'domcontentloaded' });
    const study = page.getByRole('figure', {
      name: 'The F40, from clay to paint.',
    });
    const slider = study.getByRole('slider', { name: 'Ferrari finish' });
    await slider.scrollIntoViewIfNeeded();
    await slider.focus();
    await slider.press('End');
    await expect(slider).toHaveAttribute('aria-valuetext', 'Paint');
    await expect(study.getByRole('link', { name: 'vecarz' })).toHaveCount(0);
    await page.goto('/#sec-contact');
    await page.getByRole('button', { name: '3D model credits' }).click();
    const credits = page.getByRole('dialog', { name: '3D model credits' });
    const closing = credits.getByRole('region', { name: 'Car in the closing frame' });
    await expect(closing).toContainText('by vecarz');
    await expect(closing.getByRole('link', { name: 'CC BY 4.0' })).toBeVisible();
    await expect(credits.locator('.model-credit-detail').first()).toContainText('Ferrari F40');
    await expect(page.getByRole('button', { name: 'Open this shot in Studio' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'How I built the showroom' })).toHaveCount(0);
  });
}
