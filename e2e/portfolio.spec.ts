import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { PNG } from 'pngjs';
import { captureShowroom } from './showroomFrame';
import { GARAGE_INDICES } from '../src/config';

async function accessible(page: Page) {
  const report = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(
    report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
}

function carPixels({ width, height, data }: PNG, yellow: boolean): number {
  let count = 0;
  for (let y = Math.floor(height * 0.3); y < height * 0.78; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const offset = (y * width + x) * 4;
      const [r, g, b] = data.subarray(offset, offset + 3);
      if (yellow ? r > 120 && g > r * 0.6 && g > b * 1.6 : r > 60 && r > g * 1.4 && r > b * 1.4)
        count++;
    }
  }
  return count;
}

async function expectVisibleCar(
  page: Page,
  { timeout = process.env.CI ? 60_000 : 20_000, yellow = false } = {},
) {
  await expect(page.locator('.portfolio-scene canvas')).toBeVisible();
  await expect(async () => {
    const pixels = carPixels(await captureShowroom(page, process.env.CI ? 20_000 : 8_000), yellow);
    expect(pixels).toBeGreaterThan(1000);
  }).toPass({ timeout });
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-13T18:00:00Z'));
  await page.route('**/_vercel/**', (route) =>
    route.fulfill({ body: '', contentType: 'application/javascript' }),
  );
});

for (const width of [1440, 390]) {
  test.describe(`${width}px interface`, () => {
    test.use({
      viewport: { width, height: 900 },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    test(`the car picker is accessible and returns focus at ${width}px`, async ({ page }) => {
      await page.route('**/assets/Scene-*.js', () => {});
      await page.goto('/?car=20', { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeVisible();
      await accessible(page);
      const carTrigger = page
        .getByRole('button', { name: /Browse cars\./ })
        .filter({ visible: true });
      await carTrigger.click();
      await expect(page.getByRole('dialog', { name: 'Pick your ride.' })).toBeVisible();
      await expect
        .poll(() =>
          page
            .locator('.car-browser img')
            .evaluateAll(
              (images, count) =>
                images.length === count &&
                images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
              GARAGE_INDICES.length,
            ),
        )
        .toBe(true);
      await accessible(page);
      await page.keyboard.press('Escape');
      await expect(carTrigger).toBeFocused();
    });

    test(`rendering, navigation and dialogs at ${width}px @portfolio-detail`, async ({
      page,
      context,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto('/?car=0');
      await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeVisible();
      await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
      await expectVisibleCar(page);
      await expect(page.getByRole('button', { name: 'Rev engine', exact: true })).toHaveCount(0);
      const controls = page
        .getByRole('button', { name: 'Enter garage', exact: true })
        .filter({ visible: true });
      const controlsPosition = await controls.boundingBox();
      const reset = page.getByRole('button', { name: 'Restore default view' });
      await expect(reset).toHaveCount(0);
      await page.mouse.move(8, 450);
      await page.mouse.down();
      await page.mouse.move(16, 490, { steps: 4 });
      await expect(page.locator('body')).toHaveClass(/orbiting/);
      await page.mouse.up();
      await expect(page.locator('body')).not.toHaveClass(/orbiting/);
      await expect(reset).toBeVisible();
      if (width === 390) {
        for (const phoneWidth of [390, 320]) {
          await page.setViewportSize({ width: phoneWidth, height: 900 });
          const bounds = (await reset.boundingBox())!;
          const layoutWidth = await page.evaluate(() => document.documentElement.clientWidth);
          const dock = (await page.locator('#mobile-bar .car-controls-row').boundingBox())!;
          expect(bounds.width).toBeGreaterThanOrEqual(44);
          expect(bounds.x + bounds.width).toBeLessThanOrEqual(layoutWidth);
          expect(bounds.height).toBeGreaterThanOrEqual(44);
          expect(bounds.y + bounds.height).toBeLessThanOrEqual(dock.y);
        }
        await page.setViewportSize({ width, height: 900 });
      }
      expect(await controls.boundingBox()).toEqual(controlsPosition);
      await reset.press('Enter');
      await expect(reset).toBeFocused();
      await expect(reset).toBeEnabled();
      await controls.press('Control+k');
      await page.getByRole('combobox', { name: 'Search portfolio controls' }).fill('share');
      await expect(page.getByRole('option', { name: /Share this garage/ })).toBeVisible();
      await page.keyboard.press('Escape');
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false,
      );

      if (width === 390) {
        const paint = page
          .getByRole('button', { name: /^Paint: .+\. Change color$/ })
          .filter({ visible: true });
        await expect(paint).toHaveAccessibleName('Paint: Ferrari Red. Change color');
        await paint.click();
        await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('#702c43');
        await expect(paint).toHaveAccessibleName('Paint: Bordeaux. Change color');
        for (let i = 0; i < 6; i++) await paint.click();
        await expect(paint).toHaveAccessibleName('Paint: Ferrari Red. Change color');
      } else {
        await page
          .getByRole('button', { name: 'Paint: Bordeaux', exact: true })
          .filter({ visible: true })
          .click();
        await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('#702c43');
        const defaultPaint = page
          .getByRole('button', { name: 'Paint: Ferrari Red (default)', exact: true })
          .filter({ visible: true });
        await defaultPaint.click();
        await expect(defaultPaint).toHaveAttribute('aria-pressed', 'true');
      }
      await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('original');

      await page.keyboard.press('Control+k');
      await expect(page.getByRole('dialog', { name: 'Command menu' })).toBeVisible();
      const results = page.getByRole('listbox').getByRole('option');
      await results.first().hover();
      await page.getByRole('combobox', { name: 'Search portfolio controls' }).press('ArrowDown');
      const keyboardSelection = results.nth(1);
      await expect(keyboardSelection).toHaveAttribute('aria-selected', 'true');
      const selectedId = await keyboardSelection.getAttribute('id');
      await expect
        .poll(() =>
          results.evaluateAll((options) =>
            options
              .filter((option) => {
                const background = getComputedStyle(option).backgroundColor;
                return background !== 'rgba(0, 0, 0, 0)' && background !== 'transparent';
              })
              .map((option) => option.id),
          ),
        )
        .toEqual([selectedId]);
      for (const index of GARAGE_INDICES.slice(9)) {
        await expect(page.locator(`#command-car-${index}`)).toContainText('select');
      }
      await accessible(page);
      await page.keyboard.press('Escape');

      if (width < 600) await page.getByRole('button', { name: 'Navigation menu' }).click();
      await page
        .getByRole('navigation', { name: 'Portfolio navigation' })
        .getByRole('link', { name: 'Projects', exact: true })
        .click();
      await expect(page.locator('#project-meanwhile h3')).toBeInViewport();
      const carBefore = new URL(page.url()).searchParams.get('car');
      if (width !== 390) {
        await page.mouse.wheel(150, 0);
        await page.evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        expect(new URL(page.url()).searchParams.get('car')).toBe(carBefore);
      }
      await accessible(page);

      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const story = page.getByRole('link', { name: 'How matching works' });
      await story.click();
      await expect(
        page.getByRole('heading', { name: 'One earthquake. Two depths.' }),
      ).toBeVisible();
      await expect(page).toHaveURL(/\/cases\/meanwhile\//);
      // Axe needs the finished reader, after the outgoing snapshot stops masking its background.
      await page.waitForFunction(
        () =>
          !CSS.supports('selector(:active-view-transition)') ||
          !document.documentElement.matches(':active-view-transition'),
      );
      await accessible(page);
      const shared = page.url();
      await page.goBack();
      await expect(story).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      // Confirm Back restores the interactive globe before starting a new page load.
      await expect(page.locator('.orbit-feature')).toHaveAttribute('data-globe-phase', 'ready', {
        timeout: 60_000,
      });

      await page.goto('/?preview=bloomnote:0#project-bloomnote');
      const screenshot = page.getByRole('button', {
        name: 'View full garden',
        exact: true,
      });
      await screenshot.click();
      await expect(page.getByRole('dialog', { name: 'bloomnote screenshot' })).toBeVisible();
      const viewer = page.getByRole('dialog', { name: 'bloomnote screenshot' });
      if (width === 390) {
        for (const compactWidth of [320, 360]) {
          await page.setViewportSize({ width: compactWidth, height: 900 });
          await viewer.evaluate(async (dialog) => {
            await document.fonts.ready;
            await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
          });
          const toolbar = viewer.locator('.preview-dialog-heading');
          const projectName = toolbar.getByText('bloomnote', { exact: true });
          await expect(projectName).toBeVisible();
          const fitsOnOneLine = await projectName.evaluate((label) => {
            const text = document.createRange();
            text.selectNodeContents(label);
            return (
              text.getClientRects().length === 1 &&
              text.getBoundingClientRect().right <= label.getBoundingClientRect().right + 1
            );
          });
          expect(fitsOnOneLine, 'the entire project name fits on one line').toBe(true);
          expect((await toolbar.boundingBox())!.height).toBeLessThanOrEqual(60);
          const controls = await viewer.getByRole('button').evaluateAll((buttons) =>
            buttons.map((button) => {
              const { top, width, height } = button.getBoundingClientRect();
              return { top, width, height };
            }),
          );
          for (const control of controls) {
            expect(control.top).toBeCloseTo(controls[0]!.top, 0);
            expect(control.width).toBeGreaterThanOrEqual(44);
            expect(control.height).toBeGreaterThanOrEqual(44);
          }
        }
        await page.setViewportSize({ width, height: 900 });
      }
      const image = viewer.getByRole('img');
      const firstView = await image.getAttribute('src');
      await viewer.getByRole('button', { name: 'Next screenshot', exact: true }).click();
      await expect(image).not.toHaveAttribute('src', firstView!);
      await expect(viewer.getByRole('group', { name: 'Screenshot views' })).toContainText('2 / 2');
      await page.keyboard.press('ArrowLeft');
      await expect(image).toHaveAttribute('src', firstView!);
      await page.keyboard.press('ArrowLeft');
      await expect(image).not.toHaveAttribute('src', firstView!);
      await viewer.getByRole('button', { name: 'Previous screenshot', exact: true }).click();
      await expect(image).toHaveAttribute('src', firstView!);
      await page.keyboard.press('ArrowRight');
      await expect(image).not.toHaveAttribute('src', firstView!);
      await page.keyboard.press('ArrowRight');
      await expect(image).toHaveAttribute('src', firstView!);
      for (const forcedColors of ['none', 'active'] as const) {
        await page.emulateMedia({ forcedColors });
        await viewer.getByRole('button', { name: 'Next screenshot', exact: true }).focus();
        await page.screenshot({
          path: test.info().outputPath(`details2-viewer-${width}-${forcedColors}.png`),
          animations: 'disabled',
        });
      }
      await page.emulateMedia({ forcedColors: 'none' });

      await accessible(page);
      await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Fit image', exact: true })).toBeVisible();
      await page.keyboard.press('ArrowRight');
      await expect(image).toHaveAttribute('src', firstView!);
      await page.keyboard.press('Escape');
      await expect(screenshot).toBeFocused();
      await page.emulateMedia({ reducedMotion: 'reduce' });

      await page.evaluate(() => (location.hash = 'sec-contact'));
      await expect(page.locator('.contact-email-link')).toBeInViewport();
      await expect(page.getByRole('heading', { name: 'Get in touch', exact: true })).toBeVisible();
      await expect(page.locator('#desktop-dock')).toBeHidden();
      await expect(page.locator('#mobile-bar')).toBeHidden();
      await expect(page.getByRole('button', { name: 'Enter garage', exact: true })).toHaveCount(0);
      await expect(page.locator('.rear-paint')).toHaveCSS('opacity', '1');
      await page.mouse.move(8, 450);
      await page.mouse.down();
      await page.mouse.move(16, 490, { steps: 4 });
      await expect(page.locator('body')).not.toHaveClass(/orbiting/);
      await page.mouse.up();
      await expect(page.getByRole('link', { name: 'me@aidenjang.com', exact: true })).toBeVisible();
      const credits = page.getByRole('button', { name: /3D model credits/ });
      await credits.click();
      const creditsDialog = page.getByRole('dialog', { name: '3D model credits' });
      await expect(
        creditsDialog.getByRole('region', { name: 'Car in the closing frame' }),
      ).toContainText('Ferrari F40');
      await expect(creditsDialog.getByRole('list', { name: 'Model catalogue' })).toBeVisible();
      await accessible(page);
      expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
      const closeCredits = creditsDialog.getByRole('button', { name: 'Close model credits' });
      await creditsDialog.getByRole('listitem').last().scrollIntoViewIfNeeded();
      await expect(closeCredits).toBeInViewport({ ratio: 1 });
      await closeCredits.click();
      await expect(credits).toBeFocused();
      await credits.click();
      await page.keyboard.press('Escape');
      await expect(credits).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');

      const cold = await context.newPage();
      await cold.goto(shared);
      await expect(
        cold.getByRole('heading', { name: 'One earthquake. Two depths.' }),
      ).toBeVisible();
      await cold.close();
      expect(errors).toEqual([]);
    });
  });
}

type StartupGraphicsContexts = { webgl: number; canvas2d: HTMLCanvasElement[] };

test('a delayed effects download does not block content or the model request', async ({ page }) => {
  await page.addInitScript(() => {
    const contexts: StartupGraphicsContexts = { webgl: 0, canvas2d: [] };
    const seen = new WeakSet<HTMLCanvasElement>();
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      const context = Reflect.apply(original, this, [type, ...args]);
      if (context && !seen.has(this)) {
        seen.add(this);
        if (type === '2d') contexts.canvas2d.push(this);
        else if (type === 'webgl2' || type === 'webgl') contexts.webgl++;
      }
      return context;
    } as typeof original;
    Object.assign(window, { portfolioGraphicsContexts: contexts });
  });
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let waiting = false;
  await page.route('**/Effects-*.js', async (route) => {
    waiting = true;
    await held;
    await route.continue();
  });
  const model = page.waitForRequest('**/models/corvette-opening.glb');
  const effectsDownloaded = page.waitForResponse('**/Effects-*.js');
  try {
    await page.goto('/?car=20', { waitUntil: 'domcontentloaded' });
    await expect.poll(() => waiting).toBe(true);
    await model;
    await expect(page.getByRole('heading', { name: 'Aiden Jang', exact: true })).toBeVisible();
  } finally {
    release();
  }
  await (await effectsDownloaded).finished();
  await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
  await expectVisibleCar(page, { yellow: true });
  await page.evaluate(async () => {
    for (let frame = 0; frame < 6; frame++)
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  });
  expect(
    await page.evaluate(() => {
      const contexts = (window as Window & { portfolioGraphicsContexts?: StartupGraphicsContexts })
        .portfolioGraphicsContexts;
      if (!contexts) return;
      const { webgl, canvas2d } = contexts;
      const titleOverlay = document.querySelector('canvas.car-type-overlap');
      return {
        webgl,
        unexpectedCanvas2d: canvas2d.filter((canvas) => canvas !== titleOverlay).length,
      };
    }),
    'startup uses one WebGL context and reserves canvas drawing for the desktop title overlap',
  ).toEqual({ webgl: 1, unexpectedCanvas2d: 0 });
});

test(
  'clean capture mode frames a visible car without page chrome',
  { tag: '@garage-detail' },
  async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?clean&car=0&paint=original');
    await expect(page.locator('.portfolio-scene canvas')).toBeVisible();
    await expect(page.locator('body')).toHaveAttribute('data-car-view', 'visible');
    await expect(page.getByRole('heading')).toHaveCount(0);
    await expectVisibleCar(page, { timeout: 60_000 });
  },
);
