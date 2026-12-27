import { expect, test } from '@playwright/test';

for (const width of [1440, 390, 320]) {
  test(`engineering examples preserve their work index origin at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
    await page.emulateMedia({ reducedMotion: width === 320 ? 'reduce' : 'no-preference' });
    await page.goto('/work/#experience');
    const row = page.locator('.experience-outcome[href="/cases/sales-pricing/"]');
    await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await row.focus();
    const top = (await row.boundingBox())!.y;
    await row.press('Enter');
    const demo = page.locator('#demo');
    const checkFit = async () => {
      const bounds = await demo.locator('.case-example').evaluate((el) => ({
        overflow: el.scrollWidth - el.clientWidth,
        right: el.getBoundingClientRect().right,
        left: el.getBoundingClientRect().left,
      }));
      expect(bounds.overflow).toBeLessThanOrEqual(1);
      expect(bounds.left).toBeGreaterThanOrEqual(0);
      expect(bounds.right).toBeLessThanOrEqual(width);
    };
    await demo.getByRole('button', { name: 'CPM' }).click();
    await expect(demo.locator('output')).toHaveText('$960');
    await checkFit();
    const next = page.locator('.creative-case-next a');
    await next.click();
    await demo.getByRole('button', { name: 'Request fresh URL' }).click();
    await demo.getByRole('button', { name: 'Retry upload' }).click();
    await expect(demo.getByRole('img')).toHaveAccessibleName(
      /Preview ready.*Existing ad still live/,
    );
    await checkFit();
    await next.click();
    await demo.getByRole('button', { name: '09:45' }).click();
    await expect(demo.locator('code b')).toHaveText('active');
    await checkFit();
    await page.locator('.creative-case-footer').getByRole('link', { name: 'Work index' }).click();
    await expect(row).toBeFocused();
    await expect.poll(async () => Math.abs((await row.boundingBox())!.y - top)).toBeLessThan(2);
  });
}

test('returning to a phone preview keeps keyboard focus on screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/#experience');
  await page.getByRole('button', { name: 'Previous preview' }).click();
  const preview = page.locator('.engineering-preview');
  await expect(preview).toHaveAttribute('href', '/cases/native-ads/');
  await preview.press('Enter');
  await page.locator('.creative-case-nav').getByRole('link', { name: 'Work index' }).click();
  await expect(preview).toBeFocused();
  await expect(preview).toBeInViewport();
  await expect(preview).toHaveAttribute('href', '/cases/native-ads/');
});

test('the Playwright demo stays interactive after the desktop Work transition', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/work/#experience');
  const row = page.locator('.experience-outcome[href="/cases/playwright/"]');
  await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await row.press('Enter');
  const demo = page.locator('#demo');
  await demo.getByRole('button', { name: 'Repair test' }).click();
  await expect(demo.getByText('Test passed', { exact: true })).toBeVisible();
  await page.locator('.creative-case-nav').getByRole('link', { name: 'Work index' }).click();
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
});
