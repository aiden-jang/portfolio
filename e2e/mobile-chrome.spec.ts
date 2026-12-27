import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test.beforeEach(async ({ page }) => {
  await page.route('**/_vercel/**', (route) =>
    route.fulfill({ body: '', contentType: 'application/javascript' }),
  );
});

test('phone navigation reaches Experience and the complete project index', async ({ page }) => {
  await page.goto('/?car=20');
  await expect(page.locator('#mobile-bar')).toBeVisible();
  await expect(
    page.locator('#mobile-bar').getByRole('button', { name: 'Enter garage', exact: true }),
  ).toBeVisible();
  await expect(page.locator('#sec-intro a')).toHaveCount(0);
  await expect(
    page.getByRole('navigation', { name: 'Section progress' }).filter({ visible: true }),
  ).toHaveCount(0);
  const nav = page.getByRole('navigation', { name: 'Portfolio navigation' });
  const menu = nav.getByRole('button', { name: 'Navigation menu' });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.tap();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.locator('.navigation-links')).toHaveCSS('animation-name', 'none');
  await nav.getByRole('link', { name: 'Experience', exact: true }).tap();
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.tap();
  const projects = nav.getByRole('link', { name: 'Projects', exact: true });
  await expect(projects).toHaveAttribute('href', '#sec-work');
  await projects.tap();
  await expect(page).toHaveURL(/#sec-work$/);
  await expect(page.locator('#project-meanwhile h3')).toBeInViewport();
  await page.getByRole('link', { name: 'View all projects' }).tap();
  await expect(page).toHaveURL(/\/#projects$/);
  const collection = page.getByRole('dialog');
  await expect(collection.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport();
  await expect(
    collection.getByRole('heading', { name: 'meanwhile.', exact: true }),
  ).toBeInViewport();
  await page.goBack();
  await expect(page.locator('#project-meanwhile h3')).toBeInViewport();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
  await page.getByRole('button', { name: 'Aiden Jang, back to the top' }).tap();
  await expect(page.locator('#mobile-bar')).toBeVisible();
});

test('phone controls have a touch close action and omit keyboard instructions', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: async () => {}, configurable: true });
  });
  // Exercise the touch controls while the lazy 3D scene is still loading.
  await page.route('**/assets/Scene-*.js', () => {});
  await page.goto('/?car=20');
  const brand = page.getByRole('button', { name: 'Aiden Jang, back to the top' });
  await brand.focus();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Command menu' });
  await expect(dialog.locator('.command-menu-footer .keyboard-hint')).toBeHidden();
  await expect(dialog.locator('#command-repaint > span').last()).toBeHidden();
  await expect(dialog.getByText(/^(⌘|Ctrl|ESC)$/).filter({ visible: true })).toHaveCount(0);
  await dialog.getByRole('combobox', { name: 'Search portfolio controls' }).fill('share');
  await dialog.getByRole('option', { name: /Share this garage/ }).click();
  await expect(dialog.getByText('Garage shared', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close controls', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(brand).toBeFocused();
  await page.setViewportSize({ width: 320, height: 844 });
  const trigger = page.getByRole('button', { name: 'Search work, cars and actions' });
  await expect(trigger).toBeInViewport({ ratio: 1 });
  await trigger.tap();
  await expect(dialog.getByRole('combobox')).toBeFocused();
  await expect(dialog.locator('.keyboard-hint').filter({ visible: true })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close controls', exact: true }).tap();
  await expect(trigger).toBeFocused();

  await page.setViewportSize({ width: 844, height: 844 });
  await brand.focus();
  await page.keyboard.press('Control+k');
  await expect(dialog.locator('.keyboard-hint').filter({ visible: true })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close controls', exact: true }).tap();
  await expect(brand).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole('button', { name: /Browse cars\./ })
    .filter({ visible: true })
    .tap();
  await expect(
    page.getByText('Arrow keys to browse · Enter to choose', { exact: true }),
  ).toBeHidden();
  await page.getByRole('button', { name: 'Close car browser', exact: true }).click();
});

test('portrait lighting targets share the available space without crowding other actions', async ({
  page,
}) => {
  await page.route('**/assets/Scene-*.js', () => {});
  for (const path of ['/?car=20', '/?car=0']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const dock = page.locator('#mobile-bar .car-control-buttons');
    await expect(dock.locator('[data-light]')).toHaveCount(3);
    await expect(dock.getByRole('button', { name: 'Pop-up headlights' })).toHaveCount(
      path === '/?car=20' ? 0 : 1,
    );
    for (const width of [320, 375, 390, 430]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
      const targets = await dock.locator('button').evaluateAll((buttons) =>
        buttons.map((button) => {
          const { left, right, width, height } = button.getBoundingClientRect();
          return { left, right, width, height, lighting: button.hasAttribute('data-light') };
        }),
      );
      let edge = 0;
      for (const target of targets) {
        expect(target.left).toBeGreaterThanOrEqual(edge);
        expect(target.height).toBeGreaterThanOrEqual(44);
        const compact = target.lighting && path !== '/?car=20' && width < 390;
        expect(target.width).toBeGreaterThanOrEqual(compact ? 30 : 44);
        edge = target.right;
      }
      expect(edge).toBeLessThanOrEqual(width);
    }
  }
});

test('the F40 dock leaves room for the camera and name in both orientations', async ({ page }) => {
  await page.route('**/assets/Scene-*.js', () => {});
  await page.goto('/?car=0', { waitUntil: 'domcontentloaded' });
  const cue = page.locator('#sec-intro h1');
  await expect(cue).toBeVisible();
  // WebKit waits for the held scene module before resolving fonts.ready.
  await cue.evaluate(async () => {
    const elements = document.querySelectorAll(
      '#sec-intro h1, #sec-intro .title-script, .opening-loop-control, .all-controls-trigger',
    );
    await Promise.all(
      [...elements].map((element) => {
        const { fontWeight, fontSize, fontFamily } = getComputedStyle(element);
        return document.fonts.load(`${fontWeight} ${fontSize} ${fontFamily}`);
      }),
    );
  });
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [1280, 320],
  ]) {
    await page.setViewportSize({ width, height });
    const dock = page.locator(width < 768 ? '#mobile-bar' : '#desktop-dock');
    const garage = dock.getByRole('button', { name: 'Enter garage', exact: true });
    await expect(garage).toBeVisible();
    const row = (await dock.locator('.car-controls-row').boundingBox())!;
    const action = (await garage.boundingBox())!;
    const camera = (await page.locator('.opening-loop-control').boundingBox())!;
    const title = (await cue.boundingBox())!;
    expect(title.y + title.height).toBeLessThanOrEqual(camera.y);
    expect(camera.y + camera.height).toBeLessThanOrEqual(row.y);
    expect(action.x + action.width).toBeLessThanOrEqual(row.x + row.width);
  }
});

test('a slow car swap keeps its loading feedback above the dock', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/models/porsche-992-gt3-rs.glb', async (route) => {
    await held;
    await route.continue();
  });
  try {
    await page.goto('/?car=0');
    await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
    await page.getByRole('button', { name: /Browse cars. Ferrari F40/ }).click();
    await page.getByRole('button', { name: 'Show Porsche 911 GT3 RS, 992', exact: true }).click();
    const carName = page
      .getByRole('button', { name: /Browse cars. Porsche 911 GT3 RS/ })
      .filter({ visible: true });
    await expect(carName).toHaveAttribute('aria-busy', 'true');
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      const dock = page.locator(width < 768 ? '#mobile-bar' : '#desktop-dock');
      const nameSlot = dock.locator('.car-browse-trigger');
      const status = nameSlot.getByText(/Loading…/);
      await expect(nameSlot).toHaveAttribute('aria-busy', 'true');
      await expect(status).toBeInViewport();
      const slot = (await nameSlot.boundingBox())!;
      const label = (await status.boundingBox())!;
      expect(label.x).toBeGreaterThanOrEqual(slot.x);
      expect(label.y).toBeGreaterThanOrEqual(slot.y);
      expect(label.y + label.height).toBeLessThanOrEqual(slot.y + slot.height + 1);
      const progress = page.getByRole('status', { name: 'Loading Porsche 911 GT3 RS' });
      await expect(progress.getByRole('progressbar')).toBeInViewport();
      const progressBox = (await progress.boundingBox())!;
      const dockBox = (await dock.boundingBox())!;
      expect(progressBox.y + progressBox.height).toBeLessThanOrEqual(dockBox.y);
      expect(progressBox.x).toBeGreaterThanOrEqual(0);
      expect(progressBox.x + progressBox.width).toBeLessThanOrEqual(width + 1);
      await page.screenshot({ path: test.info().outputPath(`loading-${width}.png`) });
    }
  } finally {
    release();
  }
  await expect(page.locator('.car-loading-progress')).toHaveAttribute('aria-hidden', 'true', {
    timeout: 60_000,
  });
  await expect(page.locator('.car-choice-status').first()).toHaveText('');
});
