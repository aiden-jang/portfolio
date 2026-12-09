import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (/webgl/.test(type)) return null;
      return Reflect.apply(get, this, [type, ...args]);
    } as typeof get;
  });
  await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
  await page.route('**/*.glb', (route) => route.abort());
});

function scrollTo(page: Page, top: number) {
  return page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
}

test('the header remains legible through the showroom cut and links to Contact', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const header = page.locator('.portfolio-header');
  await expect(header).toHaveCSS('background-color', /^rgba\(\d+, \d+, \d+, 0\)$/);
  await scrollTo(page, 44);
  await expect(header).toHaveCSS('background-color', 'rgba(16, 16, 20, 0.38)');
  const root = page.locator('html');
  await scrollTo(page, 810);
  await expect(root).toHaveAttribute('data-showroom-handoff', '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(root).not.toHaveAttribute('data-showroom-handoff', '');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page
    .getByRole('navigation', { name: 'Portfolio navigation' })
    .getByRole('link', { name: 'Contact', exact: true })
    .click();
  await expect(page.locator('.contact-email-link')).toBeInViewport();
  await expect
    .poll(() =>
      page.locator('#sec-contact').evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
    )
    .toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Aiden Jang, back to the top' }).press('Enter');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('Projects and browser Back return to the same page on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#project-bloomnote');
  const scene = page.locator('#project-bloomnote');
  await expect(scene.getByRole('heading')).toBeInViewport();
  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page).toHaveURL(/#sec-more-work$/);
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport();
  await page.goBack();
  await expect(scene.getByRole('heading')).toBeInViewport();
});

for (const width of [1440, 390]) {
  test(`reading header returns on upward scroll and keyboard focus at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/#sec-more-work');
    const header = page.locator('.portfolio-header');
    const projects = page.getByRole('heading', { name: 'Projects', exact: true });
    await expect(projects).toBeInViewport();
    await expect(header).toBeInViewport();
    await expect(header).toHaveCSS('background-color', 'rgba(10, 15, 19, 0.86)');
    // Wait for the initial anchor restoration hold, rather than depending on model load time.
    await page.waitForTimeout(1300);
    const top = await page.evaluate(() => scrollY);
    await scrollTo(page, top + 150);
    await expect(header).toHaveAttribute('data-away', '');
    await expect(header).not.toBeInViewport();
    await scrollTo(page, top + 120);
    await expect(header).not.toHaveAttribute('data-away', '');
    await expect(header).toBeInViewport();
    await scrollTo(page, top + 250);
    await expect(header).toHaveAttribute('data-away', '');
    const contact = header.getByRole('link', { name: 'Contact', exact: true });
    await contact.focus();
    await expect(header).toBeInViewport();
    await contact.press('Enter');
    await expect(page.locator('.contact-email-link')).toBeInViewport();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await scrollTo(page, top + 350);
    await expect(header).not.toHaveAttribute('data-away', '');
    await expect(header).toBeInViewport();
  });
}
