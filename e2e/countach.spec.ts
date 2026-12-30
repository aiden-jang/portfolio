import { expect, test } from '@playwright/test';

test('Countach shared paint and selection work across phone and desktop layouts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.route('**/_vercel/**', (route) =>
    route.fulfill({ body: '', contentType: 'application/javascript' }),
  );
  await page.goto('/?car=19&paint=%23702c43&light=dusk');
  const browse = page.getByRole('button', { name: /Browse cars\./ }).filter({ visible: true });
  await expect(browse).toHaveAccessibleName('Browse cars. Lamborghini Countach, 5000 QV');
  await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
  await expect(
    page.getByRole('button', { name: 'Paint: Bordeaux. Change color', exact: true }),
  ).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Pop-up headlights' })).toHaveCount(0);
  await browse.click();
  const picker = page.getByRole('dialog', { name: 'Pick your ride.' });
  const selected = picker.getByRole('button', {
    name: 'Show Lamborghini Countach, 5000 QV',
    exact: true,
  });
  await expect(selected).toBeFocused();
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(browse).toBeFocused();
  await expect(browse).toHaveAccessibleName('Browse cars. Lamborghini Countach, 5000 QV');
  await page.setViewportSize({ width: 1440, height: 900 });
  const bordeaux = page.getByRole('button', { name: 'Paint: Bordeaux', exact: true });
  await expect(bordeaux).toHaveAttribute('aria-pressed', 'true');
  const giallo = page.getByRole('button', { name: 'Paint: Giallo (default)', exact: true });
  await giallo.click();
  await expect(giallo).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('original');
  await bordeaux.click();
  await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('#702c43');
  expect(new URL(page.url()).searchParams.get('car')).toBe('19');
  await expect(page.locator('.portfolio-scene canvas')).toBeVisible();
});

test('Countach doors and lamps work independently across the full collection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/garage/?car=5&light=blue');
  const garage = page.locator('.garage-studio');
  const button = (name: string) => garage.getByRole('button', { name, exact: true });
  const lights = garage.getByRole('switch', { name: 'Vehicle lights' });
  await expect(lights).toBeEnabled({ timeout: 90000 });
  await button('Choose car').click();
  const group = garage.getByRole('group', { name: 'Car collection' });
  await expect(group.getByRole('button')).toHaveCount(8);
  await expect(button('Show Lamborghini Countach')).toBeInViewport({ ratio: 1 });
  await expect
    .poll(
      () =>
        group
          .locator('img')
          .evaluateAll((images) =>
            images.every((img) => (img as HTMLImageElement).naturalWidth > 0),
          ),
      { timeout: 5000 },
    )
    .toBe(true);
  await button('Show Lamborghini Countach').click();
  await expect(group).toHaveCount(0);
  await expect(button('Open doors')).toBeEnabled({ timeout: 90000 });
  await expect(button('Paint: Pearl White. Choose paint')).toBeEnabled();
  await expect(lights).toBeChecked();
  await button('Open doors').click();
  await lights.click();
  await expect(button('Close doors')).toBeVisible();
  await button('Share shot').click();
  const shot = garage.getByRole('textbox', { name: 'Exact shot link' });
  const params = new URL(await shot.inputValue()).searchParams;
  expect(params.get('doors')).toBe('open');
  expect(params.get('lamps')).toBe('off');
  expect(params.get('paint')).toBe('#f3f3ee');
  await button('Dismiss shot link').click();
  await button('Previous car').click();
  await expect(button('Choose car')).toHaveText('Datsun 280Z', { timeout: 90000 });
  await expect(lights).toBeEnabled({ timeout: 90000 });
  await expect(lights).not.toBeChecked();
  await expect(button('Close doors')).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 800 });
  await button('Next car').click();
  await expect(button('Open doors')).toBeEnabled({ timeout: 90000 });
  await expect(button('Paint: Pearl White. Choose paint')).toBeEnabled();
  await expect(lights).not.toBeChecked();
});
