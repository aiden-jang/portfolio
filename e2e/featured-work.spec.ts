import { expect, test, type Page } from '@playwright/test';

async function inspectFirstFrame(page: Page, path: string, inspect: () => Promise<void>) {
  await page.setViewportSize({ width: 390, height: 844 });
  let startApp!: () => void;
  const pending = new Promise<void>((resolve) => {
    startApp = resolve;
  });
  const entry = '**/assets/cases-*.js';
  await page.route(entry, async (route) => {
    await pending;
    await route.continue();
  });
  try {
    await Promise.all([page.waitForRequest(entry), page.goto(path, { waitUntil: 'commit' })]);
    await inspect();
  } finally {
    startApp();
  }
}

test('the meanwhile case displays its evidence while the app loads', async ({ page }) => {
  const evidence = page.getByRole('region', { name: 'Kamchatka depth comparison' });
  const globe = evidence.getByRole('img');
  await inspectFirstFrame(page, '/cases/meanwhile/', async () => {
    await expect(globe).toBeInViewport();
    await expect
      .poll(() => globe.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(globe).toHaveCSS('opacity', '1');
    await expect(evidence.getByText('USGS 54.7 km', { exact: true })).toBeInViewport();
    await expect(evidence.getByText('EMSC 71.0 km', { exact: true })).toBeInViewport();
  });
  await evidence.getByRole('button', { name: 'EMSC 71.0 km' }).click();
  await expect(evidence.getByText('20260817_0000423', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/cases\/meanwhile\/\?agency=EMSC$/);
});

test('a shared Iodine undo shows the restored edit before the app loads', async ({ page }) => {
  const editor = page.getByRole('region', { name: 'Recorded Iodine edit recovery' });
  const reset = editor.getByRole('button', { name: 'Reset edit', exact: true });
  await inspectFirstFrame(page, '/cases/iodine/?edit=restored', async () => {
    await expect(editor.getByText('Original line restored', { exact: true })).toBeInViewport();
    await expect(editor.locator('pre')).toContainText('${name}.');
    await expect(reset).toBeDisabled();
    const recording = page.locator('.iodine-case-screenshot');
    await expect(recording.locator('video[controls]')).toHaveCount(0);
    await expect(recording.locator('a[aria-label="Play Iodine demo"]')).toHaveAttribute(
      'href',
      /\.mp4$/,
    );
  });
  await reset.click();
  await expect(editor.getByRole('button', { name: 'Undo edit', exact: true })).toBeEnabled();
  await expect(page).toHaveURL(/\/cases\/iodine\/\?edit=edited$/);
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`the showroom handoff follows scroll and highlights Kamchatka once at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.route('**/projects/globe-geography.bin.gz', (route) =>
      route.fulfill({ status: 503, body: 'Unavailable' }),
    );
    await page.goto('/?car=20');
    const poster = page.getByRole('img', { name: /Globe centered on the North Pacific/ });
    await expect(poster).toBeAttached();
    const art = page.locator('.orbit-art');
    await art.evaluate((element) => {
      let pulses = 0;
      element.addEventListener('animationstart', (event) => {
        if (event instanceof AnimationEvent && event.animationName === 'kamchatka-pulse') {
          document.body.dataset.kamchatkaPulses = String(++pulses);
        }
      });
    });
    const scroll = (fraction: number) =>
      page.evaluate((ratio) => {
        const projects = document.getElementById('sec-work')!;
        const top = scrollY + projects.getBoundingClientRect().top;
        scrollTo({ top: top * ratio, behavior: 'instant' });
      }, fraction);

    await scroll(0.5);
    await expect(poster).toHaveAttribute('aria-busy', 'false');
    await expect(art).toHaveCSS('opacity', '1');
    await expect(page.locator('html')).toHaveCSS('--stage-opacity', '1');
    await scroll(1);
    await art.evaluate((el) => {
      const { top, height } = el.getBoundingClientRect();
      scrollBy({ top: top + height * 0.38 - innerHeight * 0.43, behavior: 'instant' });
    });
    await expect(art).toHaveCSS('opacity', '1');
    await expect(page.locator('body')).toHaveAttribute('data-kamchatka-pulses', '1');
    await expect(art).not.toHaveAttribute('data-kamchatka-pulse');

    await page.evaluate(() => scrollTo({ top: innerHeight * 1.1, behavior: 'instant' }));
    await expect(page.locator('html')).not.toHaveAttribute('data-showroom-handoff');
    await scroll(0);
    await expect(page.locator('html')).toHaveCSS('--stage-opacity', '1');
    await scroll(1);
    await expect(art).toHaveCSS('opacity', '1');
    await expect(art).not.toHaveAttribute('data-kamchatka-pulse');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await scroll(0.5);
    await expect(art).toHaveCSS('opacity', '1');
    await expect(art).not.toHaveAttribute('data-kamchatka-pulse');
  });
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [320, 568],
]) {
  test(`featured work actions and recorded evidence fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === 'webgl' || type === 'webgl2') return null;
        return Reflect.apply(get, this, [type, ...args]);
      } as typeof get;
    });
    await page.goto('/#sec-work');
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'blue');
    await page.evaluate(() => document.fonts.ready);
    const inspect = page.getByRole('button', {
      name: 'Compare the Kamchatka reports',
      exact: true,
    });
    const story = page.getByRole('link', { name: 'How matching works' });
    await expect(inspect).toHaveCount(1, { timeout: 5000 });
    await expect(page.locator('.earthquake-record')).toContainText('Radar by RainViewer');
    await expect(inspect).toBeInViewport({ ratio: 1 });
    await inspect.press('Enter');
    await expect(
      page.getByRole('heading', { name: 'Off the east coast of Kamchatka' }),
    ).toBeFocused();
    const evidence = page.getByRole('group', { name: 'Choose depth reading' });
    await expect(evidence).toContainText('54.7 km');
    await expect(evidence).toContainText('71.0 km');
    await page.getByRole('button', { name: /EMSC.*71.0 km/ }).click();
    await expect(page).toHaveURL(/#quake\/kamchatka\/EMSC$/);
    const casePath = await page
      .locator('.linked-quake-report')
      .getByRole('link', { name: /Case study/ })
      .getAttribute('href');
    await page.goBack();
    await expect(inspect).toBeFocused();
    await page.goto(casePath!);
    await expect(page.getByRole('heading', { name: 'One earthquake. Two depths.' })).toBeVisible();
    await expect(page.getByRole('button', { name: /EMSC.*71.0 km/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('#globe-view, .garage-studio')).toHaveCount(0);
    await page.goto('/#sec-work');
    await story.click();
    await expect(page.getByRole('heading', { name: 'One earthquake. Two depths.' })).toBeVisible();
    await page.goBack();
    await expect(story).toBeVisible();
    const iodine = page.locator('#project-iodine');
    await expect(iodine.getByRole('status')).toHaveText('Edit undone');
    await iodine.getByRole('link', { name: 'Open-source work' }).click();
    await expect(page.getByRole('heading', { name: 'What happens after Undo?' })).toBeVisible();
    await expect(page).toHaveURL(/cases\/iodine\/\?edit=restored$/);
    await page.getByText('Editor recording', { exact: true }).click();
    const recording = page.getByRole('button', { name: 'Play Iodine demo', exact: true });
    await expect(recording).toBeVisible();
    await expect(page.locator('.iodine-case-screenshot video')).toHaveJSProperty('paused', true);
    await page.getByRole('button', { name: 'Reset edit', exact: true }).press('Enter');
    await page.getByRole('button', { name: 'Undo edit', exact: true }).press('Enter');
    await expect(page).toHaveURL(/cases\/iodine\/\?edit=restored$/);
    await page.reload();
    await expect(page.getByText('Original line restored', { exact: true })).toBeVisible();
    await expect(
      page.getByText('Do not assume the edit is still applied.', { exact: false }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'src/greeting.ts:2', exact: true }).first().click();
    await expect(page.locator('.recovery-source')).toBeFocused();
    await expect(page.getByRole('link', { name: 'View Iodine’s restore code' })).toHaveAttribute(
      'href',
      /editSnapshots\.ts#L92-L107$/,
    );
    await page.getByRole('button', { name: 'Reset edit', exact: true }).press('Enter');
    await expect(page.locator('.iodine-case-evidence .recovery')).toHaveAttribute(
      'data-restored',
      'false',
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}

test('the globe keeps the narrow-phone composition while WebGL loads', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  let releaseGeography!: () => void;
  const gate = new Promise<void>((resolve) => {
    releaseGeography = resolve;
  });
  await page.route('**/projects/globe-geography.bin.gz', async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto('/#sec-work');
    const globe = page.locator('.orbit-feature');
    const art = globe.locator('.orbit-art');
    const heading = page.getByRole('heading', { name: 'meanwhile.', exact: true });
    const poster = globe.getByRole('img', { name: /Globe centered on the North Pacific/ });
    await expect(globe).toHaveAttribute('data-globe-phase', 'loading');
    await expect(poster).toBeVisible();
    await expect(poster).toHaveAttribute('aria-busy', 'false');
    await page.evaluate(() => document.fonts.ready);
    const originalFrame = await art.boundingBox();
    const originalHeading = await heading.boundingBox();
    expect(await poster.boundingBox()).toEqual(originalFrame);

    releaseGeography();
    const rotate = globe.getByRole('button', { name: 'Rotate globe' });
    await expect(globe.getByRole('button', { name: 'Reset globe' })).toBeVisible();
    await expect(globe.getByRole('button', { name: /Pause rotation/ })).toHaveCount(0);
    expect(await art.boundingBox()).toEqual(originalFrame);
    expect(await heading.boundingBox()).toEqual(originalHeading);
    await expect(poster).toBeHidden();
    const canvas = globe.getByRole('img', { name: /Interactive globe/ });
    expect(await canvas.boundingBox()).toEqual(originalFrame);
    await canvas.press('ArrowRight');
    await expect(rotate).toBeVisible();
    await rotate.click();
    await expect(rotate).toHaveCount(0);
    await globe.getByRole('button', { name: 'Reset globe' }).click();
    await globe.getByRole('button', { name: 'Show Kamchatka' }).press('Enter');
    await expect(globe.getByRole('complementary', { name: 'Selected earthquake' })).toContainText(
      'Kamchatka',
    );
    const eventCard = globe.getByRole('complementary', { name: 'Selected earthquake' });
    const emsc = eventCard.getByRole('button', { name: 'EMSC 71.0 km', exact: true });
    const caseLink = eventCard.getByRole('link', { name: 'Read case study', exact: true });
    await emsc.click();
    await caseLink.scrollIntoViewIfNeeded();
    const globePosition = await page.evaluate(() => scrollY);
    await caseLink.click();
    await expect(page).toHaveURL(/\/cases\/meanwhile\/\?agency=EMSC$/);
    await expect(page.getByRole('heading', { name: 'One earthquake. Two depths.' })).toBeFocused();
    const plottedReading = page.getByRole('group', { name: 'Highlight a reported depth' });
    await expect(plottedReading.getByRole('button', { name: 'EMSC 71.0 km' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.goBack();
    await expect(caseLink).toBeFocused();
    await expect(emsc).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => page.evaluate((position) => Math.abs(scrollY - position), globePosition))
      .toBeLessThan(2);
  } finally {
    releaseGeography();
  }
});

for (const [width, height] of [
  [1440, 900],
  [390, 660],
]) {
  test(`case study openings keep saved evidence interactive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (value: string) => sessionStorage.setItem('copied-evidence', value),
        },
      });
    });

    await page.goto('/cases/iodine/');
    const evidence = page.getByRole('region', { name: 'Recorded Iodine edit recovery' });
    const undo = evidence.getByRole('button', { name: 'Undo edit', exact: true });
    await expect(undo).toBeInViewport({ ratio: 1, timeout: 4000 });
    expect((await undo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const code = evidence.locator('.recovery-source');
    const change = code.locator('.recovery-line mark');
    await expect(change).toHaveText('.trim()');
    await expect(change).toBeVisible();
    await undo.click();
    await expect(evidence.locator('.recovery')).toHaveAttribute('data-restored', 'true');
    await expect(change).toBeHidden();
    await expect(evidence.getByText('Original line restored', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/cases\/iodine\/\?edit=restored$/);
    const recording = page.locator('.iodine-case-screenshot');
    const copyLink = page.getByRole('button', { name: 'Copy link', exact: true });
    const recordingRow = await recording.locator('summary').boundingBox();
    const copyBox = await copyLink.boundingBox();
    expect(copyBox!.y).toBeCloseTo(recordingRow!.y, 0);
    expect(copyBox!.height).toBeGreaterThanOrEqual(44);
    expect(copyBox!.x).toBeGreaterThanOrEqual(recordingRow!.x + recordingRow!.width);
    await copyLink.click();
    await expect(page.getByRole('button', { name: 'Link copied', exact: true })).toBeVisible();
    await expect(recording).not.toHaveAttribute('open');
    const saved = await page.evaluate(() => sessionStorage.getItem('copied-evidence'));
    expect(saved).toMatch(/\/cases\/iodine\/\?edit=restored$/);
    await page.goto(saved!);
    await expect(evidence.getByText('Edit undone', { exact: true })).toBeVisible();
    await evidence.getByRole('button', { name: 'Reset edit', exact: true }).click();
    await expect(change).toBeVisible();

    await page.goto('/cases/meanwhile/?agency=EMSC');
    const comparison = page.getByRole('region', { name: 'Kamchatka depth comparison' });
    const emsc = comparison.getByRole('button', { name: 'EMSC 71.0 km', exact: true });
    const usgs = comparison.getByRole('button', { name: 'USGS 54.7 km', exact: true });
    await expect(emsc).toBeInViewport({ ratio: 1 });
    await expect(emsc).toHaveAttribute('aria-pressed', 'true');
    await expect(comparison.getByText('20260817_0000423', { exact: true })).toBeVisible();
    await usgs.press('Enter');
    await expect(usgs).toHaveAttribute('aria-pressed', 'true');
    await expect(comparison.getByText('usd0015edq', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/cases\/meanwhile\/\?agency=USGS$/);
    await page.reload();
    await expect(usgs).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}
