import { expect, test, type Page } from '@playwright/test';
import { softwareSceneTest as play } from './softwareSceneTest';

function navShade(page: Page) {
  return page.locator('.siteNav').evaluate((nav) => getComputedStyle(nav, '::before').opacity);
}

play('the header clears over Contact and returns when leaving the waterfront', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => localStorage.setItem('signal.motion', 'off'));
  await page.goto('/');
  const film = page.locator('#film');
  await expect(film).toHaveClass(/ready/, { timeout: 90_000 });
  await page.mouse.move(400, 340);
  await expect(page.getByRole('button', { name: /^(Pause|Resume) motion$/ })).toHaveCount(0);
  await page.locator('.siteNav .aj').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.siteNav [data-go="work"]')).toBeFocused();
  await expect(page.locator('.open .controls button')).toHaveCount(2);
  const hero = page.locator('.open');
  const shot = await hero.getAttribute('data-angle');
  await expect(hero).not.toHaveAttribute('data-angle', shot!);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const waterfront = page.locator('#finale');
  await expect(waterfront).toHaveAttribute('data-waterfront', 'playing', { timeout: 60_000 });
  await expect(page.locator('.siteNav [data-go="contact"]')).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect.poll(() => navShade(page)).toBe('0');
  await expect(page.locator('.end .controls button')).toHaveCount(1);
  await page.locator('.last').evaluate((el) => el.scrollIntoView());
  await expect.poll(() => navShade(page)).toBe('1');
  await expect(waterfront).not.toHaveAttribute('data-waterfront');
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => navShade(page)).toBe('0');
  await expect(hero).not.toHaveAttribute('data-angle', (await hero.getAttribute('data-angle'))!);
});

test.describe('touch navigation', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the menu follows system motion and Contact stays transparent with a still', async ({
    page,
  }) => {
    const models: string[] = [];
    page.on('request', (request) => {
      if (request.url().endsWith('.glb')) models.push(request.url());
    });
    await page.goto('/#contact');
    const link = page.locator('.siteNav [data-go="contact"]');
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect.poll(() => navShade(page)).toBe('0');
    await page.locator('.menuKey').tap();
    await expect(page.locator('#menu')).toBeVisible();
    await expect(page.getByRole('switch', { name: 'Motion' })).toHaveCount(0);
    await expect(page.locator('#menu [data-resume]')).toBeVisible();
    await page.locator('#menu [data-go="work"]').tap();
    await expect(page.locator('#menu')).toBeHidden();
    await expect.poll(() => navShade(page)).toBe('1');
    const work = page.locator('.siteNav [data-go="work"]');
    await expect(work).toHaveAttribute('aria-current', 'location');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.locator('.menuKey').tap();
    await expect(page.getByRole('switch', { name: 'Motion' })).toHaveCount(0);
    await page.locator('.menuClose').tap();
    await expect(page.locator('#menu')).toBeHidden();
    await expect(work).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('.works')).toHaveJSProperty('inert', false);
    expect(models).toEqual([]);
  });
});
