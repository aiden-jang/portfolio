import { expect, test } from '@playwright/test';

for (const phone of [false, true]) {
  test.describe(phone ? 'Selected work by touch' : 'Selected work by keyboard', () => {
    test.use({
      viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: phone,
      isMobile: phone,
    });

    test('comparing depths moves the reading without moving the epicentre', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto('/?start=work');
      const usgs = page.getByRole('button', { name: 'USGS', exact: true });
      const emsc = page.getByRole('button', { name: 'EMSC', exact: true });
      const depth = page.locator('.sounding output');
      const announced = page.locator('.sounding [role=status]');
      const needle = page.locator('.depthGauge .needle');
      const pin = page.locator('.planet > i:nth-child(4)');
      await expect(usgs).toBeInViewport();
      await page.evaluate(() => document.fonts.ready);
      await expect(needle).toBeInViewport();
      const origin = await pin.boundingBox();
      const start = await needle.boundingBox();
      expect(start!.y).toBeGreaterThan(origin!.y);
      if (phone) await emsc.tap();
      else await emsc.press('Enter');
      await expect(emsc).toHaveAttribute('aria-pressed', 'true');
      await expect(depth).toHaveText('71.0 km');
      await expect(announced).toHaveText('EMSC reported depth 71.0 km');
      expect((await needle.boundingBox())!.y).toBeGreaterThan(start!.y + 10);
      expect((await pin.boundingBox())!.y).toBeCloseTo(origin!.y, 0);
      for (const target of [usgs, emsc, usgs]) {
        if (phone) await target.tap();
        else await target.press('Space');
      }
      await expect(depth).toHaveText('54.7 km');
      await expect(announced).toHaveText('USGS reported depth 54.7 km');
      await expect.poll(async () => (await needle.boundingBox())!.y).toBeCloseTo(start!.y, 0);
      await expect(usgs).toHaveAttribute('aria-pressed', 'true');
    });

    test('Undo and Redo edit only the call, even on repeated input', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto('/?start=iodine');
      const button = page.locator('.source .undo');
      const row = page.locator('.source .editrow');
      const activate = () => (phone ? button.tap() : button.press('Enter'));
      await expect(button).toBeInViewport();
      await page.evaluate(() => document.fonts.ready);
      const original = await row.textContent();
      expect(original).toContain('name.trim()');
      const restored = original!.replace('.trim()', '');
      const start = await row.boundingBox();
      await activate();
      await expect(button).toHaveAccessibleName(/Redo edit/);
      await expect(row).toHaveText(restored);
      await expect(page.locator('.source .status')).toContainText('Agent notified');
      expect((await row.boundingBox())!.y).toBeCloseTo(start!.y, 0);
      await activate();
      await activate();
      await activate();
      await expect(row).toHaveText(original!);
      await expect(button).toHaveAccessibleName(/Undo edit/);
      if (!phone) await expect(button).toBeFocused();
      await expect(page.locator('.source .status')).not.toContainText('Agent notified');
      await expect(row.locator('mark')).toBeVisible();
    });
  });
}
