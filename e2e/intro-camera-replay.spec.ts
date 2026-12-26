import { expect, test, type Page } from '@playwright/test';
import { softwareSceneTest as replay } from './softwareSceneTest';

async function openIntro(page: Page, width: number, path = '/?car=20') {
  await page.setViewportSize({ width, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
  // Hold the unrelated globe poster so its own scene cannot start during replay checks.
  await page.route('**/projects/atlas-globe-*.webp', () => {});
  await page.goto(path, { waitUntil: 'domcontentloaded' });
}

async function timedStep<T>(name: string, timeout: number, action: () => Promise<T>) {
  return test.step(
    name,
    async () => {
      const start = performance.now();
      try {
        return await action();
      } finally {
        console.log(
          `Desktop Intro replay: ${name} took ${Math.round(performance.now() - start)} ms`,
        );
      }
    },
    { timeout },
  );
}

replay(
  'Desktop Intro drag interrupts and restarts the opening camera at 1440px',
  async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'The desktop WebKit replay covers the drag inline.');
    const camera = page.locator('.opening-loop-control');
    const playing = page.getByRole('button', { name: 'Pause opening camera' });
    const restart = page.getByRole('button', { name: 'Restart camera' });

    const position = await timedStep('Open Intro and wait for playback', 120_000, async () => {
      await openIntro(page, 1440);
      await expect(playing).toBeVisible({ timeout: 60_000 });
      return camera.boundingBox();
    });

    await timedStep('Drag the Corvette', 60_000, async () => {
      await page.mouse.move(720, 450);
      await page.mouse.down();
      await page.mouse.move(774, 450);
      await page.mouse.up();
      await expect(restart).toBeEnabled();
      expect(await camera.boundingBox()).toEqual(position);
    });

    const introUrl = page.url();
    await timedStep('Click Restart camera', 35_000, async () => {
      // Replay happens in place. Wait for playback directly instead of a navigation round trip.
      await restart.click({ timeout: 30_000, noWaitAfter: true });
    });
    await timedStep('Wait for opening playback after restart', 25_000, async () => {
      await expect(playing).toBeVisible({ timeout: 20_000 });
      expect(page.url()).toBe(introUrl);
    });
  },
);

for (const width of [1440, 390]) {
  replay(
    `Intro, brand and one camera control replay the camera at ${width}px`,
    { tag: '@intro-detail' },
    async ({ page, browserName }) => {
      await openIntro(page, width);

      const camera = page.locator('.opening-loop-control');
      const playing = page.getByRole('button', { name: 'Pause opening camera' });
      const paused = page.getByRole('button', { name: 'Resume opening camera' });
      const restart = page.getByRole('button', { name: 'Restart camera' });
      const dock = page.locator(width < 768 ? '#mobile-bar' : '#desktop-dock');
      const homepage = page.getByRole('button', { name: 'Aiden Jang, back to the top' });
      const selectIntro = () => homepage.click();
      await expect(playing).toBeVisible({ timeout: 60_000 });
      if (width === 390) {
        // Track software-renderer timing separately from physical device performance.
        const timing = await page.evaluate(async () => {
          const next = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
          const start = await next();
          let last = start;
          const intervals: number[] = [];
          do {
            const now = await next();
            intervals.push(now - last);
            last = now;
          } while (last - start < 2000);
          intervals.sort((a, b) => a - b);
          return {
            sampleMs: Math.round(last - start),
            frames: intervals.length,
            medianMs: Math.round(intervals[Math.floor(intervals.length / 2)]),
            p95Ms: Math.round(intervals[Math.ceil(intervals.length * 0.95) - 1]),
          };
        });
        console.log('Phone opening frame intervals', browserName, JSON.stringify(timing));
      }
      expect(
        await page
          .locator('#sec-work')
          .evaluate((section) => section.getBoundingClientRect().top - innerHeight),
      ).toBeGreaterThanOrEqual(-1);
      await expect(dock).toHaveCSS('opacity', '1');
      await expect(dock.getByRole('button', { name: 'Reset view', exact: true })).toHaveCount(0);
      const dockPadding = await dock.locator('.car-controls-row').evaluate((row) => {
        const bounds = row.getBoundingClientRect();
        const x = bounds.x + bounds.width / 2;
        const y = bounds.y + 2;
        return { x, y, isPadding: document.elementFromPoint(x, y) === row };
      });
      expect(dockPadding.isPadding).toBe(true);
      if (width < 768) {
        const row = dock.locator('.car-controls-row');
        const touch = {
          pointerType: 'touch',
          pointerId: 9,
          isPrimary: true,
          bubbles: true,
          clientX: dockPadding.x,
          clientY: dockPadding.y,
        };
        await row.dispatchEvent('pointerdown', touch);
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
        await row.dispatchEvent('pointerup', touch);
      } else {
        await page.mouse.move(dockPadding.x, dockPadding.y);
        await page.mouse.down();
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
        await page.mouse.up();
      }
      await expect(playing).toBeEnabled();
      const position = await camera.boundingBox();
      await playing.click();
      await expect(paused).toBeVisible();
      expect(await camera.boundingBox()).toEqual(position);
      await paused.press('Enter');
      await expect(playing).toBeFocused();

      await page.locator('#sec-work').evaluate((section) => section.scrollIntoView());
      await expect(camera).toBeHidden();
      await selectIntro();
      await expect(playing).toBeVisible();
      await playing.click();
      await homepage.click();
      await expect(playing).toBeVisible();

      if (width !== 1440 || browserName !== 'chromium') {
        await page.mouse.move(width / 2, 450);
        await page.mouse.down();
        await page.mouse.move(width / 2 + 54, 450, { steps: 4 });
        await page.mouse.up();
        await expect(restart).toBeEnabled();
        expect(await camera.boundingBox()).toEqual(position);
        await restart.click();
        await expect(playing).toBeVisible();
      }
    },
  );

  replay(
    `Intro camera control follows car loading, scrolling and reduced motion at ${width}px`,
    { tag: '@intro-detail' },
    async ({ page }) => {
      await openIntro(page, width, '/#sec-intro');
      const camera = page.locator('.opening-loop-control');
      const playing = page.getByRole('button', { name: 'Pause opening camera' });
      const restart = page.getByRole('button', { name: 'Restart camera' });
      const dock = page.locator(width < 768 ? '#mobile-bar' : '#desktop-dock');
      const homepage = page.getByRole('button', { name: 'Aiden Jang, back to the top' });
      await expect(playing).toBeVisible({ timeout: 60_000 });
      let finishLoad!: () => void;
      const loading = new Promise<void>((resolve) => {
        finishLoad = resolve;
      });
      await page.route('**/models/mazda-mx5-na.glb', async (route) => {
        await loading;
        await route.continue();
      });
      try {
        await dock.getByRole('button', { name: /Browse cars\./ }).click();
        await page
          .getByRole('dialog', { name: 'Pick your ride.' })
          .getByRole('button', { name: 'Show Mazda MX-5 Miata, NA' })
          .click();
        await expect(restart).toBeDisabled();
      } finally {
        finishLoad();
      }
      await expect(playing).toBeEnabled({ timeout: 60_000 });
      // The picker restores focus to the dock, which stays opaque for keyboard use.
      await page.locator('main').evaluate((main) => main.focus({ preventScroll: true }));
      for (const offset of [20, 940]) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), offset);
        await expect(playing).toHaveCount(0);
        if (offset === 20) {
          await page.waitForFunction(
            (id) => {
              const dock = document.getElementById(id);
              return dock && Number(getComputedStyle(dock).opacity) < 1;
            },
            width < 768 ? 'mobile-bar' : 'desktop-dock',
            { timeout: 20_000 },
          );
          // The counter-moving title must not pull the page past the requested position.
          await page.evaluate(async () => {
            for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
          });
          expect(await page.evaluate(() => scrollY)).toBeCloseTo(offset, 0);
        } else await expect(dock).toBeHidden();
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await expect(playing).toBeVisible();
        await expect(dock).toHaveCSS('opacity', '1');
      }

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(camera).toBeHidden();
      await page.mouse.move(width / 2, 450);
      await page.mouse.down();
      await page.mouse.move(width / 2 + 54, 450, { steps: 4 });
      await page.mouse.up();
      const restore = page.getByRole('button', { name: 'Restore default view' });
      await restore.press('Enter');
      await expect(restore).toBeFocused();
      await dock.getByRole('button', { name: 'Studio', exact: true }).focus();
      await expect(camera).toBeHidden();
      await homepage.click();
      await expect(camera).toBeHidden();
    },
  );
}
