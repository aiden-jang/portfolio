import { expect, test } from '@playwright/test';

test('the F40 stays visible as the taillight comes into focus', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1404, height: 703 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  if (browserName === 'webkit') {
    // Simulate desktop Safari losing the multisampled color image before the lens pass.
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype;
      const blit = gl.blitFramebuffer;
      gl.blitFramebuffer = function (...args) {
        if (this.canvas instanceof HTMLCanvasElement && this.canvas.matches('.imageSurface'))
          return;
        blit.apply(this, args);
      };
    });
  }
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const film = page.locator('#film');
  await expect(film).toHaveClass(/ready/, { timeout: 90000 });
  await page.locator('.works').evaluate((el) => scrollTo(0, (el as HTMLElement).offsetTop * 0.155));
  await expect(film).toHaveAttribute('data-distance', /\d/);
  const lit = await page
    .locator('.film canvas.ready')
    .last()
    .evaluate((surface) => {
      const thumb = document.createElement('canvas');
      thumb.width = 60;
      thumb.height = 30;
      const ctx = thumb.getContext('2d')!;
      ctx.drawImage(surface as HTMLCanvasElement, 0, 0, thumb.width, thumb.height);
      const pixels = ctx.getImageData(0, 0, thumb.width, thumb.height).data;
      let count = 0;
      for (let i = 0; i < pixels.length; i += 4)
        if (Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) > 24) count++;
      return count / (thumb.width * thumb.height);
    });
  expect(lit).toBeGreaterThan(0.1);
});

test('phone keeps the Garage out of the globe reveal until Work lands', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#film')).toHaveClass(/ready/, { timeout: 90_000 });
  const work = page.locator('.works');
  const nav = page.locator('.siteNav');
  const garage = page.locator('#finale');
  await work.evaluate((el) => scrollTo(0, (el as HTMLElement).offsetTop * 0.92));
  await expect(work).toHaveJSProperty('inert', false);
  await expect(nav).toHaveClass(/filming/);
  await expect(garage).not.toHaveClass(/ready/);
  await work.evaluate((el) => scrollTo(0, (el as HTMLElement).offsetTop));
  await expect(nav).not.toHaveClass(/filming/);
  await expect(garage).toHaveClass(/ready/, { timeout: 60_000 });
});

test('mobile action arrows keep their direction without emoji characters', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const links = page.locator(
    '.controls [data-go=work], [data-resume], .detailLinks > *, #inspect, .social a, .end [data-go=home]',
  );
  await expect(page.locator('.social a')).toHaveCount(2);
  const labels = await links.allTextContents();
  expect(labels.join(' ')).not.toMatch(/[↗↑↓]/);
  await expect(page.getByRole('button', { name: 'Selected work', exact: true })).toBeVisible();
  await expect(page.locator('.controls [data-go=work] [aria-hidden=true]')).toBeVisible();
  await expect(page.locator('.social a [aria-hidden=true]')).toHaveCount(2);
});
