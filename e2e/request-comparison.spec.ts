import { expect, test } from '@playwright/test';

for (const width of [1440, 390, 320]) {
  test('request preview, comparison and return at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 668 : 900 });
    await page.emulateMedia({ reducedMotion: width === 1440 ? 'no-preference' : 'reduce' });
    await page.goto('/cases/meanwhile/?agency=EMSC');
    const next = page.locator('.request-preview a');
    await expect(next.locator('canvas')).toHaveAttribute('data-drawn', '');
    const copy = await next.locator('.request-preview-copy').boundingBox();
    const art = await next.locator('.request-preview-art').boundingBox();
    expect(copy!.width).toBeGreaterThan(width > 760 ? 400 : width - 50);
    expect(copy!.x + copy!.width).toBeLessThanOrEqual(width);
    if (width > 760) expect(copy!.x + copy!.width).toBeLessThan(art!.x);
    else expect(art!.y + art!.height).toBeLessThan(copy!.y);
    await next.focus();
    await next.press('Enter');
    await expect(page).toHaveURL(/\/cases\/request-batching\/$/);
    await expect(page.locator('main h1')).toBeFocused();
    const toggle = page.getByRole('button', { name: 'Batch the requests' });
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.request-transfer')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.locator('[data-request]')).toHaveCount(120);
    await toggle.press('Enter');
    await expect(page.getByText('1 batched request', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Separate the requests' }).click();
    await expect(toggle).toBeVisible();
    await page
      .locator('.creative-case-nav')
      .getByRole('link', { name: 'Meanwhile', exact: true })
      .click();
    await expect(page).toHaveURL(/meanwhile\/\?agency=EMSC$/);
    await expect(next).toBeFocused();
    await expect(next).toBeInViewport();
    await page.goForward();
    await expect(
      page.getByRole('button', { name: 'Batch the requests', exact: true }),
    ).toBeVisible();
  });
}
