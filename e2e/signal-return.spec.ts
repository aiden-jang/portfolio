import { expect, test } from '@playwright/test';

test.describe('returning from a rendered Garage', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });

  for (const exit of ['Back to portfolio', 'browser Back']) {
    test(exit + ' restores the animated portfolio', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const entry = '/?start=garage';
      await page.goto(entry);
      const finale = page.locator('#finale');
      const explore = page.getByRole('link', { name: /Explore Garage/ });
      await expect(finale).toHaveClass(/ready/, { timeout: 60_000 });
      const offset = await page.evaluate(() => scrollY);
      await explore.tap();
      const garage = page.getByRole('dialog', { name: 'Garage Studio' });
      await expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 90_000 });
      // The destination must opt in even when its external CSS arrives late.
      const critical = await page.locator('head style').allTextContents();
      expect(critical.join('\n')).toMatch(/@view-transition\s*\{[^}]*navigation:\s*auto/);
      if (exit === 'browser Back') await page.goBack();
      else await garage.getByRole('button', { name: 'Back to portfolio' }).first().tap();
      await expect(page).toHaveURL(entry);
      await expect(explore).toBeFocused();
      await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(offset, 0);
      await expect(finale).toHaveClass(/ready/, { timeout: 60_000 });
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await expect(finale).toHaveAttribute('data-waterfront', 'playing');
      await expect(page.locator('.end .email')).toBeInViewport();
    });
  }
});

test('the Work index opens Signal demos and restores each row on Back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/');
  for (const [id, destination, target] of [
    ['meanwhile', '/?start=work', '#meanTitle'],
    ['iodine', '/?start=iodine', '#iodTitle'],
  ]) {
    const row = page.locator('[data-work-row="demo-' + id + '"]');
    await row.click();
    await expect(page).toHaveURL(destination);
    await expect(page.locator(target)).toBeInViewport();
    await page.goBack();
    await expect(row).toBeFocused();
    await expect(row).toBeInViewport();
  }
});

test('standalone cases link to the corresponding Signal chapters', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [slug, link, chapter, target] of [
    ['meanwhile', 'Portfolio', '/?start=work', '#meanTitle'],
    ['iodine', 'Portfolio', '/?start=iodine', '#iodTitle'],
    ['request-batching', 'Experience', '/#experience', '.xp .rows'],
  ]) {
    await page.goto('/cases/' + slug + '/');
    const footer = page.locator('.creative-case-footer');
    await expect(footer.getByRole('link', { name: 'Contact Aiden' })).toHaveAttribute(
      'href',
      '/#contact',
    );
    await page.locator('.creative-case-nav').getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(chapter);
    await expect(page.locator(target)).toBeInViewport();
  }
  await page.goto('/cases/iodine/');
  await page.getByRole('link', { name: 'Contact Aiden' }).click();
  await expect(page).toHaveURL('/#contact');
  await expect(page.locator('.end .email')).toBeInViewport();
});
