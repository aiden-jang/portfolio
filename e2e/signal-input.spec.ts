import { expect } from '@playwright/test';
import { softwareSceneTest as test } from './softwareSceneTest';

for (const phone of [false, true]) {
  test.describe(phone ? 'Phone input' : 'Desktop input', () => {
    test.use({
      viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: phone,
      isMobile: phone,
      reducedMotion: 'no-preference',
    });

    test('a small scroll past Work leaves Meanwhile readable and interactive in both directions', async ({
      page,
    }) => {
      await page.goto('/?start=work');
      await page.evaluate(() => document.fonts.ready);
      const index = page.locator('.indexLink');
      const emsc = page.locator('[data-report="1"]');
      const story = page.locator('[data-story="meanwhile"]');
      const activate = (control: typeof index) => (phone ? control.tap() : control.click());
      await expect(index).toBeInViewport();
      await page.keyboard.press('Shift');
      const start = await page.evaluate(() => scrollY);
      const scroll = (offset: number) =>
        page.evaluate(async (y) => {
          window.scrollTo(0, y);
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
        }, start + offset);
      await scroll(phone ? 120 : 150);
      await expect(page.locator('.passage > .sectionLine')).toHaveCSS('opacity', '1', {
        timeout: 3000,
      });
      await activate(index);
      await expect(page.locator('#allProjects')).toBeVisible();
      await activate(page.locator('.collection-close'));
      await expect(page.locator('#allProjects')).toBeHidden();
      const reading = phone ? 150 : 185;
      await scroll(reading);
      await activate(emsc);
      await expect(page.locator('.sounding output')).toHaveText('71.0 km');
      await activate(story);
      await expect(page).toHaveURL(/work\/meanwhile\/\?agency=EMSC/);
      await page.goBack();
      await expect(story).toBeFocused();
      await scroll(phone ? 306 : 360);
      await expect(page.locator('.readings')).not.toHaveCSS('opacity', '1');
      await activate(page.locator('[data-report="0"]'));
      await expect(page.locator('.sounding output')).toHaveText('54.7 km');
      await scroll(phone ? 680 : 920);
      await expect(page.locator('.orbit')).toHaveJSProperty('inert', true);
      await scroll(reading);
      await expect(page.locator('.readings')).toHaveCSS('opacity', '1');
      await activate(emsc);
      await expect(page.locator('.sounding output')).toHaveText('71.0 km');
    });

    test('the latest featured car wins while a previous download is pending', async ({ page }) => {
      let release!: () => void;
      const hold = new Promise<void>((resolve) => (release = resolve));
      const porsche = '**/models/porsche-992-gt3-rs.glb';
      await page.route(porsche, async (route) => {
        await hold;
        await route.abort();
      });
      const select = (i: number) => {
        const button = page.locator('[data-car-pick="' + i + '"]');
        return phone ? button.tap() : button.click();
      };
      await page.goto('/?start=garage');
      const link = page.locator('#inspect');
      const sl = page.locator('[data-car-pick="2"]');
      // Sample the handoff before the old canvas fades, even on a fast cached load.
      const handoff = await page.evaluateHandle(() => {
        const garage = document.querySelector('.garage')!;
        const status = document.querySelector('#loading')!;
        const stages: string[] = [];
        const watch = new MutationObserver(() => {
          if (garage.getAttribute('data-car') === '2') stages.push(status.textContent || '');
        });
        watch.observe(garage, { attributes: true, attributeFilter: ['data-car'] });
        return stages;
      });
      const request = page.waitForRequest(porsche);
      try {
        await select(1);
        await request;
        await expect(page.locator('#loading')).toContainText('Porsche');
        await select(2);
        await expect(link).toHaveAttribute('href', '/garage/?car=1&light=blue', { timeout: 3000 });
        await expect(sl).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('.carCopy h2')).toHaveText('Mercedes 300 SL', { timeout: 60000 });
        await expect(sl).not.toHaveAttribute('aria-busy', 'true');
        expect(await handoff.jsonValue()).toEqual(['Preparing Mercedes 300 SL…']);
      } finally {
        release();
      }
      await page.waitForLoadState('networkidle');
      await expect(page.locator('#loading')).toBeEmpty();
      await expect(page.locator('.garage')).toHaveAttribute('data-car', '2');
      await expect(link).toHaveAttribute('href', '/garage/?car=1&light=blue');
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(page.locator('#finale')).toHaveAttribute('data-waterfront', 'playing', {
        timeout: 60000,
      });
      await expect(sl).toHaveAttribute('aria-pressed', 'true');
    });
  });
}
