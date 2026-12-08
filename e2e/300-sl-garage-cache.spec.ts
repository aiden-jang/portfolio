import { expect, test } from '@playwright/test';

test('reuses the desktop 300 SL only until Garage closes @garage-detail', async ({ page }) => {
  await page.addInitScript(() => {
    const originalFetch = window.fetch;
    let selections = 0;
    Object.defineProperty(window, 'count300SLLoads', { get: () => selections });
    window.fetch = (input, options) => {
      if (
        typeof input === 'string' &&
        input.endsWith('/mercedes-benz-w198-300-sl.glb') &&
        options?.priority !== 'low'
      ) {
        selections += 1;
      }
      return originalFetch(input, options);
    };
  });

  await page.goto('/?garage=studio&car=20&paint=original&light=night');
  const garage = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
  const picker = page.getByRole('dialog', { name: 'Pick your ride.' });
  const choose = garage
    .getByRole('button', { name: 'Choose car', exact: true })
    .filter({ visible: true });
  const ready = () => expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  const select = async (name: string) => {
    await choose.click();
    await picker.getByRole('button', { name: new RegExp(`^Show ${name},`) }).click();
    await expect(garage.getByRole('heading', { name, exact: true })).toBeVisible({
      timeout: 60_000,
    });
    await ready();
  };
  const loads = () =>
    page.evaluate(() => (window as Window & { count300SLLoads?: number }).count300SLLoads);

  await ready();
  await select('Mercedes 300 SL');
  expect(await loads()).toBe(1);
  await select('Chevrolet Corvette');
  await select('Mercedes 300 SL');
  expect(await loads()).toBe(1);

  await select('Chevrolet Corvette');
  await garage.getByRole('button', { name: 'Back to portfolio' }).click();
  await expect(garage).toBeHidden();
  await page
    .getByRole('button', { name: 'Garage controls', exact: true })
    .filter({ visible: true })
    .click();
  await ready();
  await select('Mercedes 300 SL');
  expect(await loads()).toBe(2);
});
