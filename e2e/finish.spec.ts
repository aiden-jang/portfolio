import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1280, height: 320 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
]) {
  test(`compact garage keeps its controls and full paint palette at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/?car=0');
    const dock = page.locator('#desktop-dock');
    await expect(dock).toBeVisible();
    await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
    await expect(dock.getByRole('button', { name: /Browse cars\./ })).toBeVisible();
    await expect(dock.getByRole('button', { name: 'Studio', exact: true })).toBeVisible();
    await expect(dock.getByRole('button', { name: 'Enter garage', exact: true })).toBeVisible();
    await dock.getByRole('button', { name: /Choose paint/ }).click();
    const paints = page.getByRole('group', { name: 'Paint colors', exact: true });
    await expect(paints).toBeVisible();
    await expect(paints.getByRole('button')).toHaveCount(3);
    await paints.getByRole('button', { name: 'Paint: Giallo', exact: true }).click();
    await expect(paints).toBeHidden();
    await expect(
      dock.getByRole('button', { name: 'Paint: Giallo. Choose paint', exact: true }),
    ).toBeFocused();
    await expect.poll(() => new URL(page.url()).searchParams.get('paint')).toBe('#edba20');
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow).toBe(0);
  });
}

for (const [car, setup] of [
  [1, 'standard'],
  [10, 'with pop-up headlights'],
] as const) {
  test(`three lighting swatches stay centered without shifting the dock controls (${setup})`, async ({
    page,
  }) => {
    await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
    // Keep the lazy 3D scene pending so this layout check does not depend on GPU rendering.
    await page.route('**/assets/Scene-*.js', () => {});
    await page.goto(`/?car=${car}&light=studio`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/classic/', {
      waitUntil: 'domcontentloaded',
      timeout: 20_000,
    });
    await page.evaluate(async () => {
      await document.fonts.load('12px Geist');
    });
    const options = page
      .getByRole('group', { name: 'Lighting', exact: true })
      .filter({ visible: true });
    for (const [width, height] of [
      [1440, 900],
      [768, 1024],
      [768, 432],
      [390, 844],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      const original = await options.boundingBox();
      await expect(options.getByRole('button')).toHaveCount(3);
      for (const [label, value] of [
        ['After Hours', 'night'],
        ['Blue Hour', 'blue'],
        ['Studio', 'studio'],
      ]) {
        const swatch = options.getByRole('button', { name: label, exact: true });
        await swatch.click();
        await expect(swatch).toHaveAttribute('aria-pressed', 'true');
        await expect(options.getByRole('button', { pressed: true })).toHaveCount(1);
        await expect(page.locator('body')).toHaveAttribute('data-theme', value);
        await expect.poll(() => new URL(page.url()).searchParams.get('light')).toBe(value);
        expect(await options.boundingBox()).toEqual(original);
        const geometry = await swatch.evaluate((button) => {
          const rect = button.getBoundingClientRect();
          const dock = button.closest('.car-controls-row')!;
          const garage = dock.querySelector('.all-controls-trigger')!.getBoundingClientRect();
          const text = button.querySelector('span')!.getBoundingClientRect();
          return {
            width: rect.width,
            height: rect.height,
            center: Math.abs((text.left + text.right - rect.left - rect.right) / 2),
            overflow: garage.right - dock.getBoundingClientRect().right,
            labelFits: text.left >= 0 && text.right <= innerWidth,
          };
        });
        expect(geometry.center).toBeLessThan(1);
        expect(geometry.width).toBeGreaterThanOrEqual(24);
        expect(geometry.height).toBeGreaterThanOrEqual(44);
        expect(geometry.overflow).toBeLessThanOrEqual(1);
        expect(geometry.labelFits).toBe(true);
      }
    }
  });
}

for (const width of [1440, 390]) {
  test(`unavailable WebGL offers a static preview and a real retry at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      let unavailable = true;
      Object.assign(window, {
        enableTestWebGL: () => {
          unavailable = false;
        },
      });
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (unavailable && /webgl/i.test(type)) return null;
        return Reflect.apply(get, this, [type, ...args]);
      } as typeof get;
    });
    await page.goto('/?car=1&paint=%233f464e&light=night');
    await expect(page.getByText('3D unavailable', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Browse cars\./ })).toBeHidden();
    const front = page.getByRole('img', { name: 'Ferrari F40 · Front' });
    await expect(front).toBeVisible();
    await expect
      .poll(() => front.evaluate((node: HTMLImageElement) => node.currentSrc))
      .toMatch(/\/showroom\/studio\/studio-(phone(-tall)?|desktop)\.webp$/);
    const angles = page.getByRole('group', { name: 'F40 photographs' });
    for (const angle of ['Profile', 'Rear deck']) {
      await angles.getByRole('button', { name: angle, exact: true }).click();
      await expect(angles.getByRole('button', { name: angle, exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      const image = page.getByRole('img', { name: `Ferrari F40 · ${angle}` });
      await expect
        .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
        .toBe(width === 390 ? 390 : 1440);
    }
    expect(new URL(page.url()).searchParams.get('paint')).toBe('#3f464e');
    await page.evaluate(() =>
      (window as unknown as { enableTestWebGL: () => void }).enableTestWebGL(),
    );
    await page.getByRole('button', { name: 'Retry 3D', exact: true }).click();
    const browse = page
      .getByRole('button', { name: 'Browse cars. Mercedes 300 SL, W198', exact: true })
      .filter({ visible: true });
    await expect(browse).toBeEnabled({ timeout: 60_000 });
    await expect(page.locator('.car-choice-status').first()).toHaveText('', { timeout: 60_000 });
    await expect(browse).toBeFocused();
    expect(new URL(page.url()).searchParams.get('paint')).toBe('#3f464e');
    await expect(
      page
        .getByRole('button', { name: 'After Hours', pressed: true, exact: true })
        .filter({ visible: true }),
    ).toBeVisible();
  });

  test(`failed preview images settle without changing the globe frame at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#sec-work');
    const project = page.locator('#project-meanwhile');
    const thumbnail = project.locator('.preview-thumbnail');
    await expect(thumbnail.locator('img')).toHaveAttribute('aria-busy', 'false');
    const originalFrame = (await thumbnail.boundingBox())!;
    await page.route(/\/projects\/(meanwhile\.jpg|atlas-globe-(desktop|phone)\.webp)$/, (route) =>
      route.fulfill({ status: 404, body: 'Not found' }),
    );
    await page.reload();
    await project.scrollIntoViewIfNeeded();
    await expect(project.getByRole('status')).toContainText('Screenshot unavailable');
    await expect(project.locator('[aria-busy="true"]')).toHaveCount(0);
    await expect(
      project.getByRole('button', { name: 'Inspect screenshot: meanwhile.', exact: true }),
    ).toBeDisabled();
    const failedFrame = (await thumbnail.boundingBox())!;
    expect(failedFrame.width).toBeCloseTo(originalFrame.width, 0);
    expect(failedFrame.height).toBeCloseTo(originalFrame.height, 0);
    await project.getByRole('link', { name: 'How matching works' }).click();
    await expect(page.getByRole('heading', { name: 'One earthquake. Two depths.' })).toBeVisible();
  });
}

test('reader keeps the current identity and named next project after scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#sec-work');
  const project = page.locator('#project-meanwhile');
  await project
    .getByRole('button', { name: 'Inspect screenshot: meanwhile.', exact: true })
    .click();
  const viewer = page.getByRole('dialog', { name: 'meanwhile. screenshot', exact: true });
  const image = viewer.getByRole('img', {
    name: 'meanwhile. product interface, full screenshot',
  });
  await expect(image).toBeInViewport({ ratio: 0.99 });
  await expect(image).toHaveAttribute('src', '/projects/meanwhile.jpg');
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    location.hash = 'work/everythingisfine';
  });
  await expect(page).toHaveURL(/#work\/meanwhile$/);
  const title = page.locator('#work-modal-title');
  const top = (await title.boundingBox())!.y;
  await page.locator('.story-scroll-area').evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  expect((await title.boundingBox())!.y).toBeCloseTo(top, 1);
  await expect(
    page.locator('.work-story-ending').getByRole('link', { name: /Open meanwhile./ }),
  ).toBeVisible();
  const previous = page.getByRole('link', {
    name: 'Previous project: Shared sign-in',
    exact: true,
  });
  await expect(previous).toHaveAttribute('href', '/#work/platform');
  await previous.click();
  await expect(page).toHaveURL(/#work\/platform$/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#work\/meanwhile$/);
  const next = page.getByRole('link', { name: 'Next project: Iodine', exact: true });
  await expect(next).toHaveText('Iodine');
  await next.click();
  await expect(title).toContainText('iodine');
});
