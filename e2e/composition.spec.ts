import { expect, test } from '@playwright/test';
import { PNG } from 'pngjs';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
  [320, 568],
]) {
  test(`Contact separates its copy and fixed car at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route('**/_vercel/**', (route) =>
      route.fulfill({ body: '', contentType: 'application/javascript' }),
    );
    await page.goto('/?car=20');
    await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
    await page.screenshot({ path: test.info().outputPath(`intro-${width}.png`) });
    if (width !== 320) {
      if (width < 600) await page.getByRole('button', { name: 'Navigation menu' }).click();
      await page
        .getByRole('navigation', { name: 'Portfolio navigation' })
        .getByRole('link', { name: 'Projects', exact: true })
        .click();
      await expect(page.locator('#project-meanwhile h3')).toBeInViewport();
      await page.screenshot({ path: test.info().outputPath(`projects-${width}.png`) });
      await page.evaluate(() => (location.hash = 'f40-study'));
      await expect(
        page.getByRole('heading', { name: 'I built this garage for the cars I love.' }),
      ).toBeInViewport();
      await page.screenshot({ path: test.info().outputPath(`about-${width}.png`) });
    }
    await page.evaluate(() => (location.hash = 'sec-contact'));
    await expect(page.locator('.contact-email-link')).toBeInViewport();
    await expect(page.getByRole('heading', { name: 'Get in touch', exact: true })).toBeVisible();
    await expect(page.locator('body')).toHaveAttribute('data-contact-view', 'visible');
    await expect(async () => {
      const { copy, contact, header, email, copyButton, layoutWidth } = await page.evaluate(() => {
        const box = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect().toJSON();
        return {
          copy: box('.contact-copy-block'),
          contact: box('#sec-contact'),
          header: box('.portfolio-header'),
          email: box('.contact-email-link'),
          copyButton: box('.contact-copy'),
          layoutWidth: document.documentElement.clientWidth,
        };
      });
      if (width >= 900) {
        expect(copy.right).toBeLessThan(layoutWidth / 2);
        expect(copy.top - contact.top).toBeCloseTo(height * 0.29, 0);
      } else {
        expect(email.left).toBeGreaterThan(0);
        expect(email.top - header.bottom).toBeGreaterThanOrEqual(25);
        expect(email.bottom).toBeLessThan(copyButton.top);
        expect(email.right).toBeLessThan(layoutWidth);
        expect(copyButton.left).toBeGreaterThan(0);
        expect(copyButton.right).toBeLessThanOrEqual(layoutWidth);
      }
    }).toPass({ timeout: 5000 });
    const copy = await page.locator('.contact-copy-block').boundingBox();
    const header = await page.locator('.portfolio-header').boundingBox();
    const footer = await page.locator('.contact-footer').boundingBox();
    expect(copy!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
    expect(copy!.y + copy!.height).toBeLessThan(footer!.y);
    await expect(page.getByRole('link', { name: 'me@aidenjang.com' })).toBeInViewport();
    const copyEmail = page.getByRole('button', { name: 'Copy email address' });
    await expect(copyEmail).toBeInViewport();
    const profiles = page.getByRole('navigation', { name: 'Social profiles' });
    const github = profiles.getByRole('link', { name: 'GitHub' });
    const linkedin = profiles.getByRole('link', { name: 'LinkedIn' });
    await expect(github).toBeInViewport({ ratio: 1 });
    await expect(linkedin).toBeInViewport({ ratio: 1 });
    const emailBox = (await page.locator('.contact-email-link').boundingBox())!;
    const profilesBox = (await profiles.boundingBox())!;
    const copyBox = (await copyEmail.boundingBox())!;
    expect(profilesBox.x).toBeGreaterThan(copyBox.x + copyBox.width);
    expect(profilesBox.y).toBeCloseTo(copyBox.y, 0);
    expect(profilesBox.y + profilesBox.height).toBeLessThan(footer!.y);
    expect(profilesBox.x + profilesBox.width).toBeLessThan(width);
    expect(profilesBox.y).toBeGreaterThanOrEqual(emailBox.y + emailBox.height);
    expect(profilesBox.y + profilesBox.height).toBeLessThanOrEqual(footer!.y + footer!.height + 1);
    await expect(
      page.locator('.contact-policy-links').getByRole('link', { name: 'Privacy' }),
    ).toHaveAttribute('href', /\/privacy#legal-cookies-and-analytics$/);
    await expect(
      page.locator('.contact-policy-links').getByRole('link', { name: 'Terms' }),
    ).toHaveCount(0);

    const paint = page.locator('.rear-finish-stage .rear-paint');
    await expect(paint).toHaveCSS('opacity', '1');
    await paint.locator('img').evaluate((image: HTMLImageElement) => image.decode());
    await expect(async () => {
      const copyBounds = (await page.locator('.contact-copy-block').boundingBox())!;
      // Isolate the painted still for capture while preserving its viewport crop and position.
      const pixels = PNG.sync.read(
        await page.screenshot({
          scale: 'css',
          timeout: 5000,
          style: `
            body, body * { visibility: hidden !important; }
            .rear-finish-stage .rear-paint,
            .rear-finish-stage .rear-paint img { visibility: visible !important; }
          `,
        }),
      );
      let outside = 0;
      let carLeft = Infinity;
      let carTop = Infinity;
      for (let y = 0; y < pixels.height; y += 2) {
        for (let x = 0; x < pixels.width; x += 2) {
          const i = (y * pixels.width + x) * 4;
          if (
            pixels.data[i] > 60 &&
            pixels.data[i] > pixels.data[i + 1] * 1.4 &&
            pixels.data[i] > pixels.data[i + 2] * 1.4
          ) {
            carLeft = Math.min(carLeft, x);
            carTop = Math.min(carTop, y);
            if (
              x < copyBounds.x ||
              x > copyBounds.x + copyBounds.width ||
              y < copyBounds.y ||
              y > copyBounds.y + copyBounds.height
            )
              outside++;
          }
        }
      }
      expect(outside, 'the red car remains visible outside the text area').toBeGreaterThan(500);
      if (width >= 900) expect(carLeft).toBeGreaterThan(copyBounds.x + copyBounds.width + 8);
      else expect(carTop).toBeGreaterThan(copyBounds.y + copyBounds.height + 8);
    }).toPass({ timeout: 20_000 });
    await page.screenshot({ path: test.info().outputPath(`contact-${width}.png`) });
    await page.getByRole('link', { name: 'Privacy', exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: /3D model credits/ })).toBeInViewport();
    if (width < 900)
      await expect(page.locator('.portfolio-header')).not.toHaveCSS(
        'background-color',
        'rgba(0, 0, 0, 0)',
      );
    await page.screenshot({ path: test.info().outputPath(`contact-footer-${width}.png`) });
    await copyEmail.focus();
    await page.keyboard.press('Tab');
    await expect(github).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(linkedin).toBeFocused();
    await copyEmail.focus();
    await expect(async () => {
      const focused = await page.getByRole('button', { name: 'Copy email address' }).boundingBox();
      const banner = await page.locator('.portfolio-header').boundingBox();
      expect(focused!.y).toBeGreaterThanOrEqual(banner!.y + banner!.height);
    }).toPass({ timeout: 5000 });
  });
}
