import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('shared pages publish their own cards and resolve icons without JavaScript', async ({
  page,
  request,
}) => {
  const routes = [
    ['/', '/', '/og-corvette-after-hours.png'],
    ['/work/', '/work/', '/projects/work-share.jpg'],
    ['/work/dinner/', '/work/dinner/', '/projects/dinner-share.jpg'],
    ['/work/?story=dinner', '/work/dinner/', '/projects/dinner-share.jpg'],
    ['/cases/request-batching/', '/cases/request-batching/', '/projects/batch-share.png'],
    ['/cases/meanwhile/', '/cases/meanwhile/', '/projects/meanwhile-share.jpg'],
    ['/cases/iodine/', '/cases/iodine/', '/projects/iodine-share.jpg'],
  ];
  for (const [path, canonical, image] of routes) {
    await page.goto(path);
    const metadata = page.locator('head');
    const absolute = 'https://www.aidenjang.com';
    await expect(metadata.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      absolute + canonical,
    );
    for (const key of ['property="og:image"', 'name="twitter:image"']) {
      await expect(metadata.locator('meta[' + key + ']')).toHaveAttribute(
        'content',
        absolute + image,
      );
    }
    await expect(metadata.locator('link[rel=icon][type="image/svg+xml"]')).toHaveCount(1);
    const icons = await metadata
      .locator(
        'link[rel=icon], link[rel=apple-touch-icon], link[rel=mask-icon], link[rel=manifest]',
      )
      .evaluateAll((links) => links.map((link) => (link as HTMLLinkElement).href));
    for (const href of icons) {
      const response = await request.get(href);
      expect(response.ok(), href).toBeTruthy();
      expect(response.headers()['content-type'], href).not.toContain('text/html');
    }
    await expect(page.locator('main h1')).toBeVisible();
  }
});
