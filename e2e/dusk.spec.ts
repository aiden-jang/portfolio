import { expect, test } from '@playwright/test';
import { softwareSceneTest as play } from './softwareSceneTest';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test('retired landing links open Signal at ' + width + 'px without motion', async ({ page }) => {
    const files: string[] = [];
    page.on('request', (r) => {
      if (/\.glb$|\/dusk\/(roof|water)-/.test(r.url())) files.push(r.url());
    });
    await page.setViewportSize({ width, height });
    const home = page.locator('.identity h1');
    await page.goto('/classic/?utm_source=portfolio');
    await expect(page).toHaveURL('/?utm_source=portfolio');
    await expect(home).toHaveText('Aiden Jang');
    await expect(page.locator('.state')).toHaveText('Reduced motion');
    await page.locator('.open .controls [data-go=work]').click();
    await expect(page.locator('#meanTitle')).toBeInViewport();
    await page.goto('/classic/index.html#selected-work');
    await expect(page.locator('#meanTitle')).toBeInViewport();
    await page.goto('/classic#contact');
    await expect(page.locator('.email')).toBeInViewport();
    await page.locator('.end [data-go=home]').click();
    await expect(home).toBeInViewport();
    expect(files).toEqual([]);
  });
}

test('saved scene and story links survive retirement of the old landing page', async ({ page }) => {
  await page.goto('/classic/?story=iodine&edit=restored');
  await expect(page).toHaveURL('/cases/iodine/?edit=restored');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What happens after Undo?');
  await page.goto('/classic/?car=20&light=studio');
  await expect(page).toHaveURL(/\/saved\/\?car=20&light=studio/);
  await expect(page.getByRole('button', { name: /Browse cars\./ }).first()).toBeVisible();
});

test('a failed scene still leaves the current opening and contact usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/ferrari-f120-f40.glb', (route) => route.abort());
  await page.goto('/classic/');
  await expect(page.locator('.open')).toHaveClass(/unavailable/);
  await expect(page.locator('.identity h1')).toBeInViewport();
  await page.locator('.siteNav nav [data-go=contact]').click();
  await expect(page.locator('.email')).toBeInViewport();
});

play('a former landing bookmark plays all six current shots and loops', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 500 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.text().includes('THREE.WebGLProgram')) errors.push(m.text());
  });
  await page.goto('/classic/');
  await expect(page.locator('#film')).toHaveClass(/ready/, { timeout: 90_000 });
  for (const angle of ['lights', 'overhead', 'front', 'wing', 'taillight', 'rooftop']) {
    await expect(page.locator('.open')).toHaveAttribute('data-angle', angle, { timeout: 60_000 });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#film')).toBeVisible();
  expect(errors).toEqual([]);
});
