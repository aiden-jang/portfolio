import { expect } from '@playwright/test';
import { softwareSceneTest as test } from './softwareSceneTest';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const phone = width < 720;
  test.describe('Iodine to Experience at ' + width, () => {
    test.use({
      viewport: { width, height },
      hasTouch: phone,
      isMobile: phone,
      reducedMotion: 'no-preference',
    });

    test('the edit flows into the chart, follows Undo and reconnects on reverse', async ({
      page,
    }) => {
      await page.goto('/?start=iodine');
      const undo = page.locator('.source .undo');
      await expect(undo).toBeInViewport();
      await page.evaluate(() => document.fonts.ready);
      await page.keyboard.press('Shift');
      const bounds = await page.evaluate(() => ({
        from: scrollY,
        to:
          scrollY +
          document.querySelector('.xp')!.getBoundingClientRect().top -
          document.querySelector('.siteNav')!.getBoundingClientRect().height,
      }));
      const scroll = (p: number) =>
        page.evaluate(
          async (y) => {
            window.scrollTo(0, y);
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          },
          bounds.from + (bounds.to - bounds.from) * p,
        );
      const connection = () =>
        page.evaluate(() => {
          const row = document.querySelector('.source .editrow')!;
          const call = row.querySelector('mark')!;
          const anchor = call.textContent ? call : row.querySelector('.identifier')!;
          const rect = anchor.getBoundingClientRect();
          const path = document.querySelector<SVGPathElement>('#editTrace')!;
          const start = path.getPointAtLength(0);
          const end = path.getPointAtLength(path.getTotalLength());
          const chart = document.querySelector('.xp .stream')!.getBoundingClientRect();
          const origin = path.getScreenCTM()!;
          return {
            x: Math.abs(start.matrixTransform(origin).x - rect.right),
            y: Math.abs(start.matrixTransform(origin).y - rect.bottom),
            gap: Math.hypot(
              end.matrixTransform(origin).x - chart.left,
              end.matrixTransform(origin).y - (chart.top + chart.height / 2),
            ),
            visible: Number(getComputedStyle(path).opacity) > 0,
          };
        });
      const check = async () => {
        const line = await connection();
        expect(line.visible).toBe(true);
        expect(line.x).toBeLessThan(1.5);
        expect(line.y).toBeLessThan(3);
        expect(line.gap).toBeLessThan(1.5);
      };
      await scroll(0.27);
      await check();
      // The chart occupies its final space before the moving line reaches it.
      const strands = page.locator('.xp .stream path').first();
      await expect(strands).toBeHidden({ timeout: 1500 });
      const toggle = () => (phone ? undo.tap() : undo.click());
      await toggle();
      await expect(page.locator('.source .status')).toContainText('Agent notified');
      // Undo updates the status synchronously and redraws the trace on the next frame.
      await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => done())));
      await check();
      await toggle();
      await expect(page.locator('.source mark')).toHaveText('.trim()');
      await scroll(0.55);
      await check();
      await expect(page.locator('.source mark')).toBeInViewport();
      await expect(strands).toBeVisible();
      await expect(page.locator('#requestGlow')).not.toHaveAttribute(
        'gradientTransform',
        'translate(0.00,0)',
      );
      await scroll(1);
      await expect(page.locator('.xp .stream circle')).toHaveCSS('opacity', '1');
      await scroll(0.27);
      await check();
      await expect(strands).toBeHidden();
      const before = await page.evaluate(() => scrollY);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(strands).toBeVisible();
      await expect(page.locator('.source mark')).toBeInViewport();
      await expect(page.locator('#editTrace')).toHaveCSS('opacity', '0');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect.poll(() => page.evaluate((y) => Math.abs(scrollY - y), before)).toBeLessThan(3);
      await check();
      await scroll(0);
      await expect(page.locator('#editTrace')).toHaveCSS('opacity', '0');
      await expect(strands).toBeHidden();
    });
    if (phone)
      test('the phone chart precedes the request count with and without motion', async ({
        page,
      }) => {
        await page.goto('/?start=experience');
        const chart = page.locator('.xp .stream');
        for (const reducedMotion of ['no-preference', 'reduce'] as const) {
          await page.emulateMedia({ reducedMotion });
          await expect(chart).toBeInViewport();
          await expect(page.locator('.xp .stream circle')).toHaveCSS('opacity', '1');
          const gap = await chart.evaluate(
            (node) =>
              document.querySelector('.metric h2')!.getBoundingClientRect().top -
              node.getBoundingClientRect().bottom,
          );
          expect(gap).toBeGreaterThan(0);
        }
      });
  });
}

test('the light clears the restored edit status on a landscape phone', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?start=iodine');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.source .undo').click();
  const message = page.locator('.source .status > span');
  await expect(message).toHaveText('Agent notified');
  await page.evaluate(() => window.scrollBy(0, 110));
  await expect
    .poll(() =>
      page.locator('#editTrace').evaluate((node) => Number(getComputedStyle(node).opacity)),
    )
    .toBeGreaterThan(0.1);
  const clear = await message.evaluate((node) => {
    const text = document.createRange();
    text.selectNodeContents(node);
    const label = text.getBoundingClientRect();
    const line = document.querySelector<SVGPathElement>('#editTrace')!;
    const matrix = line.getScreenCTM()!;
    const length = line.getTotalLength();
    for (let i = 0; i <= 120; i++) {
      const point = line.getPointAtLength((length * i) / 120).matrixTransform(matrix);
      if (
        point.y > label.top - 4 &&
        point.y < label.bottom + 4 &&
        point.x > label.left - 4 &&
        point.x < label.right + 4
      )
        return false;
    }
    return true;
  });
  expect(clear).toBe(true);
});
