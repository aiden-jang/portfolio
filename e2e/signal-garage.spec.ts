import { expect, test, type Page } from '@playwright/test';

const entry = '/?start=garage';

async function leaveSignal(page: Page) {
  await page.goto(entry);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'Select Porsche 911 GT3 RS' }).click();
  const explore = page.getByRole('link', { name: /Explore Garage/ });
  await expect(explore).toHaveAttribute('href', /\/garage\/\?car=18/);
  await page.evaluate(() => window.scrollBy(0, 26));
  const offset = await page.evaluate(() => scrollY);
  await explore.click();
  await expect(page).toHaveURL(/\/garage\/\?.*car=18/);
  return offset;
}

async function expectReturn(page: Page, offset: number) {
  await expect(page).toHaveURL(entry);
  await expect(page.getByRole('button', { name: 'Select Porsche 911 GT3 RS' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('link', { name: /Explore Garage/ })).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(offset, 0);
}

for (const [width, height] of [
  [390, 844],
  [1366, 768],
]) {
  test('Signal hands off a car and comes back at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const models: string[] = [];
    page.on('request', (r) => {
      if (r.url().endsWith('.glb')) models.push(r.url());
    });
    await page.route('**/models/*.glb', (route) => route.abort());
    const offset = await leaveSignal(page);
    await expect(page.locator('.openingTrack')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Back to portfolio' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Back to portfolio' }).first().click();
    await expectReturn(page, offset);
    expect(models.filter((url) => url.endsWith('ferrari-f120-f40.glb'))).toEqual([]);
    await page.getByRole('link', { name: /Explore Garage/ }).click();
    await expect(page).toHaveURL(/\/garage\//);
    await page.goBack();
    await expectReturn(page, offset);
    await page.goForward();
    await expect(page).toHaveURL(/\/garage\/\?.*car=18/);
    await page.goBack();
    await expectReturn(page, offset);
    expect(errors).toEqual([]);
  });
}

test('the separate Garage preserves lighting, camera and photo tools', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/garage/?car=0&light=blue');
  const garage = page.getByRole('dialog', { name: 'Garage Studio' });
  await expect(garage).toBeVisible();
  await expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 90_000 });
  const lighting = garage.getByRole('group', { name: 'Garage lighting' });
  for (const name of ['Studio', 'After Hours', 'Blue Hour']) {
    const button = lighting.getByRole('button', { name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(lighting.locator('[aria-pressed=true]')).toHaveCount(1);
  }
  await expect(garage.getByRole('button', { name: 'Choose car' })).toBeVisible();
  await garage.getByRole('button', { name: 'Photo', exact: true }).click();
  await expect(garage).toHaveAttribute('data-photo-capture', 'true');
  await page.keyboard.press('Escape');
  await expect(garage).not.toHaveAttribute('data-photo-capture', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('.garage #inspect')).toBeInViewport();
});

test('a phone labels the active light and shows a matching still during loading', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/models/*.glb', (r) => r.abort());
  const frames: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('garage-entry/blue-18-')) frames.push(r.url());
  });
  await page.goto('/garage/?car=18&light=blue');
  const menu = page.getByRole('button', { name: /Blue Hour menu/ });
  await expect(menu).toBeVisible({ timeout: 4500 });
  await expect(page.locator('.garage-arrival-poster img')).toHaveJSProperty('complete', true);
  await expect
    .poll(() =>
      page
        .locator('.garage-arrival-poster img')
        .evaluate((el) => (el as HTMLImageElement).currentSrc),
    )
    .toContain('blue-18-tall');
  expect(frames).toHaveLength(1);
  await menu.click();
  await expect(
    page.getByRole('group', { name: 'Garage lighting' }).getByRole('button', { name: 'Blue Hour' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Retry', exact: true })).toBeVisible();
});

test('keyboard visitors can visit both work chapters without a wheel', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(target, self, args) {
        return args[0].startsWith('webgl') ? null : Reflect.apply(target, self, args);
      },
    });
  });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Skip to selected work' })).toBeFocused({
    timeout: 3000,
  });
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-story="meanwhile"]').first()).toBeFocused();
  // WebKit may skip the external link when tabbing between buttons.
  const next = page.getByRole('button', { name: 'Next project, Iodine' });
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    if (await next.evaluate((button) => button === document.activeElement)) break;
  }
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-story="iodine"]').first()).toBeFocused();
  await page.getByRole('button', { name: 'Previous project, meanwhile' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-story="meanwhile"]').first()).toBeFocused();
});
