import { expect, test } from '@playwright/test';

test('leaving meanwhile before the assets arrive defers WebGL until returning', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith('webgl')) {
        if (this.id === 'globe-view') document.documentElement.dataset.globeAttempted = '';
        return null;
      }
      return Reflect.apply(get, this, [type, ...args]);
    } as typeof get;
  });

  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const atlas = '**/projects/atlas-events.json';
  await page.route(atlas, async (route) => {
    await gate;
    await route.continue();
  });

  const wanted = page.waitForRequest(atlas);
  await page.goto('/#sec-work');
  const globe = page.locator('.orbit-feature');
  const root = page.locator('html');
  await wanted;
  await expect(globe).toHaveAttribute('data-globe-phase', 'loading');
  await page.locator('#sec-experience').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
  release();

  await expect(globe).toHaveAttribute('data-globe-phase', 'idle');
  await expect(root).not.toHaveAttribute('data-globe-attempted');

  await page.locator('#sec-work').evaluate((e) => e.scrollIntoView());
  await expect(
    page.getByRole('img', { name: /Globe centered on the North Pacific/ }),
  ).toBeInViewport();
  await expect(root).toHaveAttribute('data-globe-attempted', '');
  await expect(page.getByRole('button', { name: 'Retry globe' })).toBeVisible();
});
