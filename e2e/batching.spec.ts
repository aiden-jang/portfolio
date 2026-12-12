import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 650 },
  { width: 390, height: 844 },
  { width: 375, height: 667 },
  { width: 320, height: 568 },
  { width: 844, height: 390 },
]) {
  test(`requests merge with scroll at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    const shortPhone = viewport.width === 375;
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        return type.includes('webgl') ? null : Reflect.apply(get, this, [type, ...args]);
      } as typeof get;
    });
    await page.goto(shortPhone ? '/' : '/#sec-work', { waitUntil: 'domcontentloaded' });
    if (shortPhone) {
      await page.evaluate(() => document.fonts.ready.then(() => {}));
    } else {
      const featuredWork = page.locator('#sec-work');
      // The initial hash landing runs on a frame and may be restored after a font reflow.
      await expect
        .poll(
          () =>
            featuredWork.evaluate(async (section) => {
              await document.fonts.ready;
              await new Promise<void>((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
              );
              return Math.abs(section.getBoundingClientRect().top);
            }),
          { message: 'Featured Work finishes its hash landing before the first scrub' },
        )
        .toBeLessThanOrEqual(1);
    }
    const lane = page.locator('#batching-study');
    const figure = lane.getByRole('figure', { name: 'Request batching comparison' });
    const summary = figure.locator('.batch-summary');
    const result = figure.getByText('2s', { exact: true });
    const expectSummary = async () => {
      await expect(
        summary.getByRole('heading', { name: 'Ad Slot Details', exact: true }),
      ).toBeInViewport({ ratio: 1 });
      const description = summary.locator('p');
      await expect(description).toHaveText(
        'I combined 120 API calls into one, cutting the wait from a minute to 2 seconds.',
      );
      await expect(description).toBeInViewport({ ratio: 1 });
    };
    const canvas = figure.locator('canvas');
    const requestInk = () =>
      canvas.evaluate((el: HTMLCanvasElement) => {
        const pixels = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data;
        let ink = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] > 180) ink++;
        }
        return ink;
      });
    const scrub = (fraction: number, fast = false) =>
      lane.evaluate(
        (el, { fraction, fast }) => {
          const pin = el.querySelector<HTMLElement>('[data-study-pin]')!;
          const top = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(pin).top) || 0);
          const travel = (el as HTMLElement).offsetHeight - pin.offsetHeight;
          const originalTravel = travel / 0.73;
          const delta = top + Math.min(travel, originalTravel * fraction);
          if (fast) window.dispatchEvent(new WheelEvent('wheel', { deltaY: delta }));
          window.scrollBy({ top: delta, behavior: 'instant' });
        },
        { fraction, fast },
      );
    const expectFastArrival = async () => {
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await expect(canvas).not.toBeInViewport();
      await scrub(0.72, true);
      await expect(figure).toHaveAttribute('data-phase', 'after');
      await expect(result).toBeInViewport({ ratio: 1 });
      await expectSummary();
      await expect(canvas).toBeInViewport({ ratio: 0.6 });
    };

    await expect(figure.getByRole('button', { includeHidden: true })).toHaveCount(0);
    await expect(figure.getByText('Line items', { exact: true })).toHaveCount(0);
    if (shortPhone) await expectFastArrival();
    await scrub(0);
    await expect(figure).toHaveAttribute('data-phase', 'before');
    await expectSummary();
    await expect(canvas).toBeInViewport({ ratio: 0.6 });
    const start = await requestInk();
    expect(start).toBeGreaterThan(120);
    await scrub(0.36);
    await expect(figure).toHaveAttribute('data-phase', 'batching');
    await expectSummary();
    await expect.poll(requestInk).toBeLessThan(start);
    if (viewport.width === 1440 || viewport.width === 390) {
      const position = () => figure.evaluate((el) => Number(el.getAttribute('data-pulse')));
      const partial = await position();
      // Wait past the former settle animation to catch movement while scroll is stationary.
      await page.waitForTimeout(460);
      expect(await position()).toBe(partial);
      await scrub(0.08);
      await expect.poll(position).toBeLessThan(partial);
    }
    const followupSwipe = { 1440: 450, 390: 380, 375: 300 }[viewport.width];
    if (followupSwipe) {
      await scrub(0.64);
      await expect(figure).toHaveAttribute('data-phase', 'batching');
      await scrub(0.655);
      await expect(result).toBeInViewport({ ratio: 1 });
      await page.evaluate((top) => scrollBy({ top, behavior: 'instant' }), followupSwipe);
      await expect(
        page.getByRole('button', { name: /Replacing a live PHP backend/ }),
      ).toBeInViewport({ ratio: 1 });
    }
    await scrub(0.7);
    await expect(figure).toHaveAttribute('data-phase', 'after');
    await expect(result).toBeVisible();
    await expect(result).toBeInViewport({ ratio: 1 });
    await expectSummary();
    await expect.poll(requestInk).toBeLessThan(start * 0.68);
    await scrub(0);
    await expect(figure).toHaveAttribute('data-phase', 'before');
    await expectSummary();
    await expect.poll(requestInk).toBeGreaterThan(start * 0.95);

    if (!shortPhone) {
      await expectFastArrival();
      await expect.poll(requestInk).toBeLessThan(start * 0.68);
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await scrub(0);
    await expect(figure).toHaveAttribute('data-phase', 'after');
    await expect(result).toBeInViewport({ ratio: 1 });
    await expectSummary();
    await expect.poll(requestInk).toBeLessThan(start * 0.68);
    await expect(figure.getByRole('button', { includeHidden: true })).toHaveCount(0);
  });
}
