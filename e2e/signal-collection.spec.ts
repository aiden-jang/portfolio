import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test('the former Work page opens the Signal collection at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/work/');
    const panel = page.getByRole('dialog', { name: 'All projects' });
    await expect(page).toHaveURL('/#projects');
    await expect(panel).toBeVisible();
    await expect(panel.locator('.index-project')).toHaveCount(9);
    await panel.getByRole('button', { name: 'Close' }).click();
    await expect(panel).toBeHidden();
    await expect(page.locator('.indexLink')).toBeInViewport();
    await page.locator('.indexLink').click();
    await page.goBack();
    await expect(panel).toBeHidden();
    await page.goForward();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.indexLink')).toBeFocused();
  });
  test('Signal Experience owns every engineering case at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/work/#experience');
    await expect(page).toHaveURL('/#experience');
    const open = page.getByRole('button', { name: 'Engineering work', exact: true });
    await expect(open).toBeInViewport();
    await open.click();
    const panel = page.getByRole('dialog', { name: 'Engineering work' });
    await expect(panel.locator('a.experience-outcome')).toHaveCount(10);
    await expect(page).toHaveURL('/#engineering');
    await panel.getByRole('button', { name: 'Projects', exact: true }).click();
    await expect(page).toHaveURL('/#projects');
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await expect(page).toHaveURL('/#experience');
    await expect(open).toBeInViewport();
  });
}
test('legacy Work anchors preserve an individual engineering case and a playable demo', async ({
  page,
}) => {
  await page.goto('/work/#row-agentic-ai-playwright-framework');
  await expect(page.locator('[data-work-row="agentic-ai-playwright-framework"]')).toBeFocused();
  await expect(page).toHaveURL('/#engineering/agentic-ai-playwright-framework');
  await page.goto('/work/#project-wherever');
  await expect(page).toHaveURL('/#projects/wherever');
  await expect(page.locator('.cover-demo')).toHaveAttribute(
    'href',
    '/work/dinner/#project-wherever',
  );
  await expect(page.locator('.cover-demo')).toBeInViewport();
});

test('the animated collection keeps the project transition active in both directions', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#engineering');
  const row = page.locator('[data-work-row="request-batching"]');
  await row.click();
  await expect(page.locator('.all-work')).toHaveAttribute('href', '/#engineering/request-batching');
  await page.locator('.all-work').click();
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
  expect(errors).toEqual([]);
});
