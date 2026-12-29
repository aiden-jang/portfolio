import { expect, test } from '@playwright/test';

const cases = [
  ['request-batching', 'Ad Slot Details'],
  ['sales-pricing', 'Sales pricing'],
  ['liveslides', 'LiveClicker'],
  ['cerberus', 'Cerberus'],
  ['playwright', 'Playwright'],
  ['native-ads', 'Native ads'],
  ['publisher-platform', 'Publisher platform'],
  ['sponsorships', 'Sponsorships'],
  ['publisher-migrations', 'Publisher migrations'],
  ['creative-mapping', 'Creative mapping'],
];

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [320, 668],
]) {
  test('engineering walkthroughs and project notes at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const [slug, name] of cases) {
      await page.goto('/cases/' + slug + '/');
      await page.evaluate(() => document.fonts.ready);
      const title = page.getByRole('heading', { level: 1 });
      await expect(title, slug).toHaveAccessibleName(name, { timeout: 5000 });
      await expect(title, slug).toBeInViewport({ ratio: 1 });
      const demo = page.locator('#demo');
      await expect(demo, slug).toBeInViewport({ ratio: 0.99 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const notes = page.locator('#case-notes');
      if (width > 850) {
        const link = page.getByRole('button', { name: 'Project notes' });
        await link.focus();
        await link.press('Enter');
        await expect(notes).toBeFocused();
      } else {
        await notes.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
      }
      const firstNote = notes.getByRole('heading').first();
      await expect(firstNote, slug).toBeInViewport({ ratio: 1 });
      const nav = await page.locator('.creative-case-nav').boundingBox();
      expect((await firstNote.boundingBox())!.y, slug).toBeGreaterThanOrEqual(
        nav!.y + nav!.height - 1,
      );
      await page.getByText('Engineering details', { exact: true }).click();
      await expect(page.locator('.case-implementation .case-stack')).toBeVisible();
      const next = page.locator('.creative-case-next > a');
      // Measure at rest, then check visibility as the arrow moves into the margin.
      await page.mouse.move(0, 0);
      await next.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const overflow = await next.evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(overflow, slug).toBeLessThanOrEqual(1);
      await next.hover();
      await expect(next.locator('strong'), slug).toBeInViewport({ ratio: 0.99 });
      await expect(next.locator('svg').first(), slug).toBeInViewport({ ratio: 0.99 });
      const href = await next.getAttribute('href');
      const destination = cases.find(([path]) => href === '/cases/' + path + '/');
      expect(destination, slug).toBeDefined();
      await expect(next.locator('strong'), slug).toHaveText(destination![1]);
    }
  });
}

test('a stalled page reveal cannot block the case controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const pending = new Promise<void>(() => {});
    Object.defineProperty(document, 'activeViewTransition', {
      configurable: true,
      value: { ready: Promise.resolve(), finished: pending, skipTransition() {} },
    });
  });
  await page.goto('/cases/sales-pricing/');
  const cpm = page.getByRole('button', { name: 'CPM' });
  await expect(cpm).toBeEnabled({ timeout: 3500 });
  await cpm.click();
  await expect(page.locator('#demo output')).toHaveText('$960');
});

test('phone case navigation preserves the reader and returns to the original row', async ({
  page,
}) => {
  await page.setViewportSize({ width: 402, height: 715 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#engineering');
  const row = page.locator('.experience-outcome[href="/cases/publisher-migrations/"]');
  await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await row.focus();
  const position = (await row.boundingBox())!.y;
  await row.press('Enter');
  await expect(page).toHaveURL('/cases/publisher-migrations/');
  await expect(page.getByRole('button', { name: 'Share' })).toBeEnabled({ timeout: 5000 });
  const next = page.getByRole('link', { name: 'Next case study Playwright' });
  await next.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const top = (await next.boundingBox())!.y;
  const nav = page.locator('.creative-case-nav');
  const firstNote = page.locator('#case-notes h2').first();
  expect((await firstNote.boundingBox())!.y).toBeGreaterThanOrEqual(
    (await nav.boundingBox())!.height,
  );
  await next.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Playwright' })).toBeFocused();
  await page.goBack();
  await expect(next).toBeFocused();
  await expect.poll(async () => Math.abs((await next.boundingBox())!.y - top)).toBeLessThan(2);
  await nav.getByRole('link', { name: 'Engineering' }).click();
  await expect(row).toBeFocused();
  await expect.poll(async () => Math.abs((await row.boundingBox())!.y - position)).toBeLessThan(2);
});
