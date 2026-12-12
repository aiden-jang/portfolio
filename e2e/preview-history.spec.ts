import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`shared screenshots follow Back and Forward at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === 'webgl' || type === 'webgl2') return null;
        return Reflect.apply(get, this, [type, ...args]);
      } as typeof get;
    });
    await page.goto('/?preview=bloomnote:0#project-bloomnote');
    const inspect = page.getByRole('button', {
      name: 'View full garden',
      exact: true,
    });
    await inspect.click();
    const dialog = page.getByRole('dialog', { name: 'bloomnote screenshot' });
    const views = dialog.getByRole('group', { name: 'Screenshot views' });
    await expect(dialog.getByText('Open the garden', { exact: true })).toBeVisible();
    await views.getByRole('button', { name: 'Next screenshot', exact: true }).click();
    await expect(dialog.getByText('Read the note', { exact: true })).toBeVisible();
    await page.evaluate(() => {
      const url = new URL(location.href);
      url.searchParams.set('preview', 'bloomnote:1');
      history.pushState(null, '', url);
    });
    await page.goBack();
    await expect(dialog.getByText('Open the garden', { exact: true })).toBeVisible();
    await page.goForward();
    await expect(dialog.getByText('Read the note', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: test.info().outputPath(`preview-history-${width}.png`),
      animations: 'disabled',
    });
  });
}
