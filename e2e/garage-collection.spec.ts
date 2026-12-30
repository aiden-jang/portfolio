import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test(
    'the Garage collection keeps one camera, all eight cars and remembered finishes at ' +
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
        'COUNTACH',
        'RB16B',
      ]);
      for (const tile of await tiles.all()) await expect(tile).toBeInViewport({ ratio: 1 });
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
      const rows = await tiles.evaluateAll(
        (items) => new Set(items.map((el) => el.getBoundingClientRect().top)).size,
      );
      expect(rows).toBe(width === 390 ? 2 : 1);
      expect(
        await cars
          .locator('.collection-label')
          .evaluateAll((items) => items.every((el) => el.scrollWidth <= el.clientWidth + 1)),
      ).toBe(true);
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
      await expect(cars).toHaveCount(0);
      await expect(button('Choose car')).toBeFocused();
      await expect(button('Choose car')).toHaveText('Corvette C8.R', { timeout: 60000 });
      await ready();
      await button('Choose car').click();
      await expect(tiles.nth(1)).toHaveAttribute('aria-pressed', 'true', { timeout: 60000 });
      await expect(button('Paint')).toHaveCount(0);
      await page.keyboard.press('Enter');
      await expect(cars).toHaveCount(0);
      await expect(button('Choose car')).toBeFocused();
      await button('Previous car').click();
      await expect(button('Choose car')).toHaveText('Ferrari F40', { timeout: 60000 });
      await ready();
      await expect(button('Paint: Giallo. Choose paint')).toBeVisible();
      await expect(button('Blue Hour')).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('#edba20');
      await button('Rear louvers').click();
      await expect(button('Back')).toBeVisible();
      await expect(
        page.getByRole('button', { name: /Race pairing|RB16B wing|Lineup/ }),
      ).toHaveCount(0);
      await button('Back').click();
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

test('a legacy MX-5 shot preserves the pop-ups, share action and chosen finish', async ({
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
  await page.keyboard.press('Escape');
  await expect(button('Pop-up headlights')).toBeFocused();
  await expect(button('Blue Hour')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('Paint: Glacier Blue. Choose paint')).toBeVisible();
});

test('a scene tap leaves the detail and restores the original orbit while a drag stays in it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/garage/?car=0&light=blue&yaw=1.91&pitch=0.1&zoom=1.23');
  const garage = page.locator('.garage-studio');
  const button = (name: string) => garage.getByRole('button', { name, exact: true });
  const scene = garage.getByRole('region', { name: 'Drag to orbit' });
  await expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 90000 });
  const swatch = button('Paint: Ferrari Red. Choose paint');
  expect(await swatch.textContent()).toBe('');
  await expect(swatch).toHaveAttribute('title', /Ferrari Red/);
  await button('Rear louvers').click();
  await expect(button('Back')).toBeVisible();
  await button('Share shot').click();
  const link = garage.getByRole('textbox', { name: 'Exact shot link' });
  await expect(link).toBeVisible();
  await scene.click();
  await expect(link).toHaveCount(0);
  await expect(button('Back')).toBeVisible();
  await page.mouse.move(155, 415);
  await page.mouse.down();
  await page.mouse.move(238, 415);
  await page.mouse.move(155, 415);
  await page.mouse.up();
  await expect(button('Back')).toBeVisible();
  await scene.click();
  await expect(button('Rear louvers')).toBeFocused();
  await button('Share shot').click();
  const params = new URL(await link.inputValue()).searchParams;
  expect(params.get('yaw')).toBe('1.91000');
  expect(params.get('pitch')).toBe('0.1000');
  expect(params.get('zoom')).toBe('1.2300');
  expect(params.has('exhibit')).toBe(false);
});

test('leaving a detail keeps changes to paint and vehicle lights', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/garage/?car=4&light=blue&paint=original');
  const garage = page.locator('.garage-studio');
  const button = (name: string) => garage.getByRole('button', { name, exact: true });
  const lights = garage.getByRole('switch', { name: 'Vehicle lights' });
  await expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 90000 });
  await button('Front quarter').click();
  await lights.click();
  await button('Paint: Atlantic Blue. Choose paint').click();
  await button('Signal Red').click();
  await page.keyboard.press('Escape');
  await expect(button('Back')).toBeVisible();
  await button('Back').click();
  await expect(button('Front quarter')).toBeFocused();
  await expect(button('Paint: Signal Red. Choose paint')).toBeVisible();
  await expect(lights).not.toBeChecked();
});
