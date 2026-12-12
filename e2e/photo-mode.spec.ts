import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import AxeBuilder from '@axe-core/playwright';
for (const width of [1440, 390, 320]) {
  test.describe(`${width}px photo mode`, { tag: '@garage-detail' }, () => {
    test.use({
      viewport: { width, height: 844 },
      isMobile: width < 768,
      hasTouch: width < 768,
      deviceScaleFactor: width < 768 ? 2 : 1,
    });
    test('captures a real postcard, downloads it and restores the portfolio', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-10-13T18:00:00Z'));
      await page.route('**/_vercel/**', (r) => r.fulfill({ body: '' }));
      if (width < 768)
        await page.addInitScript(() => {
          Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
          Object.defineProperty(navigator, 'share', {
            configurable: true,
            value: async (data: ShareData) => {
              const file = data.files?.[0];
              if (!file || file.type !== 'image/png' || file.size < 1000)
                throw new Error('Invalid photo');
              document.documentElement.dataset.photoShared = file.name;
            },
          });
        });
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.toBlob;
        let fail = true;
        HTMLCanvasElement.prototype.toBlob = function (...args: Parameters<typeof original>) {
          if (fail) {
            fail = false;
            throw new Error('Simulated capture failure');
          }
          return original.apply(this, args);
        };
      });
      await page.goto('/?car=0');
      await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60000 });
      const trigger = page
        .getByRole('button', { name: 'Photo mode', exact: true })
        .filter({ visible: true });
      await trigger.click();
      const photo = page.getByRole('region', { name: 'Photo mode' });
      await expect(photo).toBeVisible();
      await expect(photo.getByRole('heading', { name: 'Ferrari F40' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeHidden();
      await expect(photo.getByRole('button', { name: 'Exit photo mode' })).toBeFocused();
      await expect(photo.getByText('Drag to frame your shot.', { exact: true })).toBeVisible({
        visible: width >= 768,
      });
      await expect(
        photo.getByText('Hold the car, then drag to frame.', { exact: true }),
      ).toBeVisible({
        visible: width < 768,
      });
      expect(
        (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze())
          .violations,
      ).toEqual([]);
      const camera = photo.getByRole('combobox', { name: 'Camera view' });
      const shutter = photo.getByRole('button', { name: 'Capture photo', exact: true });
      const bounds = (await shutter.boundingBox())!;
      expect(bounds.width).toBeGreaterThanOrEqual(64);
      expect(Math.abs(bounds.x + bounds.width / 2 - width / 2)).toBeLessThan(1);
      expect((await camera.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(camera.getByRole('option', { name: 'Rear three-quarter' })).toHaveCount(1);
      await expect(camera.getByRole('option', { name: 'Front wheel close-up' })).toHaveCount(1);
      await camera.selectOption('profile');
      await page.screenshot({ path: test.info().outputPath('photo-mode.png') });
      await shutter.click();
      await expect(photo.getByRole('status')).toHaveText('Capture is unavailable. Try again.');
      await expect(photo.getByRole('button', { name: 'Exit photo mode' })).toBeEnabled();
      await shutter.click();
      const preview = photo.getByRole('img', { name: 'Your showroom postcard' });
      await expect(preview).toBeVisible({ timeout: 20000 });
      await expect(photo.getByRole('heading', { name: 'Photo preview' })).toBeVisible();
      await expect(photo.getByRole('button', { name: 'Done', exact: true })).toBeVisible();
      const save = photo.getByRole('button', { name: 'Save photo', exact: true });
      await expect(save).toBeFocused();
      const naturalSize = await preview.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      });
      const frame = (await preview.boundingBox())!;
      expect(frame.y + frame.height).toBeLessThan((await save.boundingBox())!.y);
      await page.screenshot({ path: test.info().outputPath('photo-preview.png') });
      if (width < 768) {
        await photo.getByRole('button', { name: 'Share photo', exact: true }).click();
        await expect(page.locator('html')).toHaveAttribute(
          'data-photo-shared',
          'showroom-ferrari-f40.png',
        );
      }
      const download = page.waitForEvent('download');
      await save.click();
      const file = await download;
      expect(file.suggestedFilename()).toBe('showroom-ferrari-f40.png');
      await file.saveAs(test.info().outputPath('postcard.png'));
      const png = PNG.sync.read(await readFile((await file.path())!));
      expect([png.width, png.height]).toEqual(naturalSize);
      expect(Array.from(png.data.subarray(0, 4))).toEqual([237, 236, 228, 255]);
      expect(png.width).toBeGreaterThanOrEqual(width);
      expect(png.height).toBeGreaterThan(844);
      let red = 0;
      for (let i = 0; i < png.data.length; i += 4) {
        if (
          png.data[i] > 60 &&
          png.data[i] > png.data[i + 1] * 1.4 &&
          png.data[i] > png.data[i + 2] * 1.4
        )
          red++;
      }
      expect(red, 'the exported image contains the rendered red car').toBeGreaterThan(2000);
      await photo.getByRole('button', { name: 'Retake', exact: true }).click();
      await expect(shutter).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(photo).toHaveCount(0);
      await expect(trigger).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
      await page.evaluate(() => (location.hash = 'sec-contact'));
      await expect(page.locator('body')).toHaveAttribute('data-contact-view', 'visible');
      await page.keyboard.press('Control+k');
      await page.getByRole('combobox', { name: 'Search portfolio controls' }).fill('photo');
      await expect(page.getByRole('option', { name: /Photo mode/ })).toHaveCount(0);
    });
  });
}
