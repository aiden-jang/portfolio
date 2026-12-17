import { expect, test, type Page } from '@playwright/test';
import { softwareSceneTest } from './softwareSceneTest';
import {
  clickStudioAdvanced,
  openStudioAdvanced,
  openStudioExhibits,
  selectStudioExhibit,
} from './studioControls';

for (const width of [1440, 390]) {
  const phone = width < 768;
  test.describe(`Studio exhibits at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 }, isMobile: phone, hasTouch: phone });

    async function openStudio(page: Page) {
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      await page.goto('/?car=0');
      await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
      await page
        .getByRole('button', { name: 'Enter garage', exact: true })
        .filter({ visible: true })
        .click();
      const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
      const button = (name: string) => studio.getByRole('button', { name, exact: true });
      const picker = button(phone ? 'Studio menu' : 'Studio exhibits');
      const ready = () => expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
      const open = async (label: string) => {
        await selectStudioExhibit(studio, label);
        await expect(studio.getByRole('heading', { name: label, exact: true })).toBeVisible();
        await ready();
      };

      await ready();
      const advanced = await openStudioAdvanced(studio);
      await expect(advanced.getByRole('button', { name: 'Long lens' })).toBeVisible();
      await advanced.getByRole('button', { name: phone ? 'Close More' : 'Close Advanced' }).click();
      await expect(picker).toBeVisible({ timeout: 6000 });
      return { studio, button, picker, ready, open };
    }

    test('compares the Porsche Lineup and returns to the current pairing', async ({ page }) => {
      const { studio, button, picker, ready, open } = await openStudio(page);
      await picker.focus();
      await open('Porsche Lineup');
      await expect(picker).toBeFocused();
      await expect(studio.getByText('Matched wheelbases')).toBeVisible();
      await button('930 Turbo').click();
      await button('911 RWB').click();
      await expect(button('911 RWB')).toHaveAttribute('aria-pressed', 'true');
      await button('Both').click();
      await expect(button('Both')).toHaveAttribute('aria-pressed', 'true');
      await button('Current Lineup').click();
      await ready();
      await expect(
        studio.getByText('Ferrari F40 & Red Bull RB16B').filter({ visible: true }),
      ).toBeVisible();
    });

    test('explores the Miata cockpit and the brake reveal', async ({ page }) => {
      const { studio, button, open } = await openStudio(page);
      const exhibits = await openStudioExhibits(studio);
      await expect(exhibits.getByRole('button', { name: 'Dusk lighting' })).toHaveCount(0);
      const photos = exhibits.locator('.studio-gallery-shots img');
      await expect(photos).toHaveCount(3);
      const [first, second] = await photos.evaluateAll((images) =>
        images.map((image) => image.getBoundingClientRect().toJSON()),
      );
      expect(first.width).toBeGreaterThan(width * (phone ? 0.8 : 0.25));
      if (phone) expect(second.top).toBeGreaterThan(first.bottom);
      else expect(second.top).toBeCloseTo(first.top, 0);
      const all = exhibits.getByRole('group', { name: 'All exhibits' });
      await expect(all.getByRole('heading')).toHaveText([
        'Look closer',
        'Compare',
        'Lighting and camera',
      ]);
      const wedges = all.getByRole('button', { name: 'Wedge profiles' });
      await wedges.click();
      const profiles = exhibits.getByRole('group', { name: 'Wedge profiles' });
      await expect(profiles).toBeInViewport();
      await profiles.getByRole('button', { name: 'Porsche 917K' }).click();
      await expect(exhibits.getByRole('img', { name: 'Porsche 917K in profile' })).toBeVisible();
      await wedges.click();
      await expect(profiles).toHaveCount(0);
      await exhibits.getByRole('button', { name: 'Close', exact: true }).click();
      if (phone) await page.keyboard.press('Escape');

      await open('Miata cockpit');
      await button('Exterior').click();
      await button('Cockpit').click();
      await expect(button('Cockpit')).toHaveAttribute('aria-pressed', 'true');

      await open('Brake reveal');
      await button('Straighten front wheel').click();
      await expect(button('Straight')).toHaveAttribute('aria-pressed', 'true');
      await button('Turn front wheel').click();
      await expect(button('Turned')).toHaveAttribute('aria-pressed', 'true');
    });

    const wearTest = phone ? test : softwareSceneTest;
    wearTest(
      'restores the Corvette wear shot and returns to the original Garage',
      async ({ page }) => {
        const { studio, button, ready, open } = await openStudio(page);
        await open('Corvette race wear');
        await button('Wheel close-up').click();
        await button('Clean').click();
        await clickStudioAdvanced(studio, 'Share shot');
        const link = await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue();
        await page.goto(link);
        await ready();
        await expect(button('Wheel close-up')).toHaveAttribute('aria-pressed', 'true');
        await expect(button('Clean')).toHaveAttribute('aria-pressed', 'true');
        await selectStudioExhibit(studio, 'Free orbit');
        await ready();
        const advanced = await openStudioAdvanced(studio);
        await expect(advanced.getByRole('button', { name: 'Long lens' })).toBeVisible();
        await advanced
          .getByRole('button', { name: phone ? 'Close More' : 'Close Advanced' })
          .click();
        await button('Choose car').click();
        const cars = page.getByRole('dialog', { name: 'Pick your ride.' });
        await expect(cars.locator('.car-option')).toHaveCount(12);
        await page.keyboard.press('Escape');
        await button('Back to portfolio').click();
        await expect(studio).toHaveCount(0);
        await expect(
          page
            .getByRole('button', { name: /^Browse cars\. Ferrari F40/ })
            .filter({ visible: true }),
        ).toBeVisible();
      },
    );

    test('opens the photographed F40 shot and shares the adjusted angle', async ({ page }) => {
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      await page.goto('/?garage=studio&car=0');
      const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
      await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
      const photo = studio.getByRole('button', { name: 'Photo', exact: true });
      if (phone) {
        await expect(photo).toBeHidden();
        const more = await openStudioAdvanced(studio);
        await expect(more.getByRole('button', { name: 'Photo', exact: true })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(studio.getByRole('button', { name: 'More', exact: true })).toBeFocused();
        await expect(
          studio.getByRole('heading', { name: 'Ferrari F40', exact: true }),
        ).toBeVisible();
      }
      const trigger = studio.getByRole('button', { name: 'Studio exhibits', exact: true });
      const gallery = await openStudioExhibits(studio);
      const shot = gallery.getByRole('button', { name: /^F40 rear louvers/ });
      await expect(shot).toBeVisible();
      await expect
        .poll(() => shot.locator('img').evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(640);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      if (phone) {
        await page.keyboard.press('Escape');
        await expect(
          studio.getByRole('button', { name: 'Studio menu', exact: true }),
        ).toBeFocused();
      }
      await openStudioExhibits(studio);
      await shot.click();
      const heading = studio.getByRole('heading', { name: 'Rear louvers', exact: true });
      await expect(heading).toBeVisible();

      const stage = studio.getByRole('region', { name: 'Drag to orbit' });
      await stage.press('ArrowLeft');
      await expect(photo).toBeVisible({ visible: !phone });
      await clickStudioAdvanced(studio, 'Share shot');
      const link = new URL(
        await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue(),
      );
      expect(link.searchParams.get('louvers')).toBe('1');
      const moved = Number(link.searchParams.get('yaw'));
      expect(moved).toBeLessThan(3.04);
      await page.goto(link.toString());
      await expect(heading).toBeVisible();
      await expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
      await clickStudioAdvanced(studio, 'Share shot');
      const reopened = new URL(
        await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue(),
      );
      expect(Number(reopened.searchParams.get('yaw'))).toBeCloseTo(moved, 3);
    });
  });
}
