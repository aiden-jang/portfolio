import { expect, test } from '@playwright/test';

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
