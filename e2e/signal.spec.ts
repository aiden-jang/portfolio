import { expect, test } from '@playwright/test';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test('Signal chapters, project demos, and case history at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    let cars = 0;
    page.on('request', (request) => {
      if (request.url().endsWith('.glb')) cars++;
    });
    await page.goto('/');
    await expect(page.locator('.identity h1')).toHaveText('Aiden Jang');
    await expect(page.locator('.state')).toHaveText('Reduced motion');
    await expect(page.locator('.open .controls [data-go=work]')).toBeVisible();
    await page.locator('.open .controls [data-go=work]').click();
    await expect(page.locator('#meanTitle')).toBeInViewport();
    await page.getByRole('button', { name: 'EMSC', exact: true }).click();
    await expect(page.locator('.sounding output span')).toHaveText('71.0');
    await page.getByRole('button', { name: /Matching reports.*Meanwhile case study/i }).click();
    await expect(page.locator('#story')).toBeVisible();
    await expect(page).toHaveURL(/#meanwhile$/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#story')).not.toBeVisible();
    await page.locator('.indexLink').click();
    await expect(page.locator('#allProjects a')).toHaveCount(9);
    await page.locator('[data-jump=iodine]').click();
    await expect(page.locator('#iodTitle')).toBeInViewport();
    await page.locator('.undo').click();
    await expect(page.locator('.editor mark')).toBeHidden();
    await expect(page.locator('.status')).toContainText('edit_reverted');
    await page.locator('.undo').click();
    await expect(page.locator('.editor mark')).toBeVisible();
    await page.getByRole('button', { name: /Building Undo.*Iodine case study/i }).click();
    await page.reload();
    await expect(page.locator('#story')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#story')).toBeHidden();
    if (width < 720) await page.locator('.menuKey').click();
    await page
      .locator(width < 720 ? '#menu [data-go=contact]' : '.siteNav nav [data-go=contact]')
      .click();
    await expect(page.locator('.email')).toBeInViewport();
    await expect(page.locator('.email')).toHaveAttribute('href', 'mailto:me@aidenjang.com');
    await page.locator('.end [data-go=home]').click();
    await expect(page.locator('.identity h1')).toBeInViewport();
    expect(cars).toBe(0);
    expect(errors).toEqual([]);
  });

  test(
    'Experience keeps role history accessible by keyboard at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/#experience');
      const history = page.getByRole('group', { name: 'Employment history' });
      await expect(history).toBeInViewport();
      await expect(history).toHaveAttribute('data-nosnippet');
      await expect(history.getByText('Zeta Global')).toBeVisible();
      const summary = history.locator('summary');
      await expect(summary).toContainText('LiveIntent');
      const firstRole = history.getByText('Associate Software Engineer', { exact: true });
      await expect(firstRole).toBeHidden();
      await summary.press('Enter');
      await expect(firstRole).toBeVisible();
      await expect(history.getByText('2022–2023')).toBeVisible();
      await expect(history.getByText('2023–2024')).toBeVisible();
      await summary.press('Space');
      await expect(firstRole).toBeHidden();
      await expect(summary).toBeFocused();
      await expect(page.locator('a[data-resume]:visible')).toHaveCount(1);
    },
  );
}
test('the public homepage opens Signal and defers the collection to Explore Garage', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await expect(page.locator('.openingTrack')).toHaveCount(1);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://www.aidenjang.com/',
  );
  await expect(page.locator('meta[name=robots][content*=noindex]')).toHaveCount(0);
  await expect(page.locator('#inspect')).toHaveAttribute('href', /^\/garage\/\?car=0/);
  await expect(page.locator('.garage-studio')).toHaveCount(0);
  expect(requests.filter((url) => /\/assets\/(?:GarageStudio|garage|classic)-/.test(url))).toEqual(
    [],
  );
  await page.goto('/?preview=signal&start=garage');
  await expect(page.locator('#inspect')).toBeInViewport();
});
test('Signal keeps work and contact available when WebGL is unavailable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (kind: string, ...args: unknown[]) {
        return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args]);
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('.open')).toHaveClass(/unavailable/);
  await page.locator('.open .controls [data-go=work]').click();
  await expect(page.locator('#meanTitle')).toBeInViewport();
  await expect(page.locator('.social a')).toHaveCount(2);
});

test('entering work during the F40 download keeps the approach stable and the film recoverable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requests = 0;
  await page.route('**/models/ferrari-f120-f40.glb', async (route) => {
    requests++;
    await pending;
    await route.continue();
  });
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect.poll(() => requests).toBe(1);
    await page.locator('.open .controls [data-go=work]').click();
    await expect(page.locator('.open')).toHaveAttribute('data-medium', 'early');
  } finally {
    release();
  }
  await expect(page.locator('#meanTitle')).toBeInViewport();
  await expect(page.locator('[data-key=work]')).toBeFocused();
  await expect(page.locator('.open')).toHaveAttribute('data-ready', 'yes', { timeout: 90000 });
  await expect(page.locator('.open')).toHaveAttribute('data-medium', 'early');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('#film')).toHaveClass(/ready/);
  await expect(page.locator('.open')).toHaveAttribute('data-medium', 'live');
  expect(requests).toBe(1);
});
