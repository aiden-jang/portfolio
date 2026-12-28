import { expect, test, type Page } from '@playwright/test';

async function captureStill(page: Page, path: string) {
  try {
    await page.screenshot({ path });
  } catch (error) {
    // Chromium can lose the surface during a compositor swap. Retry only that capture.
    if (!(error instanceof Error && error.message.includes('Unable to capture screenshot')))
      throw error;
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await page.screenshot({ path });
  }
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test('Dusk at ' + width + 'px stays usable without motion', async ({ page }, info) => {
    const models: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('.glb')) models.push(r.url());
    });
    await page.setViewportSize({ width, height });
    await page.goto('/classic/?utm_source=portfolio');
    const hero = page.locator('#home');
    await expect(hero.getByRole('heading', { name: 'Aiden Jang' })).toBeVisible();
    await expect(hero.getByRole('button', { name: 'Play F40 film' })).toBeVisible();
    const still = hero.locator('img');
    await expect
      .poll(() => still.evaluate((img) => (img as HTMLImageElement).naturalWidth))
      .toBe(width < 500 ? 720 : 1600);
    await still.evaluate(async (img: HTMLImageElement) => {
      await Promise.all([document.fonts.ready, img.decode()]);
    });
    await captureStill(page, info.outputPath('opening.jpg'));
    await expect(hero.getByRole('link', { name: 'Garage' })).toHaveAttribute('href', '/?car=0');
    await hero.getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Selected work' })).toBeInViewport();
    for (const name of ['Meanwhile', 'Iodine']) {
      await expect(page.getByRole('link', { name: new RegExp(name) })).toHaveAttribute(
        'href',
        '/cases/' + name.toLowerCase() + '/',
      );
    }
    await captureStill(page, info.outputPath('work.jpg'));
    await page.goto('/classic/#contact');
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
    await page.getByRole('link', { name: 'Back to top' }).click();
    await expect(hero).toBeInViewport();
    expect(models).toEqual([]);
  });
}

test('failed scene loading leaves the poster and contact usable', async ({ page }) => {
  await page.route('**/ferrari-f120-f40.glb', (route) => route.abort());
  await page.goto('/classic/');
  const hero = page.locator('#home');
  await hero.getByRole('button', { name: 'Play F40 film' }).click();
  await expect(hero.getByRole('button')).toHaveCount(0);
  await expect(hero.locator('canvas')).toBeHidden();
  await expect(hero.locator('img')).toBeVisible();
  await hero.getByRole('link', { name: 'Contact' }).click();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('the F40 runs all six shots and settles on the rooftop', async ({
  page,
  browserName,
}, info) => {
  if (browserName === 'webkit') {
    const supported = await page.evaluate(
      () => !!document.createElement('canvas').getContext('webgl2'),
    );
    test.skip(!supported, 'WebGL2 is unavailable in this WebKit build');
  }
  await page.setViewportSize({ width: 800, height: 500 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.text().includes('THREE.WebGLProgram')) errors.push(m.text());
  });
  // Advance one frame per cut even on machines using software rendering.
  const time = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 60000));
  await page.goto('/classic/');
  const hero = page.locator('#home');
  await expect(hero.locator('canvas')).toBeVisible({ timeout: 60000 });
  await hero.getByRole('button', { name: 'Pause F40 film' }).click();
  await expect(hero.getByRole('button', { name: 'Play F40 film' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('playing.jpg') });
  await hero.getByRole('button').click();
  await page.clock.fastForward(32);
  for (const [shot, delay] of [
    [1, 3200],
    [2, 1500],
    [3, 2100],
    [4, 1800],
    [5, 1800],
  ]) {
    await page.clock.fastForward(delay);
    await expect(hero).toHaveAttribute('data-shot', String(shot));
    if (shot === 4) {
      await page.screenshot({ path: info.outputPath('lamp.jpg') });
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(hero.locator('canvas:visible')).toHaveAttribute('width', '390');
      // Let the resized drawing surface present a frame before capturing it.
      await page.clock.fastForward(64);
      const redLens = await hero.locator('canvas:visible').evaluate((element) => {
        const canvas = element as HTMLCanvasElement;
        const pixel = canvas.getContext('2d')!.getImageData(195, 658, 1, 1).data;
        return pixel[0] - pixel[2];
      });
      expect(redLens).toBeGreaterThan(60);
      await page.screenshot({ path: info.outputPath('lamp-phone.jpg') });
    }
    if (shot === 5) {
      await page.clock.fastForward(64);
      await page.screenshot({ path: info.outputPath('water-phone.jpg') });
    }
  }
  await page.clock.fastForward(2000);
  await expect(hero.getByRole('button', { name: 'Replay F40 film' })).toBeVisible();
  await expect(hero).toHaveAttribute('data-shot', '0');
  await page.reload();
  await expect(hero.locator('canvas')).toBeVisible({ timeout: 60000 });
  await page.clock.fastForward(32);
  await page.clock.fastForward(8600);
  await expect(hero).toHaveAttribute('data-shot', '4');
  await expect(hero.locator('img')).toBeHidden();
  await page.screenshot({ path: info.outputPath('portrait-start.jpg') });
  expect(errors).toEqual([]);
});
