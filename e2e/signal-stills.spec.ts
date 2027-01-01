import { expect, test, type Page } from '@playwright/test';

const entry = '/?start=garage';
const porsche = 'Select Porsche 911 GT3 RS';
const mercedes = 'Select Mercedes 300 SL';

function backgrounds(page: Page) {
  return page
    .locator('.last .garage, .last .end')
    .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundImage));
}

async function hold(page: Page, pattern: RegExp) {
  let release!: () => void;
  const blocked = new Promise<void>((resolve) => (release = resolve));
  await page.route(pattern, async (route) => {
    await blocked;
    await route.continue();
  });
  return { release, requested: page.waitForRequest(pattern) };
}

test.use({ reducedMotion: 'reduce' });

for (const phone of [false, true]) {
  test.describe(phone ? 'Portrait stills' : 'Desktop stills', () => {
    test.use({
      viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: phone,
      hasTouch: phone,
    });

    test('keep both previous pictures while one replacement is missing', async ({ page }) => {
      await page.goto(entry);
      const before = await backgrounds(page);
      const late = await hold(page, phone ? /contact-1-tall.*\.webp/ : /roof-1-wide.*\.webp/);
      const button = page.getByRole('button', { name: porsche });
      try {
        if (phone) await button.tap();
        else await button.click();
        await late.requested;
        expect(await backgrounds(page)).toEqual(before);
        await expect(page.locator('.carCopy h2')).toHaveText('Ferrari F40');
        await expect(button).toHaveAttribute('aria-busy', 'true');
      } finally {
        late.release();
      }
      await expect(page.locator('.carCopy h2')).toHaveText('Porsche 911 GT3 RS');
      await expect(button).not.toHaveAttribute('aria-busy', 'true');
      const size = phone ? 'tall' : 'wide';
      const [garage, contact] = await backgrounds(page);
      expect(garage).toContain('roof-1-' + size);
      expect(contact).toContain('contact-1-' + size);
    });
  });
}

test('an older request cannot overwrite a newer selection', async ({ page }) => {
  await page.goto(entry);
  const late = await hold(page, /roof-1-wide.*\.webp/);
  try {
    await page.getByRole('button', { name: porsche }).click();
    await late.requested;
    await page.getByRole('button', { name: mercedes }).click();
    await expect(page.locator('.carCopy h2')).toHaveText('Mercedes 300 SL');
  } finally {
    late.release();
  }
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.carCopy h2')).toHaveText('Mercedes 300 SL');
  await expect(page.locator('#inspect')).toHaveAttribute('href', '/garage/?car=1&light=blue');
  expect((await backgrounds(page))[1]).toContain('contact-2-wide');
});

test('rotation keeps the old crop until both new crops are ready', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(entry);
  await page.getByRole('button', { name: porsche }).click();
  await expect(page.locator('.carCopy h2')).toHaveText('Porsche 911 GT3 RS');
  const late = await hold(page, /roof-1-wide.*\.webp/);
  try {
    await page.setViewportSize({ width: 844, height: 390 });
    await late.requested;
    const [garage, contact] = await backgrounds(page);
    expect(garage).toContain('roof-1-tall');
    expect(contact).toContain('contact-1-tall');
  } finally {
    late.release();
  }
  await expect(page.locator('.garage')).toHaveCSS('background-image', /roof-1-wide/);
  await expect(page.locator('.end')).toHaveCSS('background-image', /contact-1-wide/);
});

test('a failed picture keeps the last car available and allows a retry', async ({ page }) => {
  await page.goto(entry);
  const before = await backgrounds(page);
  await page.route(/contact-2-wide.*\.webp/, (route) => route.abort(), { times: 1 });
  const button = page.getByRole('button', { name: mercedes });
  await button.click();
  await expect(page.locator('#loading')).toContainText('retry');
  expect(await backgrounds(page)).toEqual(before);
  await expect(page.locator('#inspect')).toHaveAttribute('href', '/garage/?car=0&light=blue');
  await button.click();
  await expect(page.locator('.carCopy h2')).toHaveText('Mercedes 300 SL');
  await expect(page.locator('#loading')).toBeEmpty();
});
