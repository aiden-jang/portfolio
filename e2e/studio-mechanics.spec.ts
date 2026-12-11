import { expect, test, type Locator } from '@playwright/test';
import {
  clickStudioAdvanced,
  openStudioExhibits,
  openStudioMenu,
  selectStudioExhibit,
} from './studioControls';

async function expectSeparateControls(studio: Locator) {
  const collisions = await studio.getByRole('button').evaluateAll((buttons) => {
    const boxes = buttons.map((button) => ({
      name: button.getAttribute('aria-label') || button.textContent?.trim(),
      bounds: button.getBoundingClientRect(),
    }));
    return boxes.flatMap(({ name, bounds }, index) =>
      boxes.slice(index + 1).flatMap(({ name: other, bounds: next }) => {
        const width = Math.min(bounds.right, next.right) - Math.max(bounds.left, next.left);
        const height = Math.min(bounds.bottom, next.bottom) - Math.max(bounds.top, next.top);
        return width > 1 && height > 1 ? [[name, other]] : [];
      }),
    );
  });
  expect(collisions, 'visible Garage buttons have separate tap targets').toEqual([]);
}

for (const width of [1440, 390]) {
  const phone = width < 768;
  test.describe(`Studio mechanics at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 }, hasTouch: phone, isMobile: phone });
    test('reopens both race wings at the shared state', async ({ page }) => {
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      await page.goto('/?garage=studio&car=0');
      const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
      const button = (name: string) => studio.getByRole('button', { name, exact: true });
      const ready = () => expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });

      await selectStudioExhibit(studio, 'Rear wings');
      await expect(button('F40 deck')).toHaveAttribute('aria-pressed', 'true');
      await button('Race pairing').click();
      await ready();
      await expect(
        studio.getByText('Red Bull RB16B & Ferrari F1-75').filter({ visible: true }),
      ).toBeVisible();
      await button('Open DRS').click();
      await clickStudioAdvanced(studio, 'Share shot');
      const url = await studio.getByRole('textbox', { name: 'Exact shot link' }).inputValue();
      await page.goto(url);
      await ready();
      await expect(button('Close DRS')).toHaveAttribute('aria-pressed', 'true');
    });

    test('switches the Miata lights and opens the fixed-angle comparison', async ({ page }) => {
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      await page.goto('/?garage=studio&exhibit=lamps');
      const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
      const button = (name: string) => studio.getByRole('button', { name, exact: true });
      await expect(studio).toBeVisible();
      await button('Raise lights').click();
      await expect(button('Lower lights')).toHaveAttribute('aria-pressed', 'true');
      await button('Compare states').click();
      const comparison = page.getByRole('dialog', { name: 'Miata pop-up headlights' });
      await expect(comparison).toBeVisible();
      await expect
        .poll(() =>
          comparison.getByRole('img').evaluate((image) => (image as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(comparison).toBeHidden();
      await expect(studio).toBeVisible();
    });

    test('aligns the Porsche front axles and makes fine detail configurable', async ({ page }) => {
      await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
      await page.goto('/?garage=studio&exhibit=porsche');
      const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
      const button = (name: string) => studio.getByRole('button', { name, exact: true });
      const ready = () => expect(studio).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
      await ready();
      await button('Align front axles').click();
      await ready();
      await expect(button('Front axle guide')).toHaveAttribute('aria-pressed', 'true');
      if (phone) {
        await expect(button('911 RWB')).toBeVisible();
        await expect(button('Lineup')).toBeVisible();
        await expectSeparateControls(studio);
      }
      await button('Front axle guide').click();
      await expect(button('Front axle guide')).toHaveAttribute('aria-pressed', 'false');

      await selectStudioExhibit(studio, 'Fine detail');
      await ready();
      await button('RWB spokes').click();
      await ready();
      await expect(button('Smooth edges')).toHaveAttribute('aria-pressed', 'true');
      await button('Smooth edges').click();
      await expect(button('Smooth edges')).toHaveAttribute('aria-pressed', 'false');
    });
  });
}

test.describe('Studio tour on a short phone', () => {
  test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });

  test('keeps the next stop reachable during the aligned Porsche comparison', async ({ page }) => {
    await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
    await page.goto('/?garage=studio&car=0');
    const studio = page.getByRole('dialog', { name: 'Garage Studio', exact: true });
    const gallery = await openStudioExhibits(studio);
    await gallery.getByRole('button', { name: 'Take the four-stop Studio tour' }).click();
    const tour = studio.getByRole('region', { name: 'Guided Studio visit' });
    const next = tour.getByRole('button', { name: 'Next stop' });
    await expect(tour.getByText('F40 rear louvers')).toBeVisible();
    await expect(next).toBeEnabled({ timeout: 60_000 });
    await next.click();
    await expect(tour.getByText('Miata pop-up headlights')).toBeVisible();
    await expect(next).toBeEnabled({ timeout: 60_000 });
    await next.click();
    await expect(tour.getByText('Porsche silhouettes')).toBeVisible();
    await expect(next).toBeEnabled({ timeout: 60_000 });
    const porsche = studio.getByRole('button', { name: '911 RWB', exact: true });
    await expect(porsche).toBeHidden();
    await expectSeparateControls(studio);
    await openStudioMenu(studio);
    await porsche.click();
    await expect(porsche).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(studio.getByRole('button', { name: 'Studio menu' })).toBeFocused();
    await expect(next).toBeInViewport({ ratio: 1 });
    await next.click();
    await expect(tour.getByText('The reflection pass')).toBeVisible();
  });
});
