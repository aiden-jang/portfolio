import { expect, test, type Page } from '@playwright/test';

const entry = '/?start=garage';

test('the featured car follows reduced-motion visitors into Contact', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const models: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.glb')) models.push(request.url());
  });
  await page.goto(entry);
  const stills = () =>
    page
      .locator('.last .garage, .last .end')
      .evaluateAll((sections) =>
        sections.map((section) => getComputedStyle(section).backgroundImage),
      );
  const ferrari = await stills();
  const picker = page.getByRole('group', { name: 'Featured cars' });
  await expect(picker.getByRole('button')).toHaveText(['F40', '911 GT3 RS', '300 SL']);
  let previous = ferrari;
  for (const [name, id] of [
    ['Porsche 911 GT3 RS', 18],
    ['Mercedes 300 SL', 1],
    ['Ferrari F40', 0],
  ] as const) {
    const button = picker.getByRole('button', { name: 'Select ' + name });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.carCopy h2')).toHaveText(name);
    await expect(page.locator('#inspect')).toHaveAttribute(
      'href',
      '/garage/?car=' + id + '&light=blue',
    );
    const current = await stills();
    expect(current).toHaveLength(2);
    for (const [i, image] of current.entries()) {
      expect(image).toContain('url(');
      expect(image).not.toEqual(previous[i]);
      if (id) expect(image).not.toEqual(ferrari[i]);
    }
    previous = current;
  }
  expect(previous).toEqual(ferrari);
  expect(models).toEqual([]);
});

async function leaveSignal(page: Page) {
  await page.goto(entry);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'Select Porsche 911 GT3 RS' }).click();
  const explore = page.getByRole('link', { name: /Explore Garage/ });
  await expect(explore).toHaveAttribute('href', /\/garage\/\?car=18/);
  await page.evaluate(() => window.scrollBy(0, 26));
  const offset = await page.evaluate(() => scrollY);
  await explore.click();
  await expect(page).toHaveURL(/\/garage\/\?.*car=18/);
  return offset;
}

async function expectReturn(page: Page, offset: number) {
  await expect(page).toHaveURL(entry);
  await expect(page.getByRole('button', { name: 'Select Porsche 911 GT3 RS' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('link', { name: /Explore Garage/ })).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(offset, 0);
}

for (const [width, height] of [
  [390, 844],
  [1366, 768],
]) {
  test('Signal hands off a car and comes back at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const models: string[] = [];
    page.on('request', (r) => {
      if (r.url().endsWith('.glb')) models.push(r.url());
    });
    await page.route('**/models/*.glb', (route) => route.abort());
    const offset = await leaveSignal(page);
    await expect(page.locator('.openingTrack')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Back to portfolio' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Back to portfolio' }).first().click();
    await expectReturn(page, offset);
    expect(models.filter((url) => url.endsWith('ferrari-f120-f40.glb'))).toEqual([]);
    await page.getByRole('link', { name: /Explore Garage/ }).click();
    await expect(page).toHaveURL(/\/garage\//);
    await page.goBack();
    await expectReturn(page, offset);
    await page.goForward();
    await expect(page).toHaveURL(/\/garage\/\?.*car=18/);
    await page.goBack();
    await expectReturn(page, offset);
    expect(errors).toEqual([]);
  });
}

test('the separate Garage preserves lighting, camera and photo tools', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/garage/?car=0&light=blue');
  const garage = page.getByRole('dialog', { name: 'Garage Studio' });
  await expect(garage).toBeVisible();
  await expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 90_000 });
  const lighting = garage.getByRole('group', { name: 'Garage lighting' });
  for (const name of ['Studio', 'After Hours', 'Blue Hour']) {
    const button = lighting.getByRole('button', { name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(lighting.locator('[aria-pressed=true]')).toHaveCount(1);
  }
  await expect(garage.getByRole('button', { name: 'Choose car' })).toBeVisible();
  await garage.getByRole('button', { name: 'Photo', exact: true }).click();
  await expect(garage).toHaveAttribute('data-photo-capture', 'true');
  await page.keyboard.press('Escape');
  await expect(garage).not.toHaveAttribute('data-photo-capture', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('.garage #inspect')).toBeInViewport();
});

for (const car of [18, 1]) {
  test('a phone shows the matching Blue Hour still while loading car ' + car, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route('**/models/*.glb', (r) => r.abort());
    const frames: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('garage-entry/blue-' + car + '-')) frames.push(r.url());
    });
    await page.goto('/garage/?car=' + car + '&light=blue');
    const menu = page
      .getByRole('group', { name: 'Garage lighting' })
      .getByRole('button', { name: 'Blue Hour', exact: true });
    await expect(menu).toBeVisible({ timeout: 4500 });
    await expect(page.locator('.garage-arrival-poster img')).toHaveJSProperty('complete', true);
    await expect
      .poll(() =>
        page
          .locator('.garage-arrival-poster img')
          .evaluate((el) => (el as HTMLImageElement).currentSrc),
      )
      .toContain('blue-' + car + '-tall');
    expect(frames).toHaveLength(1);
    await expect(menu).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Retry', exact: true })).toBeVisible();
  });
}

test('keyboard visitors can visit both work chapters without a wheel', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(target, self, args) {
        return args[0].startsWith('webgl') ? null : Reflect.apply(target, self, args);
      },
    });
  });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Skip to selected work' })).toBeFocused({
    timeout: 3000,
  });
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-story="meanwhile"]').first()).toBeFocused();
  // WebKit may skip the external link when tabbing between buttons.
  const next = page.getByRole('button', { name: 'Next project, Iodine' });
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    if (await next.evaluate((button) => button === document.activeElement)) break;
  }
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-story="iodine"]').first()).toBeFocused();
  await page.getByRole('button', { name: 'Previous project, meanwhile' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-story="meanwhile"]').first()).toBeFocused();
});

test('a shared shot opens the same Garage with or without the old preview flag', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
  const garage = page.getByRole('dialog', { name: 'Garage Studio' });
  const button = (name: string) => garage.getByRole('button', { name, exact: true });
  const ready = () => expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 90000 });
  await page.goto('/garage/?preview=private&car=0&light=blue');
  await ready();
  await expect(button('Next car')).toBeVisible();
  await button('After Hours').click();
  await expect(button('After Hours')).toHaveAttribute('aria-pressed', 'true');
  await button('Next car').click();
  await expect(button('Choose car')).toHaveText('Corvette C8.R', { timeout: 60000 });
  await ready();
  await expect(button('More')).toHaveCount(0);
  const lights = garage.getByRole('switch', { name: 'Vehicle lights' });
  await expect(lights).toBeChecked();
  await lights.click();
  await expect(lights).not.toBeChecked();
  await button('Share shot').click();
  const shot = new URL(await garage.getByRole('textbox', { name: 'Exact shot link' }).inputValue());
  expect(shot.searchParams.get('preview')).toBe('private');
  expect(shot.searchParams.get('car')).toBe('20');
  expect(shot.searchParams.get('lamps')).toBe('off');
  expect(shot.searchParams.get('studioLook')).toBe('night');
  await page.keyboard.press('Escape');
  await expect(button('Share shot')).toBeFocused();
  await expect(garage.getByRole('textbox', { name: 'Exact shot link' })).toHaveCount(0);
  await button('Camera').click();
  await expect(garage.getByRole('switch', { name: 'Pop-up headlights' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  shot.searchParams.delete('preview');
  await page.goto(shot.href);
  await ready();
  await expect(lights).not.toBeChecked();
  await lights.click();
  await expect(lights).toBeChecked();
  await expect(button('After Hours')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('Next car')).toBeVisible();
  await expect(garage.getByRole('button', { name: /Choose paint/ })).toHaveCount(0);
});

test('the Garage offers model-specific finishes and restores the signature color', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/garage/?car=0&light=blue&paint=original');
  const garage = page.getByRole('dialog', { name: 'Garage Studio' });
  await expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 90000 });
  const swatch = garage.getByRole('button', { name: /Choose paint/ });
  await expect(swatch).toHaveAccessibleName('Paint: Ferrari Red. Choose paint');
  await swatch.click();
  const options = page.getByRole('group', { name: 'Paint colors' });
  await expect(options.getByRole('button')).toHaveText(['Ferrari Red', 'Giallo', 'Graphite']);
  const yellow = options.getByRole('button', { name: 'Giallo' });
  await yellow.click();
  await expect(yellow).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(swatch).toBeFocused();
  await expect(swatch).toHaveAccessibleName('Paint: Giallo. Choose paint');
  await page.keyboard.press('c');
  await expect(swatch).toHaveAccessibleName('Paint: Graphite. Choose paint');
  await page.keyboard.press('c');
  await expect(swatch).toHaveAccessibleName('Paint: Ferrari Red. Choose paint');
  await swatch.click();
  await options.getByRole('button', { name: 'Graphite' }).click();
  await garage.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(swatch).toHaveAccessibleName('Paint: Graphite. Choose paint');
  await garage.getByRole('button', { name: 'Camera', exact: true }).click();
  await expect(
    page.getByRole('button', {
      name: /More|Blackout|Lineup|Race pairing|Explore RB16B|Studio exhibits/,
    }),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');
  const lights = garage.getByRole('switch', { name: 'Vehicle lights' });
  await expect(lights).toBeChecked();
  await lights.click();
  await expect(lights).not.toBeChecked();
  await garage.getByRole('button', { name: 'Share shot', exact: true }).click();
  const shot = new URL(await garage.getByRole('textbox', { name: 'Exact shot link' }).inputValue());
  expect(shot.searchParams.get('part')).toBe('down');
  expect(shot.searchParams.get('lamps')).toBe('off');
  expect(shot.searchParams.get('paint')).toBe('#3f464e');
  await page.goto('/garage/?car=0&scene=light&studioLook=blackout');
  await expect(page.getByRole('heading', { name: 'Blackout' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to car', exact: true }).click();
  await expect(swatch).toBeVisible();
  await expect(page).toHaveURL(/\/garage\//);
});
