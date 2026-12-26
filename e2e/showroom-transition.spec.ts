import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

function scrollTo(page: Page, top: number) {
  return page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
  [375, 568],
]) {
  test.describe(`showroom motion at ${width} × ${height}`, () => {
    test.use({
      viewport: { width, height },
      hasTouch: width < 768,
      reducedMotion: 'no-preference',
    });

    test('the globe cuts over the showroom and Contact shows its own fixed frame', async ({
      page,
    }) => {
      // The browser checks the stage's CSS opacity without continuously drawing the 3D scene.
      await page.addInitScript(() => {
        Object.defineProperty(document, 'hidden', { get: () => true });
      });
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      await page.goto('/?car=20');
      await page.evaluate(() => document.fonts.ready);
      const dockSelector = width < 768 ? '#mobile-bar' : '#desktop-dock';
      const dock = page.locator(dockSelector);
      const stage = page.locator('.portfolio-scene');
      const contact = page.locator('#sec-contact');
      const root = page.locator('html');
      const work = page.locator('#sec-work');
      // WebKit can shift the section as the opening clears. Sample only after
      // the requested position holds through two consecutive painted frames.
      const placeWork = async (fraction: number) => {
        await expect
          .poll(() =>
            work.evaluate(async (section, target) => {
              const offset = () => section.getBoundingClientRect().top - target;
              const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
              const delta = offset();
              if (Math.abs(delta) > 1) scrollBy({ top: delta, behavior: 'instant' });
              await frame();
              const first = Math.abs(offset());
              await frame();
              return Math.max(first, Math.abs(offset()));
            }, height * fraction),
          )
          .toBeLessThanOrEqual(1);
      };

      // This pass checks an already-rendered car underneath the cut.
      await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 90_000 });
      await expect(dock).toBeVisible();
      await expect(dock).toHaveCSS('opacity', '1');
      await placeWork(0.755);
      await expect(root).toHaveAttribute('data-showroom-handoff', '');
      await expect(root).not.toHaveAttribute('data-before-globe-cut');
      await expect
        .poll(() =>
          page.evaluate(() =>
            Boolean(
              document
                .elementFromPoint(innerWidth / 2, innerHeight * 0.65)
                ?.closest('#project-meanwhile'),
            ),
          ),
        )
        .toBe(true);
      const globe = page.locator('#project-meanwhile');
      const title = globe.getByRole('heading', { name: 'meanwhile.', exact: true });
      await expect(title).toBeInViewport();
      const headerEdge = await page.getByRole('banner').first().boundingBox();
      if (headerEdge)
        expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(headerEdge.height - 2);
      await expect(stage).toHaveCSS('opacity', '1');

      await expect(root).toHaveAttribute('data-opening-rise', 'car');
      await expect(stage).toHaveCSS('pointer-events', 'none');
      await expect(stage).toHaveCSS('mask-image', /radial-gradient/);
      await expect(stage).toHaveCSS('clip-path', 'none');
      const frame = globe.locator('.preview-thumbnail');
      // A later layout can change the untransformed thumbnail width. Compare each
      // painted frame with its own layout box, before and during the settle.
      const scale = () =>
        frame.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return {
            ratio: rect.width / parseFloat(style.width),
            transform: new DOMMatrixReadOnly(style.transform).a,
          };
        });
      await expect.poll(async () => (await scale()).transform).toBeCloseTo(1.34, 2);
      const rising = await scale();
      expect(rising.transform).toBeCloseTo(1.34, 2);
      expect(rising.ratio).toBeCloseTo(1.34, 2);
      await placeWork(0.68);
      await expect.poll(async () => (await scale()).transform).toBeLessThan(1.34);
      const settling = await scale();
      expect(settling.transform).toBeGreaterThan(1);
      expect(settling.ratio).toBeCloseTo(settling.transform, 2);

      await work.evaluate((section) => {
        scrollBy({ top: section.getBoundingClientRect().top + 3, behavior: 'instant' });
      });
      await expect(root).not.toHaveAttribute('data-showroom-handoff');
      await expect(root).not.toHaveAttribute('data-opening-rise');
      await expect.poll(async () => (await scale()).ratio).toBeCloseTo(1, 2);
      await expect(dock).toBeHidden();
      await scrollTo(page, 0);
      await expect(dock).toBeVisible();
      await expect(dock).toHaveCSS('opacity', '1');

      const contactTop = await contact.evaluate((el) => scrollY + el.getBoundingClientRect().top);
      await scrollTo(page, contactTop);
      await expect(page.locator('body')).toHaveAttribute('data-contact-view', 'visible');
      await expect(root).not.toHaveAttribute('data-showroom-handoff');
      await expect(stage).toHaveCSS('opacity', '1');
      await expect(page.getByRole('link', { name: /me@aidenjang.com/ })).toBeInViewport();

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await placeWork(0.755);
      await expect(root).not.toHaveAttribute('data-showroom-handoff');
      await expect(root).not.toHaveAttribute('data-opening-rise');
      await expect(stage).toHaveCSS('translate', 'none');
      await scrollTo(page, 58);
      await expect(dock).toHaveCSS('opacity', '1');
      await expect(stage).toHaveCSS('opacity', '1');
    });
  });
}
