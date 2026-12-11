import { expect, test } from '@playwright/test';
import {
  clickStudioAdvanced,
  openCarDetails,
  openStudioMenu,
  openStudioCamera,
} from './studioControls';

for (const width of [1440, 390]) {
  const phone = width < 768;
  test.describe(`Garage continuity at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 }, hasTouch: phone, isMobile: phone });

    test('retains the outgoing car name and the rear lens on a slow swap @garage-detail', async ({
      page,
    }) => {
      let release = () => {};
      const hold = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route('**/mercedes-benz-w198-300-sl.glb', async (route) => {
        await hold;
        await route.continue();
      });
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      try {
        await page.goto('/?garage=studio&car=0');
        const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
        await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
        const camera = await openStudioCamera(studio);
        await camera.getByRole('button', { name: 'Rear', exact: true }).click();
        await page.keyboard.press('Escape');
        await studio.getByRole('button', { name: 'Choose car', exact: true }).click();
        const picker = page.getByRole('dialog', { name: 'Pick your ride.' });
        await picker.getByRole('button', { name: /^Show Mercedes 300 SL,/ }).click();
        await expect(picker).toBeHidden();
        const status = studio.getByRole('status').filter({ hasText: 'Loading Mercedes 300 SL' });
        await expect(status).toBeVisible();
        await expect(status.getByRole('progressbar', { name: 'Car download' })).toBeVisible();
        const title = studio
          .getByRole('heading', { name: 'Ferrari F40', exact: true })
          .filter({ visible: true });
        const titleBox = (await title.boundingBox())!;
        const statusBox = (await status.boundingBox())!;
        expect(statusBox.y).toBeGreaterThanOrEqual(titleBox.y + titleBox.height - 1);
        expect(statusBox.y - titleBox.y - titleBox.height).toBeLessThan(28);
        await expect(page.locator('.studio-car-swap')).toBeVisible();
        await expect(
          studio.getByText('Ferrari F40', { exact: true }).filter({ visible: true }),
        ).toBeVisible();
        release();
        await expect(
          studio.getByText('Mercedes 300 SL', { exact: true }).filter({ visible: true }),
        ).toBeVisible({
          timeout: 60_000,
        });
        await expect(studio).toHaveAttribute('data-ready', 'true');
        await expect(status).toHaveCount(0);
        await clickStudioAdvanced(studio, 'Share shot');
        const url = new URL(
          await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue(),
        );
        expect(url.searchParams.get('car')).toBe('1');
        expect(url.searchParams.get('camera')).toBe('profile');
        expect(Number(url.searchParams.get('yaw'))).toBeCloseTo(2.53, 2);
      } finally {
        release();
      }
    });

    test(
      'shares the signature camera and lighting together',
      { tag: '@garage-detail' },
      async ({ page }) => {
        await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
        await page.goto('/?garage=studio&car=3');
        const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
        await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
        await openCarDetails(studio);
        const signature = studio.getByRole('button', {
          name: 'Signature view',
          exact: true,
        });
        const lighting = studio
          .getByRole('group', { name: 'Garage lighting' })
          .getByRole('button', { name: 'After Hours', exact: true });
        await expect(signature).toBeVisible();
        await signature.click();
        await openStudioMenu(studio);
        await lighting.click();
        await openStudioMenu(studio);
        await expect(lighting).toHaveAttribute('aria-pressed', 'true');
        if (phone) await page.keyboard.press('Escape');
        await clickStudioAdvanced(studio, 'Share shot');
        const url = new URL(
          await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue(),
        );
        expect(url.searchParams.get('car')).toBe('3');
        expect(url.searchParams.get('camera')).toBe('wheel');
        expect(url.searchParams.get('studioLook')).toBe('night');
        expect(Number(url.searchParams.get('yaw'))).toBeCloseTo(0.96, 2);
        await page.goto(url.toString());
        await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
        await openStudioMenu(studio);
        await expect(lighting).toHaveAttribute('aria-pressed', 'true');
        if (phone) await page.keyboard.press('Escape');
        await expect(
          studio.getByText('Porsche 911 RWB', { exact: true }).filter({ visible: true }),
        ).toBeVisible();
      },
    );
  });
}
