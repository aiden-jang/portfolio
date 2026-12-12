import { expect, test } from '@playwright/test';

const path = '/cases/meanwhile/?agency=EMSC';

test('the matching walkthrough leaves case selection, keyboard focus and history intact', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(path);
  const walk = page.getByRole('region', { name: 'How I match earthquake reports' });
  const depth = page.getByRole('button', { name: 'EMSC 71.0 km', exact: true });
  await expect(depth).toBeEnabled();
  const length = await page.evaluate(() => history.length);
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const [name, heading] of [
      ['Match', 'One likely match.'],
      ['Retain', 'Two depths. Both kept.'],
      ['Receive', 'Two agencies. Two reports.'],
    ]) {
      const button = walk.getByRole('button', { name, exact: true });
      await expect(button).toBeVisible();
      await button.press('Enter');
      await expect(button).toHaveAttribute('aria-current', 'step');
      const title = walk.getByRole('heading', { name: heading });
      await expect(title).toHaveCSS('opacity', '1');
      await expect(title).toBeInViewport();
      await expect(button).toBeFocused();
      await expect(button).toBeInViewport();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    );
  }
  await expect(page).toHaveURL(/\/cases\/meanwhile\/\?agency=EMSC$/);
  expect(await page.evaluate(() => history.length)).toBe(length);
  await expect(depth).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(walk.getByRole('button')).toHaveCount(0);
  const charts = walk.getByRole('img');
  await expect(charts).toHaveCount(3);
  const top = await charts.evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top));
  expect(top[0]).toBeLessThan(top[1]);
  expect(top[1]).toBeLessThan(top[2]);
});

test.describe('static matching walkthrough', () => {
  test.use({ javaScriptEnabled: false });
  test('shows both estimates and the source record without the app', async ({ page }) => {
    await page.goto('/cases/meanwhile/');
    const walk = page.getByRole('region', { name: 'How I match earthquake reports' });
    await expect(
      walk.getByRole('img', { name: /12:38:03.466 UTC.*12:38:05.020 UTC/ }),
    ).toBeVisible();
    await expect(walk.getByRole('img', { name: /6.48 km northeast/ })).toBeVisible();
    await expect(walk.getByRole('img', { name: /54.7 km.*71.0 km.*16.3 km/ })).toBeVisible();
    await expect(walk.getByRole('button')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Matching fixture' })).toHaveAttribute(
      'href',
      /one-quake-both-feeds\.json$/,
    );
  });
});
