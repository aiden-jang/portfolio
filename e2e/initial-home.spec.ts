import { expect, test } from '@playwright/test';
import { DEFAULT_CAR_INDEX } from '../src/cars';
import { DEFAULT_LIGHTING } from '../src/lighting';

test('only the default showroom entry requests an early Corvette image', async ({ page }) => {
  await page.route('**/assets/classic-*.js', (route) => route.abort());
  const requested: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/showroom/corvette/after-hours-')) requested.push(request.url());
  });
  const scene = '?car=' + DEFAULT_CAR_INDEX + '&paint=original&light=' + DEFAULT_LIGHTING;
  await page.goto('/' + scene + '&ref=linkedin&fbclid=sample#sec-intro');
  const poster = page.locator('#root picture img');
  await expect
    .poll(() => poster.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  expect(requested).toHaveLength(1);
  for (const entry of [
    '/?car=0',
    '/?light=studio',
    '/?paint=red',
    '/?garage=studio',
    '/?story=iodine',
    '/#sec-contact',
    '/cases/meanwhile/',
  ]) {
    requested.length = 0;
    await page.goto(entry);
    await expect(page.locator('#home-opening-frame')).toHaveCount(0);
    expect(requested).toEqual([]);
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('One earthquake. Two depths.');
});

test('the summary and native navigation are usable before the app starts', async ({ page }) => {
  await page.route('**/assets/portfolio-*.js', (route) => route.abort());
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Portfolio navigation' });
  await expect(nav.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute(
    'href',
    '#summary-work',
  );
  await nav.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page.locator('#summary-work')).toBeInViewport();
  await expect(page.locator('a[href$="#agent"]')).toHaveCount(0);
  await expect(page.locator('#summary a[href="/Aiden_Jang_Resume.pdf"]')).toHaveText('Résumé');
  await nav.getByRole('link', { name: 'Contact' }).click();
  await expect(page.locator('#summary-contact')).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute(
    'href',
    'mailto:me@aidenjang.com',
  );
});
