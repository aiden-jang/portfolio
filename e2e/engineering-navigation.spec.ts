import { expect, test } from '@playwright/test';
import { engineeringCases } from './engineering-cases';

test('legacy engineering bookmarks open canonical pages with shareable links', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => sessionStorage.setItem('copied-evidence', text),
      },
    });
  });
  await page.setViewportSize({ width: 320, height: 668 });
  for (const [id, slug] of engineeringCases) {
    const path = '/cases/' + slug + '/';
    await page.goto('/#work/' + id);
    await expect(page).toHaveURL(path);
    const reader = page.locator('.creative-case[data-case="' + id + '"]');
    await expect(reader.locator('main h1')).toBeVisible();
    const nav = reader.locator('.creative-case-nav');
    await expect(nav.getByRole('link', { name: 'Experience', exact: true })).toHaveAttribute(
      'href',
      '/#experience',
    );
    await expect(reader.getByRole('link', { name: 'Contact Aiden' })).toHaveAttribute(
      'href',
      '/#contact',
    );
    await nav.getByRole('button', { name: 'Share' }).click();
    await expect(nav.getByRole('button', { name: 'Link copied' })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem('copied-evidence'))).toBe(page.url());
    await reader.getByText('Engineering details', { exact: true }).click();
    await expect(reader.locator('.case-implementation p').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(320);
  }
});

test('a blocked clipboard still offers a clean link and a way back to the chosen row', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#engineering');
  const row = page.locator('a.experience-outcome[href="/cases/playwright/"]');
  await row.focus();
  const poster = page.locator('a[data-preview="agentic-ai-playwright-framework"]');
  await expect(poster).toHaveAttribute('href', '/cases/playwright/');
  await expect(poster).toContainText("name: 'Save changes'");
  await expect(poster.locator('img')).toHaveCount(0);
  await poster.click();
  await expect(page).toHaveURL('/cases/playwright/');
  const styles = await page.locator('head style').allTextContents();
  expect(styles.join('\n')).toMatch(/@view-transition\s*\{[^}]*types:\s*work-story/);
  const nav = page.locator('.creative-case-nav');
  await nav.getByRole('button', { name: 'Share' }).click();
  const evidence = nav.getByRole('textbox', { name: 'Evidence link' });
  await expect(evidence).toHaveValue(page.url());
  await nav.getByRole('button', { name: 'Close' }).click();
  await expect(evidence).toHaveCount(0);
  await nav.getByRole('link', { name: 'Engineering' }).click();
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
});

for (const [origin, source, slug] of [
  ['/cases/iodine/?edit=restored', 'Iodine', 'publisher-migrations'],
  ['/cases/request-batching/', 'Ad Slot Details', 'publisher-platform'],
]) {
  for (const width of [1440, 390]) {
    test(
      source + ' leads into ' + slug + ' and restores its preview at ' + width + 'px',
      async ({ page }) => {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.emulateMedia({ reducedMotion: width === 390 ? 'reduce' : 'no-preference' });
        await page.goto(origin);
        // Static case previews have disabled controls until the interactive page takes over.
        await expect(page.getByRole('button', { name: /^(Copy link|Share)$/ })).toBeEnabled();
        const path = '/cases/' + slug + '/';
        const next = page.locator('.creative-case-next > a[href="' + path + '"]');
        await next.scrollIntoViewIfNeeded();
        await next.focus();
        await page.evaluate(() => document.fonts.ready);
        const art = (await next.locator('.engineering-preview-art').boundingBox())!;
        const copy = (await next.locator('.request-preview-copy').boundingBox())!;
        if (width === 390) expect(art.y + art.height).toBeLessThan(copy.y);
        else expect(copy.x + copy.width).toBeLessThan(art.x);
        const position = await page.evaluate(() => scrollY);
        // Observe both short-lived transitions, even when the browser skips a frame.
        await page.evaluate(() => {
          const observer = new MutationObserver((records) => {
            for (const record of records)
              for (const node of record.addedNodes) {
                if (node instanceof Element && node.matches('.engineering-transfer')) {
                  const { dataset } = document.body;
                  dataset.transfers = String(Number(dataset.transfers ?? 0) + 1);
                }
              }
          });
          observer.observe(document.body, { childList: true });
        });
        await next.press('Enter');
        await expect(page).toHaveURL(path);
        await expect(page.locator('main h1')).toBeFocused();
        await expect(page.locator('#demo')).toBeInViewport();
        const transfer = page.locator('.engineering-transfer');
        await expect(transfer).toHaveCount(0);
        const back = page
          .locator('.creative-case-nav')
          .getByRole('link', { name: source, exact: true });
        await back.click();
        await expect(page).toHaveURL(origin);
        await expect(next).toBeFocused();
        await expect(next).toBeInViewport();
        await expect(transfer).toHaveCount(0);
        expect(await page.evaluate(() => Number(document.body.dataset.transfers ?? 0))).toBe(
          width === 390 ? 0 : 2,
        );
        expect(Math.abs((await page.evaluate(() => scrollY)) - position)).toBeLessThan(3);
        await page.goForward();
        await expect(page).toHaveURL(path);
        await expect(page.locator('main h1')).toBeFocused();
      },
    );
  }
}
