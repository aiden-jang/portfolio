import { expect, test } from '@playwright/test';

test('desktop motion appears on intent and pauses both scenes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('#film')).toHaveClass(/ready/, { timeout: 90_000 });
  await expect(page.locator('.open .controls button')).toHaveCount(2);
  const button = page.locator('.siteNav .motionAction');
  await expect(button).toHaveAccessibleName('Pause motion');
  await expect(button).toHaveCSS('opacity', '0');
  await page.mouse.move(400, 340);
  await expect(button).toHaveCSS('opacity', '1');
  await expect(button).toHaveCSS('opacity', '0');
  await page.locator('.siteNav .aj').focus();
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('opacity', '1');
  await page.keyboard.press('Space');
  await expect(button).toHaveAccessibleName('Resume motion');
  const hero = page.locator('.open');
  const shot = await hero.getAttribute('data-angle');
  // Hold for longer than the longest shot.
  await page.waitForTimeout(2500);
  await expect(hero).toHaveAttribute('data-angle', shot!);
  await expect(button).toHaveCSS('opacity', '1');
  await page.keyboard.press('Tab');
  await expect(button).toHaveCSS('opacity', '0');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const waterfront = page.locator('#finale');
  await expect(waterfront).toHaveAttribute('data-waterfront', 'paused', { timeout: 60_000 });
  await expect(page.locator('.end .controls button')).toHaveCount(1);
  await page.mouse.move(500, 360);
  await button.click();
  await expect(waterfront).toHaveAttribute('data-waterfront', 'playing');
  await expect(button).toHaveAccessibleName('Pause motion');
  await page.evaluate(() => scrollTo(0, 0));
  await expect(hero).not.toHaveAttribute('data-angle', shot!);
});

test.describe('touch motion preference', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('Menu remembers Motion and respects system changes without starting the film', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const models: string[] = [];
    page.on('request', (request) => {
      if (request.url().endsWith('.glb')) models.push(request.url());
    });
    await page.goto('/?start=work');
    const menu = page.locator('.menuKey');
    const motion = page.getByRole('switch', { name: 'Motion' });
    await menu.tap();
    await expect(motion).toBeChecked();
    await motion.tap();
    await expect(motion).not.toBeChecked();
    await page.reload();
    await menu.tap();
    await expect(motion).not.toBeChecked();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(motion).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(motion).toBeVisible();
    await expect(motion).not.toBeChecked();
    await motion.tap();
    await expect(motion).toBeChecked();
    await page.locator('.menuClose').tap();
    await expect(page.locator('#menu')).toBeHidden();
    expect(models).toEqual([]);
  });
});
