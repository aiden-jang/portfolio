import { expect, test } from '@playwright/test';

test('control search leaves composition keys to the input before running a command', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-10-13T18:00:00Z'));
  await page.goto('/?car=20');
  await page
    .getByRole('button', { name: 'Enter garage', exact: true })
    .filter({ visible: true })
    .press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Command menu', exact: true });
  const search = dialog.getByRole('combobox', { name: 'Search portfolio controls' });
  const active = await search.getAttribute('aria-activedescendant');
  await search.dispatchEvent('keydown', { key: 'ArrowDown', isComposing: true });
  await expect(search).toHaveAttribute('aria-activedescendant', active!);
  await search.fill('unmatched query');
  await expect(dialog.getByRole('status')).toHaveText('No matching controls.');
  await dialog.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await search.fill('finish study');
  await search.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
  await expect(dialog).toBeVisible();
  await expect(search).toBeFocused();
  await search.dispatchEvent('keydown', { key: 'Escape', isComposing: true });
  await expect(dialog).toBeVisible();
  await search.dispatchEvent('keydown', { key: 'Enter', keyCode: 229 });
  await expect(dialog).toBeVisible();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: test.info().outputPath(`controls-search-${width}.png`) });
  }
  await search.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#sec-about')).toBeInViewport();
});

test('project search distinguishes the reader, demo and live app at phone and desktop widths', async ({
  page,
}) => {
  await page.goto('/#sec-contact');
  await expect(page.locator('body')).toHaveAttribute('data-contact-view', 'visible');
  await page.keyboard.press('Control+k');
  const search = page.getByRole('combobox', { name: 'Search portfolio controls' });
  const results = page.getByRole('listbox');
  await expect(search).toHaveAttribute('aria-activedescendant', 'command-work-index');
  await expect(
    results.getByRole('group', { name: 'Projects', exact: true }).getByRole('option'),
  ).toHaveCount(9);
  await search.fill('bloomnote');
  await expect(results.getByRole('option')).toHaveCount(3);
  await expect(results.getByRole('option').first()).toHaveAccessibleName(/bloomnote.*Notes/);
  await expect(results.getByRole('option').last()).toHaveAccessibleName(/Open bloomnote.*Live app/);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await results.evaluate((list) => list.scrollWidth <= list.clientWidth)).toBe(true);
  }
  await search.press('ArrowDown');
  await expect(search).toHaveAttribute('aria-activedescendant', 'command-demo-bloomnote');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/work\/studio\/#project-bloomnote$/);
  await expect(page.getByRole('group', { name: 'Choose a flower' })).toBeInViewport();
});
