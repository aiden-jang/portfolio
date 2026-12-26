import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test('returning from a search case restores the query at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/?car=20');
    await expect(page.locator('#sec-work')).toBeAttached();
    await page.keyboard.press('Control+k');
    const input = page.getByRole('combobox', { name: 'Search portfolio controls' });
    await input.fill('publisher migrations');
    await input.press('Enter');
    await expect(page).toHaveURL(/publisher-migrations/);
    await page
      .getByRole('link', { name: /Search/ })
      .first()
      .click();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('publisher migrations');
    await input.press('Escape');
    await expect(input).toBeHidden();
  });
  test('Garage notes show real frames and return focus at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/#sec-about');
    const trigger = page.getByRole('button', { name: 'How I built this Garage' });
    const notes = page.getByRole('dialog', { name: 'How I built the Garage' });
    await trigger.click();
    await notes.getByRole('button', { name: 'Show frame 13' }).click();
    await expect(notes.locator('output')).toHaveText('13 / 13');
    await expect
      .poll(() =>
        notes
          .getByAltText('Ferrari F40, frame 13 of 13')
          .evaluate((node: HTMLImageElement) => node.naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await notes.getByRole('button', { name: 'Back to the F40' }).click();
    await expect(trigger).toBeFocused();
    await page.getByRole('button', { name: 'Set paint finish' }).click();
    await expect(page.getByRole('slider', { name: 'Ferrari finish' })).toHaveValue('100');
    await page.getByRole('button', { name: 'Set clay finish' }).click();
    await expect(page.getByRole('slider', { name: 'Ferrari finish' })).toHaveValue('0');
  });
}

for (const width of [320, 375, 390, 480]) {
  test('contact actions and footer links fit at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 568 });
    await page.goto('/#sec-contact');
    const footer = page.locator('.contact-footer');
    await expect(footer.locator('a,button.contact-credits')).toHaveCount(2);
    const links = page.locator(
      '.contact-social-links a, .contact-footer a, .contact-footer button.contact-credits',
    );
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
    const resume = page.getByRole('link', { name: /Résumé/ });
    await expect(resume).toHaveCount(1);
    await expect(resume).toBeInViewport({ ratio: 1 });
    await expect(resume).toHaveAttribute('href', '/Aiden_Jang_Resume.pdf');
  });
}
