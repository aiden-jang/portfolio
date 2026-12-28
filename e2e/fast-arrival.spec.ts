import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 375, height: 667 },
]) {
  test(`fast scroll still shows the globe and Iodine at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type.startsWith('webgl') && this.id !== 'globe-view') return null;
        return Reflect.apply(getContext, this, [type, ...args]);
      } as typeof getContext;
    });
    await page.goto('/classic/?car=20', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    const travelTo = (id: string, progress?: number) =>
      page.locator(id).evaluate((element, position) => {
        const pin = element.querySelector<HTMLElement>('[data-study-pin]');
        const top = element.getBoundingClientRect().top;
        const delta =
          pin && position !== undefined
            ? top -
              parseFloat(getComputedStyle(pin).top) +
              ((element as HTMLElement).offsetHeight - pin.offsetHeight) * position
            : top - innerHeight * 0.24;
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: delta }));
        scrollBy({ top: delta, behavior: 'instant' });
      }, progress);

    const globe = page.locator('.orbit-feature');
    const readings = page.locator('#project-meanwhile').getByRole('complementary', {
      name: 'Recorded Kamchatka depth readings',
    });
    const title = page.getByRole('heading', { name: 'meanwhile.', exact: true });
    await page.locator('#sec-work').evaluate((el) => {
      scrollTo({
        top: scrollY + el.getBoundingClientRect().top - innerHeight * 0.83,
        behavior: 'instant',
      });
    });
    await expect(globe).toHaveAttribute('data-globe-phase', 'ready');
    await expect(readings).toBeHidden();
    const rebound = await title.evaluate(async (element) => {
      scrollBy({ top: innerHeight * 0.14, behavior: 'instant' });
      const first = element.getBoundingClientRect().top;
      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
      return Math.abs(element.getBoundingClientRect().top - first);
    });
    expect(rebound).toBeLessThan(1.5);
    await travelTo('#project-meanwhile', 0.58);
    await expect(globe.getByRole('button', { name: 'Pause rotation' })).toBeAttached();
    await expect(readings).toHaveCSS('opacity', '1');

    const editor = page.locator('#project-iodine .recovery');
    const status = editor.getByRole('status');
    await travelTo('#project-iodine .recovery');
    await expect(editor).toBeInViewport({ ratio: 0.4 });
    const parkedEditor = await page.evaluate(() => scrollY);
    await expect(status).toHaveText('Edit undone');
    await expect(page.locator('#project-iodine video')).toHaveCount(0);
    await expect(status).toHaveText('Agent edit', { timeout: 4000 });
    await expect(status).toHaveText('Edit undone');
    expect(await page.evaluate(() => scrollY)).toBe(parkedEditor);
    await expect(page.getByRole('link', { name: 'Open-source work' })).toHaveAttribute(
      'href',
      /edit=restored/,
    );

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await editor.scrollIntoViewIfNeeded();
    await expect(status).toHaveText('Edit undone');
  });
}

test.describe('Iodine on a short phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

  test('Undo and the agent context survive a case-study round trip', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/#project-iodine', { waitUntil: 'domcontentloaded' });
    const editor = page.locator('#project-iodine');
    await expect(editor.getByRole('status')).toHaveText('Edit undone');
    const agentContext = editor.locator('.undo-agent-context');
    await expect(agentContext.getByText('edit_reverted', { exact: true })).toBeInViewport();
    const caseLink = editor.getByRole('link', { name: 'Open-source work' });
    await caseLink.tap();
    const evidence = page.getByRole('region', { name: 'Recorded Iodine edit recovery' });
    await expect(evidence.locator('.undo-agent-context')).toHaveAttribute('data-restored', 'true');
    await page.goBack();
    await expect(caseLink).toBeFocused();
    await expect(agentContext).toHaveAttribute('data-restored', 'true');
    await editor.getByRole('button', { name: 'Reapply edit' }).tap({ timeout: 5000 });
    await expect(agentContext.getByText('edit_reverted', { exact: true })).toHaveCount(0);
    await expect(editor.getByRole('status')).toHaveText('Agent edit');
    await editor.getByRole('button', { name: 'Undo edit' }).tap();
    await expect(editor.getByRole('status')).toHaveText('Edit undone');
    await expect(
      agentContext.getByText('Read the file again before changing it.', { exact: false }),
    ).toBeInViewport({ ratio: 1 });
  });
});

for (const width of [800, 844, 932]) {
  test(`Iodine keeps Undo reachable in landscape at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 390 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#project-iodine');
    const editor = page.locator('#project-iodine');
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    await editor.evaluate((article) => {
      const header = document.querySelector('.portfolio-header')!.getBoundingClientRect();
      scrollBy({ top: article.getBoundingClientRect().top - header.bottom, behavior: 'instant' });
    });
    const action = editor.locator('.undo-actions button[data-action]');
    await expect(action).toBeInViewport({ ratio: 1 });
    const bounds = await action.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    const clipped = await editor
      .locator('.undo-row, .undo-row code, .undo-actions')
      .evaluateAll((nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth).length);
    expect(clipped).toBe(0);
    await expect(action).toHaveAttribute('data-action', 'reset');
    await action.click();
    await expect(action).toHaveAttribute('data-action', 'undo');
    await expect(action).toBeInViewport({ ratio: 1 });
  });
}
