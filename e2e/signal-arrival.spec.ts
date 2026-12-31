import { expect } from '@playwright/test';
import { softwareSceneTest as test } from './softwareSceneTest';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const phone = width < 720;
  test.describe('Experience to Garage at ' + width, () => {
    test.use({
      viewport: { width, height },
      hasTouch: phone,
      isMobile: phone,
      reducedMotion: 'no-preference',
    });

    test('the chart reaches each rear lamp in both directions before the controls settle', async ({
      page,
    }) => {
      await page.goto('/?start=experience');
      await page.evaluate(() => document.fonts.ready);
      await page.keyboard.press('Shift');
      await expect(page.locator('#finale')).toHaveClass(/ready/, { timeout: 60000 });
      const move = async (fraction: number) =>
        page.evaluate(async (p) => {
          const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect();
          const from = rect('.xp').top - rect('.siteNav').height;
          scrollBy({ top: from + p * (rect('.last').top - from), behavior: 'instant' });
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          const dot = document.querySelector<SVGCircleElement>('#head')!;
          const stage = rect('.stage');
          return {
            x: dot.cx.baseVal.value - stage.left,
            y: dot.cy.baseVal.value - scrollY - stage.top,
            opacity: Number(getComputedStyle(dot).opacity),
            title: Number(getComputedStyle(document.querySelector('.carCopy')!).opacity),
            gap: rect('.rows').bottom - stage.top,
          };
        }, fraction);

      const middle = await move(0.36);
      expect(middle.opacity).toBeGreaterThan(0.85);
      expect(middle.x).toBeLessThan(width * 0.86);
      expect(middle.gap).toBeGreaterThan(0);
      expect((await move(0)).opacity).toBe(0);
      await expect(page.locator('.xp .stream circle')).toHaveCSS('opacity', '1');
      // Positions measured on the rendered models, independent of the path generator.
      const lamps = phone
        ? [
            [271, 505],
            [335, 501],
            [250, 542],
          ]
        : [
            [1199, 529],
            [1292, 495],
            [1072, 601],
          ];
      for (const [index, [x, y]] of lamps.entries()) {
        if (index) {
          const pick = page.locator('[data-car-pick="' + index + '"]');
          await pick.click();
          await expect(page.locator('.garage')).toHaveAttribute('data-car', String(index));
          await expect(pick).not.toHaveAttribute('aria-busy', 'true');
        }
        const landing = await move(0.73);
        expect(landing.opacity).toBeGreaterThan(0.5);
        expect(landing.title).toBeLessThan(0.1);
        expect(Math.hypot(landing.x - x, landing.y - y)).toBeLessThan(phone ? 5 : 10);
        await move(0.48);
        const reverse = await move(0.73);
        expect(Math.hypot(reverse.x - landing.x, reverse.y - landing.y)).toBeLessThan(3);
        const garage = await move(1);
        expect(garage.opacity).toBe(0);
        expect(garage.title).toBe(1);
      }
    });
  });
}
