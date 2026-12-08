import { expect, test } from '@playwright/test';

test('prepares and reuses the F40 model from the Garage picker @garage-detail', async ({
  page,
}) => {
  const model = '/models/ferrari-f120-f40.glb';
  let f40Requests = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === model) f40Requests += 1;
  });

  await page.goto('/?car=20&paint=original&light=night');
  const picker = page.getByRole('dialog', { name: 'Pick your ride.' });
  const closePicker = picker.getByRole('button', { name: 'Close car browser' });
  await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
  await page
    .getByRole('button', { name: /Browse cars\./ })
    .filter({ visible: true })
    .click();
  await expect(picker).toBeVisible();
  await closePicker.click();
  await expect(picker).toBeHidden();

  await page
    .getByRole('button', { name: 'Garage controls', exact: true })
    .filter({ visible: true })
    .click();
  const garage = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
  await expect(garage).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  expect(f40Requests).toBe(0);

  const choose = garage
    .getByRole('button', { name: 'Choose car', exact: true })
    .filter({ visible: true });
  await choose.click();
  await expect.poll(() => f40Requests).toBe(1);
  await closePicker.click();
  await expect(picker).toBeHidden();
  await expect(choose).toBeFocused();
  await expect(
    garage.getByRole('heading', { name: 'Chevrolet Corvette', exact: true }),
  ).toBeVisible();

  await choose.click();
  await expect.poll(() => f40Requests).toBe(2);
  await picker.getByRole('button', { name: /^Show Ferrari F40,/ }).click();
  await expect(garage.getByRole('heading', { name: 'Ferrari F40', exact: true })).toBeVisible({
    timeout: 60_000,
  });
  await expect(garage).toHaveAttribute('data-ready', 'true');
  expect(f40Requests).toBe(2);
});
