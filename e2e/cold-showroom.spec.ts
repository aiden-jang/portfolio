import { expect, test } from '@playwright/test';
import { softwareSceneTest } from './softwareSceneTest';

test('a late showroom import waits for a return to the Corvette', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  let resume!: () => void;
  const held = new Promise<void>((resolve) => (resume = resolve));
  const sceneRequest = page.waitForRequest(/\/Scene-[\w-]+\.js$/);
  await page.route(/\/Scene-[\w-]+\.js$/, async (route) => {
    await held;
    await route.continue();
  });
  let modelRequests = 0;
  await page.route('**/models/corvette-opening.glb', (route) => {
    modelRequests++;
    return route.abort();
  });
  try {
    await page.goto('/?car=20', { waitUntil: 'domcontentloaded' });
    const chunk = await sceneRequest;
    await page.locator('#sec-work').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('html')).not.toHaveAttribute('data-before-globe-cut');
    resume();
    await page.evaluate(async (url) => {
      await import(url);
      for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame);
    }, chunk.url());
    await expect(page.locator('.portfolio-scene canvas')).toHaveCount(0);
    expect(modelRequests).toBe(0);

    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(page.locator('.opening-poster img')).toBeVisible();
    await expect.poll(() => modelRequests).toBe(1);
  } finally {
    resume();
  }
});

for (const width of [390, 1440]) {
  softwareSceneTest(
    `Garage survives a missing controls bundle and retries the requested car at ${width}px`,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      let release!: () => void;
      const delay = new Promise<void>((resolve) => (release = resolve));
      const bundle = /\/GarageStudio-[\w-]+\.js(?:\?.*)?$/;
      const diagnostics: string[] = [];
      page.on('pageerror', (error) => diagnostics.push(error.message));
      page.on('response', (response) => {
        if (bundle.test(response.url()) || response.request().isNavigationRequest())
          diagnostics.push(response.status() + ' ' + response.url());
      });
      page.on('console', (message) => {
        if (message.type() === 'warning' || message.type() === 'error')
          diagnostics.push(message.text().slice(0, 200));
      });
      await page.route(bundle, async (route) => {
        await delay;
        await route.fulfill({ status: 404, contentType: 'text/javascript', body: '' });
      });
      const requested = page.waitForRequest(bundle);
      try {
        await page.goto('/?garage=studio&car=0&light=blue', { waitUntil: 'domcontentloaded' });
        await requested;
        await expect(page.getByText('Loading Garage…', { exact: true })).toBeVisible();
      } finally {
        release();
      }
      const notice = page.getByRole('dialog', { name: 'Garage', exact: true });
      await expect(notice.getByRole('alert')).toContainText('Garage');
      await expect(notice.getByRole('button', { name: 'Back to portfolio' })).toBeFocused();
      await page.unroute(bundle);
      // On desktop, keep the original asset unavailable even in the new document.
      if (width === 1440)
        await page.route(/\/GarageStudio-[\w-]+\.js$/, (route) =>
          route.fulfill({ status: 404, contentType: 'text/javascript', body: '' }),
        );
      await page.keyboard.press('Escape');
      await expect(notice).toHaveCount(0);
      const open = page
        .getByRole('button', { name: 'Enter garage', exact: true })
        .filter({ visible: true });
      await expect(open).toBeFocused();
      await open.click();
      const navigation = page.waitForRequest(
        (request) =>
          request.isNavigationRequest() &&
          new URL(request.url()).searchParams.get('garage') === 'studio',
      );
      await notice.getByRole('button', { name: 'Retry Garage' }).click();
      await navigation;
      const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
      try {
        await expect(studio).toBeVisible({ timeout: 60_000 });
      } catch (error) {
        console.error(
          diagnostics,
          page.url(),
          await page
            .locator('body')
            .innerText({ timeout: 2000 })
            .then((text) => text.slice(0, 300)),
        );
        throw error;
      }
      await expect(page).toHaveURL(
        (url) => url.searchParams.get('car') === '0' && url.searchParams.get('light') === 'blue',
      );
      await studio.getByRole('button', { name: 'Back to portfolio' }).click();
      await expect(open).toBeFocused();
    },
  );
}
