import { expect, test, type APIRequestContext } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { basename, parse } from 'node:path';
import { personalSlugs } from '../src/ui/personalRoutes';
import { engineeringCases } from './engineering-cases';

test.use({ javaScriptEnabled: false });

const routes = [
  ['/', '/', '/og-f40-dusk.png'],
  ['/work/', '/work/', '/projects/work-share-meanwhile-iodine.jpg'],
  ['/work/meanwhile/', '/work/meanwhile/', '/projects/meanwhile-overview.jpg'],
  ['/work/iodine/', '/work/iodine/', '/projects/iodine-overview.jpg'],
  ['/work/request-batching/', '/work/request-batching/', '/projects/request-batching-overview.jpg'],
  ['/work/studio/', '/work/studio/', '/projects/bloomnote-share.jpg'],
  ['/work/dinner/', '/work/dinner/', '/projects/dinner-share.jpg'],
  ['/work/?story=dinner', '/work/dinner/', '/projects/dinner-share.jpg'],
  ['/cases/request-batching/', '/cases/request-batching/', '/projects/batch-requests.png'],
  ['/cases/meanwhile/', '/cases/meanwhile/', '/projects/meanwhile-share.jpg'],
  ['/cases/iodine/', '/cases/iodine/', '/projects/iodine-share.jpg'],
  ...[...engineeringCases.map(([, slug]) => slug), ...Object.values(personalSlugs)].map((slug) => {
    const path = '/cases/' + slug + '/';
    const image = slug === 'publisher-platform' ? 'sponsorship-inventory' : slug;
    return [path, path, '/projects/' + image + '-share.jpg'];
  }),
];

test('shared pages publish their own cards without JavaScript', async ({ page }) => {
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
    await expect(page.locator('main:visible h1')).toBeVisible();
    if (/^\/work\/(meanwhile|iodine|request-batching)\/$/.test(path)) {
      await expect(metadata.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        absolute + path,
      );
      await expect(metadata.locator('meta[name=robots][content*=noindex]')).toHaveCount(0);
      await expect(page.locator('.project-full')).toHaveAttribute(
        'href',
        path.replace('/work/', '/cases/'),
      );
      await expect(page.locator('.project-next')).toBeVisible();
      if (path === '/work/request-batching/')
        await expect(page.locator('.project-first')).toBeVisible();
    }
    if (path === '/') {
      await expect(
        page.getByRole('link', { name: 'Engineering work', exact: true }),
      ).toHaveAttribute('href', '#summary-experience');
    }
    if (path === '/cases/sponsorships/') {
      await expect(
        page.getByRole('heading', { name: 'The Washington Post inventory change' }),
      ).toBeVisible();
    }
    const personal = Object.values(personalSlugs).some((slug) => path === '/cases/' + slug + '/');
    if (personal || engineeringCases.some(([, slug]) => path === '/cases/' + slug + '/')) {
      await expect(page.locator('#demo')).toBeVisible();
      if (path === '/cases/liveslides/') {
        await expect(page.getByRole('img', { name: /Upload redirected/ })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Request fresh URL' })).toBeDisabled();
        await expect(
          page.getByRole('heading', { name: 'LiveClicker', level: 1, exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'Recovering from upload redirects' }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'Keep the active ad serving' }),
        ).toBeVisible();
      } else if (path === '/cases/sales-pricing/') {
        await expect(page.locator('#demo output')).toHaveText('$800');
        await expect(page.getByRole('button', { name: 'CPM' })).toBeDisabled();
        await expect(page.getByRole('heading', { name: 'Reporting export' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'October rollout' })).toBeVisible();
      } else if (path === '/cases/cerberus/') {
        await expect(page.locator('#demo code b')).toHaveText('paused');
        await expect(page.getByRole('button', { name: '09:45' })).toBeDisabled();
        await expect(
          page.getByRole('heading', { name: 'Reuse snapshots across scans' }),
        ).toBeVisible();
        await expect(page.getByRole('heading', { name: 'LiveSlides in practice' })).toBeVisible();
      }
      await expect(page.locator(personal ? '.pp-next' : '.creative-case-next a')).toBeVisible();
      if (personal) {
        await expect(page.locator('.pp-nav a')).toHaveAttribute('href', /^\/#projects\//);
        await expect(page.locator('#demo button[data-answer]').first()).toBeDisabled();
      }
      await expect(metadata.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        absolute + canonical,
      );
      const size = await page.evaluate(async (src) => {
        const card = new Image();
        card.src = src;
        await card.decode();
        return [card.naturalWidth, card.naturalHeight];
      }, image);
      expect(size, image).toEqual([1200, 630]);
    }
  }
});

test('featured cases show their evidence on the first phone screen without JavaScript', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/cases/request-batching/');
  const metrics = page.getByRole('region', { name: 'Ad Slot Details before and after' });
  for (const result of ['120 individual requests', '1 batched request']) {
    await expect(metrics.getByText(result, { exact: true })).toBeInViewport({ ratio: 1 });
  }

  await page.goto('/cases/iodine/');
  const editor = page.getByRole('region', { name: 'Recorded Iodine edit recovery' });
  await expect(editor.getByText('.trim()', { exact: true })).toBeInViewport({ ratio: 1 });
  const undo = editor.getByRole('button', { name: 'Undo edit', exact: true });
  await expect(undo).toBeInViewport({ ratio: 1 });
  await expect(undo).toBeDisabled();
});

test('unversioned public URLs return the original images', async ({ request }) => {
  for (const [url, filename, mime] of [
    [
      '/projects/publisher-platform-share.jpg',
      'projects/sponsorship-inventory-share.jpg',
      'image/jpeg',
    ],
    ['/favicon.svg', 'favicon-after-hours.svg', 'image/svg+xml'],
    ['/apple-touch-icon.png', 'apple-touch-icon-after-hours.png', 'image/png'],
  ]) {
    const response = await request.get(url);
    expect(response.ok(), url).toBe(true);
    expect(response.headers()['content-type'], url).toContain(mime);
    expect((await response.body()).equals(readFileSync('public/' + filename)), url).toBe(true);
  }
});

const iconLinks = [
  ['link[rel=icon][type="image/png"][sizes="32x32"]', 'favicon-32.png'],
  ['link[rel=icon][type="image/svg+xml"][sizes=any]', 'favicon-after-hours.svg'],
  ['link[rel=apple-touch-icon]', 'apple-touch-icon-after-hours.png'],
  ['link[rel=mask-icon]', 'pinned-tab.svg'],
  ['link[rel=manifest]', 'manifest.webmanifest'],
] as const;

function versionedPath(url: URL, filename: string) {
  const { name, ext } = parse(filename);
  expect(url.pathname).toMatch(new RegExp('^/assets/' + name + '-[\\w-]{8,}\\' + ext + '$'));
}

async function checkIcon(request: APIRequestContext, url: URL, filename: string) {
  versionedPath(url, filename);
  const response = await request.get(url.href);
  expect(response.ok(), url.href).toBeTruthy();
  const mime = filename.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
  expect(response.headers()['content-type'], url.href).toContain(mime);
  expect((await response.body()).equals(readFileSync('public/' + filename)), url.href).toBe(true);
}

test('every public entry declares the same versioned portfolio icons', async ({
  page,
  request,
}) => {
  const allUrls: string[][] = [];
  for (const path of [...routes.map(([path]) => path), '/404.html']) {
    await page.goto(path);
    await expect(page.locator('head link[rel=icon]')).toHaveCount(2);
    const urls = await Promise.all(
      iconLinks.map(([selector]) =>
        page.locator('head ' + selector).evaluate((link: HTMLLinkElement) => link.href),
      ),
    );
    allUrls.push(urls);
  }
  const [homeUrls, ...otherUrls] = allUrls;
  for (const urls of otherUrls) expect(urls).toEqual(homeUrls);
  for (const [i, [, filename]] of iconLinks.entries()) {
    const url = new URL(homeUrls[i]);
    expect(url.origin).toBe(new URL(page.url()).origin);
    if (filename !== 'manifest.webmanifest') {
      await checkIcon(request, url, filename);
      continue;
    }
    versionedPath(url, filename);
    const response = await request.get(url.href);
    expect(response.ok(), url.href).toBeTruthy();
    expect(response.headers()['content-type'], url.href).not.toContain('text/html');
    const actual = (await response.json()).icons as { src: string }[];
    const canonical = JSON.parse(readFileSync('public/' + filename, 'utf8')).icons as {
      src: string;
    }[];
    expect(actual).toHaveLength(canonical.length);
    for (const [index, icon] of actual.entries()) {
      const target = new URL(icon.src, url);
      expect(target.origin).toBe(url.origin);
      expect({ ...icon, src: canonical[index].src }).toEqual(canonical[index]);
      await checkIcon(request, target, basename(canonical[index].src));
    }
  }
});
