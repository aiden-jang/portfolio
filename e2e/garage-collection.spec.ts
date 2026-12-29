import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test(
    'the Garage collection keeps one camera, the same eight cars and remembered finishes at ' +
      width +
      'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/garage/?car=0&light=blue');
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      const ready = () =>
        expect(page.locator('.garage-studio')).toHaveAttribute('data-ready', 'true', {
          timeout: 90000,
        });
      await ready();
      await button('Choose car').click();
      const cars = page.getByRole('group', { name: 'Car collection' });
      const tiles = cars.getByRole('button');
      await expect(tiles).toHaveText([
        'F40',
        'C8.R',
        'GT3 RS',
        '300 SL',
        'M3',
        '280Z',
        'MX-5',
        'RB16B',
      ]);
      await expect(tiles.nth(7)).toBeInViewport();
      await expect
        .poll(() =>
          cars
            .locator('img')
            .evaluateAll(
              (images) =>
                images.filter((image) => (image as HTMLImageElement).naturalWidth > 0).length,
            ),
        )
        .toBe(8);
      await expect(tiles.first()).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(tiles.nth(1)).toBeFocused();
      await button('Credits').click();
      await expect(
        page.getByRole('dialog', { name: 'Model credits' }).getByRole('link', { name: /Model by/ }),
      ).toHaveCount(8);
      await page.keyboard.press('Escape');
      const bar = () => button('Done').evaluate((el) => el.getBoundingClientRect().top);
      const y = await bar();
      await button('Paint').click();
      expect(Math.abs((await bar()) - y)).toBeLessThan(2);
      await button('Giallo').hover();
      expect(new URL(page.url()).searchParams.get('paint')).toBe('original');
      await button('Giallo').click();
      await button('Collection').click();
      await tiles.nth(1).click();
      await expect(tiles.nth(1)).toHaveAttribute('aria-pressed', 'true', { timeout: 60000 });
      await ready();
      await expect(button('Paint')).toHaveCount(0);
      await button('Done').click();
      await expect(button('Choose car')).toBeFocused();
      await button('Previous car').click();
      await expect(button('Choose car')).toHaveText('Ferrari F40', { timeout: 60000 });
      await ready();
      await expect(button('Paint: Giallo. Choose paint')).toBeVisible();
      await expect(button('Blue Hour')).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('#edba20');
      await button('Rear louvers').click();
      await expect(button('Previous view')).toBeVisible();
      await expect(
        page.getByRole('button', { name: /Race pairing|RB16B wing|Lineup/ }),
      ).toHaveCount(0);
      await button('Previous view').click();
      await expect(button('Choose car')).toHaveText('Ferrari F40');
    },
  );
}

test('old pair links reopen a single car and keep old model ids reachable', async ({ page }) => {
  await page.goto('/garage/?car=19&light=blue&scene=lineup&exhibit=porsche&aligned=1');
  await expect(page.getByRole('button', { name: 'Choose car' })).toHaveText('Lamborghini Countach');
  await expect(page.locator('.garage-studio')).toHaveAttribute('data-chapter', 'walk');
  await expect(page).not.toHaveURL(/lineup|exhibit|aligned/);
});

test('the MX-5 pop-ups work in place with one share action and return to the chosen finish', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/garage/?car=10&light=blue');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await expect(page.locator('.garage-studio')).toHaveAttribute('data-ready', 'true', {
    timeout: 90000,
  });
  await page.getByRole('button', { name: /Choose paint/ }).click();
  await button('Glacier Blue').click();
  await button('Done').click();
  await button('Pop-up headlights').click();
  await expect(button('Share shot')).toBeVisible({ timeout: 5500 });
  await expect(page.getByRole('button', { name: /More|Compare states|Race pairing/ })).toHaveCount(
    0,
  );
  await button('Raise headlights').click();
  await button('Lower headlights').click();
  await expect(button('Raise headlights')).toBeVisible();
  await button('Previous view').click();
  await expect(button('Blue Hour')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('Paint: Glacier Blue. Choose paint')).toBeVisible();
});
