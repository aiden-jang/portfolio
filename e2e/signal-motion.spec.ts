import { PNG } from 'pngjs';
import { expect, test } from '@playwright/test';

test('a late waterfront download follows the current section and only starts once', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requests = 0;
  await page.route('**/harbor-*.js', async (route) => {
    requests++;
    await delay;
    await route.continue();
  });
  const garage = page.locator('.last');
  const contact = page.locator('#finale[data-waterfront]');
  const toggle = async (on: boolean) => {
    await page.locator('.menuKey').click();
    const motion = page.getByRole('switch', { name: 'Motion' });
    await expect(motion).toBeChecked({ checked: !on });
    await motion.click();
    await expect(motion).toBeChecked({ checked: on });
    await page.locator('.menuClose').click();
    await expect(page.locator('#menu')).toBeHidden();
  };
  const bottom = () => page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const back = () => garage.evaluate((el) => el.scrollIntoView());
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#film')).toHaveClass(/ready/, { timeout: 90000 });
    expect(requests).toBe(0);
    await toggle(false);
    // Measure work on the first animated frame without a machine-specific time limit.
    await page.evaluate(() => {
      const gl = WebGL2RenderingContext.prototype;
      const { linkProgram, copyTexSubImage2D } = gl;
      gl.linkProgram = function (program) {
        if (document.querySelector('#finale[data-waterfront]')) performance.mark('late-link');
        linkProgram.call(this, program);
      };
      gl.copyTexSubImage2D = function (...args) {
        copyTexSubImage2D.apply(this, args);
        if (document.querySelector('#finale[data-waterfront]')) performance.mark('river-captured');
      };
    });
    await back();
    await expect.poll(() => requests).toBe(1);
    await bottom();
    await expect(garage.locator('.garage')).toHaveJSProperty('inert', true);
    await back();
    await expect(garage.locator('.garage')).toHaveJSProperty('inert', false);
  } finally {
    release();
  }
  await expect(contact).toHaveCount(0);
  await bottom();
  await expect(contact).toHaveAttribute('data-waterfront', 'paused');
  await page.waitForFunction(() => performance.getEntriesByName('river-captured').length > 0);
  expect(await page.evaluate(() => performance.getEntriesByName('late-link').length)).toBe(0);
  await toggle(true);
  await expect(contact).toHaveAttribute('data-waterfront', 'playing');
  await toggle(false);
  await expect(contact).toHaveAttribute('data-waterfront', 'paused');
  await back();
  await expect(contact).toHaveCount(0);
  await bottom();
  await expect(contact).toHaveAttribute('data-waterfront', 'paused');
  await toggle(true);
  await expect(contact).toHaveAttribute('data-waterfront', 'playing');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(contact).toHaveCount(0);
  expect(requests).toBe(1);
});

test('the illuminated globe remains visible between Meanwhile and Iodine', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?start=work');
  await page.evaluate(() => document.fonts.ready);
  const work = page.locator('.works');
  await expect(page.locator('.sphere canvas')).toHaveClass(/painted/);
  // Wheel input ends the initial chapter alignment, which can outlive font loading.
  const distance = await work.evaluate((el: HTMLElement) => {
    const css = getComputedStyle(el);
    const start = el.offsetTop - parseFloat(css.getPropertyValue('--stick'));
    return Math.round(start + parseFloat(css.getPropertyValue('--ride')) * 0.23 - scrollY);
  });
  await page.mouse.wheel(0, distance);
  await expect(page.locator('.passage')).toHaveAttribute('data-progress', /^0\.2[23]/);
  await expect(page.locator('.optic .world')).toHaveCSS('opacity', '1');
  // The pulse can keep drawing over a blank WebGL layer. Check the bright
  // atmospheric arc above it on the composited page, away from the marker.
  await expect
    .poll(async () => {
      const image = PNG.sync.read(
        await page.screenshot({ clip: { x: 50, y: 185, width: 290, height: 145 }, scale: 'css' }),
      );
      let bright = 0;
      for (let i = 2; i < image.data.length; i += 4) if (image.data[i] > 150) bright++;
      return bright;
    })
    .toBeGreaterThan(350);
});
