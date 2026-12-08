import { expect, test, type Page } from '@playwright/test';
import {
  clickStudioAdvanced,
  openStudioAdvanced,
  openStudioControls,
  selectStudioExhibit,
} from './studioControls';
import { readFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import { captureShowroom } from './showroomFrame';
import { softwareSceneTest } from './softwareSceneTest';

softwareSceneTest(
  'Garage opens a rendered car, changes camera and returns to Intro',
  async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 844 });
    await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
    await page.goto('/');
    const garage = page.getByRole('button', { name: 'Garage controls', exact: true }).filter({
      visible: true,
    });
    await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
    await garage.click();

    const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
    await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
    const rear = studio
      .getByRole('button', { name: 'Rear', exact: true })
      .filter({ visible: true });
    await rear.click();
    await clickStudioAdvanced(studio, 'Share shot');
    const shot = new URL(
      await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue(),
    );
    expect(Number(shot.searchParams.get('yaw'))).toBeCloseTo(2.53, 2);
    await studio.getByRole('button', { name: 'Back to portfolio', exact: true }).click();

    await expect(studio).toBeHidden();
    await expect(garage).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeVisible();
  },
);

for (const width of [1440, 390]) {
  const phone = width < 768;
  test.describe(`Garage Studio at ${width}px`, { tag: '@garage-detail' }, () => {
    test.use({ viewport: { width, height: 844 }, isMobile: phone, hasTouch: phone });

    async function openStudio(page: Page) {
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      await page.goto('/?car=0&paint=%23702c43&light=night');
      const garage = page
        .getByRole('button', { name: 'Garage controls', exact: true })
        .filter({ visible: true });
      await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
      await garage.click();
      const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
      const button = (name: string) =>
        studio.getByRole('button', { name, exact: true }).filter({ visible: true });
      const ready = () => expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
      await ready();
      for (const angle of ['Front', 'Side', 'Rear']) await expect(button(angle)).toBeEnabled();
      await expect(button('Advanced')).toBeVisible();
      const frontBefore = phone ? await button('Front').boundingBox() : null;
      await openStudioControls(studio);
      if (frontBefore) {
        const frontAfter = (await button('Front').boundingBox())!;
        expect(Math.abs(frontAfter.x - frontBefore.x)).toBeLessThan(2);
        expect(Math.abs(frontAfter.y - frontBefore.y)).toBeLessThan(2);
      }
      await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeHidden();
      return { studio, button, garage, ready };
    }

    test('switches walkaround cameras, render passes and blackout lighting', async ({ page }) => {
      const { studio, button } = await openStudio(page);
      const looks = studio.getByRole('group', { name: 'Garage lighting' });
      const day = looks.getByRole('button', { name: 'Studio', exact: true });
      const night = looks.getByRole('button', { name: 'After Hours', exact: true });
      await expect(night).toHaveAttribute('aria-pressed', 'true');
      await day.click();
      await expect(day).toHaveAttribute('aria-pressed', 'true');
      await night.click();
      await expect(night).toHaveAttribute('aria-pressed', 'true');
      await expect(studio.getByText('AJ / Garage', { exact: true })).toBeVisible();
      await expect(button('Wheel height')).toHaveAttribute('aria-pressed', 'true');
      await button('Standard height').click();
      await expect(button('Standard height')).toHaveAttribute('aria-pressed', 'true');
      const clip = {
        x: Math.round(width * 0.69),
        y: 505,
        width: Math.round(width * 0.13),
        height: 44,
      };
      await expect
        .poll(async () => {
          const image = PNG.sync.read(await page.screenshot({ clip }));
          let light = 0;
          for (let i = 0; i < image.data.length; i += 4) light += image.data[i];
          return light / (image.data.length / 4);
        })
        .toBeGreaterThan(12);
      await button('Rear').click();
      await clickStudioAdvanced(studio, 'Render study');
      for (const pass of ['Clay', 'Shadows', 'Reflection']) {
        await button(pass).click();
        await expect(button(pass)).toHaveAttribute('aria-pressed', 'true');
      }
      await button('Done').click();
      await selectStudioExhibit(studio, 'Blackout');
      await expect(studio.getByRole('heading', { name: 'Blackout', exact: true })).toBeVisible();
      await button('Back to Walkaround').click();
      await expect(looks).toBeVisible();
      await expect(button('Studio exhibits')).toBeFocused();
    });

    test('restores a shared mechanical shot and returns to the portfolio', async ({ page }) => {
      const { studio, button, ready } = await openStudio(page);
      await button('RB16B details').click();
      await ready();
      await button('Open DRS').click();
      await clickStudioAdvanced(studio, 'Share shot');
      const link = new URL(
        await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue(),
      );
      expect(link.searchParams.get('part')).toBe('up');
      expect(link.searchParams.get('garage')).toBe('studio');
      await page.goto(link.toString());
      await ready();
      await openStudioControls(studio);
      await expect(button('Close DRS')).toHaveAttribute('aria-pressed', 'true');
      await button('Back to portfolio').click();
      await expect(studio).toBeHidden();
      await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeVisible();
    });

    test('saves a framed Lineup photo and restores the showroom', async ({ page }) => {
      const { studio, button, garage, ready } = await openStudio(page);
      await button('Lineup').click();
      await ready();
      await button('Overhead').click();
      await expect(button('Overhead')).toHaveAttribute('aria-pressed', 'true');
      await button('Axle guides').click();
      await expect(button('Axle guides')).toHaveAttribute('aria-pressed', 'true');
      await button('Photo').click();
      if (!phone) await button('Landscape 16:9').click();
      await button('Capture').click();
      const photograph = studio.getByRole('img', { name: 'Captured studio photograph' });
      const failed = studio.getByText('Photo could not be captured. Try again.', { exact: true });
      await expect(photograph.or(failed)).toBeVisible({ timeout: 60_000 });
      await expect(failed).toBeHidden();
      await expect(photograph).toBeVisible();
      const captured = await photograph.getAttribute('src');
      const crop = studio.getByRole('group', { name: 'Photo crop. Use arrows to reframe.' });
      await expect(crop).toBeFocused();
      await expect(button('Lineup')).toBeHidden();
      await crop.press('ArrowDown');
      await expect(photograph).toHaveCSS('object-position', '50% 45%');
      await button(phone ? 'Wide 16:9' : 'Portrait 4:5').click();
      await expect(photograph).toHaveAttribute('src', captured!);
      await button('Center').click();
      await expect(photograph).toHaveCSS('object-position', '50% 50%');
      const download = page.waitForEvent('download');
      await button('Save photo').click();
      const saved = await download;
      const { width: photoWidth, height: photoHeight } = PNG.sync.read(
        await readFile((await saved.path())!),
      );
      expect(photoWidth / photoHeight).toBeCloseTo(phone ? 16 / 9 : 4 / 5, 2);

      await button('Done').click();
      await button('Back to portfolio').click();
      await expect(studio).toHaveCount(0);
      await expect(garage).toBeFocused();
      await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeVisible();
      await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('#702c43');
      expect(new URL(page.url()).searchParams.get('light')).toBe('night');
    });
  });
}

for (const width of [1440, 390]) {
  const phone = width < 768;
  test.describe(`Studio materials and cameras at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 }, isMobile: phone, hasTouch: phone });

    softwareSceneTest(
      'compares finishes, zooms into the F40 deck, and shares the camera',
      { tag: '@garage-detail' },
      async ({ page }) => {
        await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
        await page.goto('/?garage=studio&car=0');
        const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
        const button = (name: string) =>
          studio.getByRole('button', { name, exact: true }).filter({ visible: true });
        const ready = () =>
          expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
        await ready();
        await openStudioControls(studio);

        const capture = () => captureShowroom(page, process.env.CI ? 20_000 : 8_000);
        const expectSceneChange = async (before: PNG, minimum: number) => {
          await expect(async () => {
            const after = await capture();
            expect(after.width).toBe(before.width);
            expect(after.height).toBe(before.height);
            const row = after.width * 4;
            const start = Math.round((248 / 844) * after.height) * row;
            const end = Math.round((590 / 844) * after.height) * row;
            let changed = 0;
            for (let i = start; i < end; i += 4)
              if (Math.abs(before.data[i] - after.data[i]) > 12) changed++;
            expect(changed * ((width * 844) / (after.width * after.height))).toBeGreaterThan(
              minimum,
            );
          }).toPass({ timeout: process.env.CI ? 45_000 : 20_000 });
        };
        await clickStudioAdvanced(studio, 'Render study');
        const refined = await capture();
        await button('Current').click();
        await expectSceneChange(refined, 200);
        const current = await capture();
        await button('Refined').click();
        await expectSceneChange(current, 200);
        await button('Done').click();

        await clickStudioAdvanced(studio, 'Long lens');
        const advanced = await openStudioAdvanced(studio);
        await expect(advanced.getByRole('button', { name: 'Long lens' })).toHaveAttribute(
          'aria-pressed',
          'true',
        );
        await advanced.getByRole('button', { name: 'Close Advanced' }).click();
        await button('Rear deck').click();
        await expect(button('Rear deck')).toHaveAttribute('aria-pressed', 'true');
        const deck = await capture();
        await button('Zoom in').click();
        await expectSceneChange(deck, 500);

        await clickStudioAdvanced(studio, 'Render study');
        await button('Current').click();
        await button('Done').click();
        await clickStudioAdvanced(studio, 'Share shot');
        const field = studio.getByRole('textbox', { name: 'Exact shot link' });
        const url = new URL(await field.inputValue());
        expect(url.searchParams.get('camera')).toBe('deck');
        expect(url.searchParams.get('finish')).toBe('current');
        expect(Number(url.searchParams.get('zoom'))).toBeLessThan(1);
        await page.goto(url.toString());
        await expect(studio).toBeVisible();
        await openStudioControls(studio);
        await expect(button('Rear deck')).toHaveAttribute('aria-pressed', 'true');
        await clickStudioAdvanced(studio, 'Render study');
        await expect(button('Current')).toHaveAttribute('aria-pressed', 'true');
      },
    );

    test(
      'shares a Lineup glide position and returns to the portfolio',
      { tag: '@garage-detail' },
      async ({ page }) => {
        await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
        await page.goto('/?garage=studio&scene=lineup');
        const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
        const button = (name: string) =>
          studio.getByRole('button', { name, exact: true }).filter({ visible: true });
        await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
        await openStudioControls(studio);
        await button('Glide view').click();
        const stage = studio.getByRole('region', { name: 'Drag to orbit' });
        await stage.focus();
        await stage.press('ArrowRight');
        await stage.press('ArrowRight');
        await clickStudioAdvanced(studio, 'Share shot');
        const field = studio.getByRole('textbox', { name: 'Exact shot link' });
        const glide = new URL(await field.inputValue());
        expect(glide.searchParams.get('camera')).toBe('glide');
        expect(Number(glide.searchParams.get('opening'))).toBeGreaterThan(0);
        await button('Free orbit').click();
        await button('Overhead').click();
        await expect(button('Overhead')).toHaveAttribute('aria-pressed', 'true');
        await expect(button('Axle guides')).toBeVisible();
        await button('Back to portfolio').click();
        await expect(studio).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeVisible();
      },
    );
  });
}
