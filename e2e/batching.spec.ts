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
    await page.goto(shortPhone ? '/classic/?car=20' : '/classic/#sec-work', {
      waitUntil: 'domcontentloaded',
    });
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
    const result = figure.locator('.batch-result');
    const unit = figure.locator('.batch-unit');
    const expectSummary = async () => {
      await expect(
        summary.getByRole('heading', { name: 'One request for the whole ad slot.', exact: true }),
      ).toBeInViewport({ ratio: 1 });
      const description = summary.locator('p');
      await expect(description).toHaveText(
        'A large ad slot used to take about 120 API calls to load its line items. Now it takes one.',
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
          const delta = top + travel * fraction;
          if (fast) window.dispatchEvent(new WheelEvent('wheel', { deltaY: delta }));
          window.scrollBy({ top: delta, behavior: 'instant' });
        },
        { fraction, fast },
      );
    const expectFastArrival = async () => {
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await expect(canvas).not.toBeInViewport();
      await scrub(0.99, true);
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
    await scrub(0.49);
    await expect(figure).toHaveAttribute('data-phase', 'batching');
    await expect(unit).toBeVisible();
    await expect(result).toBeHidden();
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
    // The strips form a readable 1 before the final outline fills in.
    await scrub(0.68);
    await expect(result).toHaveText('1 API request');
    await expect(result).toBeVisible();
    await expect(unit).toBeHidden();
    const followupSwipe = { 1440: 450, 390: 380, 375: 300 }[viewport.width];
    if (followupSwipe) {
      await scrub(0.74);
      await expect(figure).toHaveAttribute('data-phase', 'batching');
      await scrub(0.78);
      await expect(figure).toHaveAttribute('data-phase', 'after');
      await expect(result).toBeInViewport({ ratio: 1 });
      await page.evaluate((top) => scrollBy({ top, behavior: 'instant' }), followupSwipe);
      await expect(
        page.locator('#sec-experience a.experience-outcome[href="/cases/publisher-platform/"]'),
      ).toBeInViewport({ ratio: 1 });
    }
    await scrub(0.96);
    await expect(figure).toHaveAttribute('data-phase', 'after');
    await expect(result).toBeVisible();
    await expect(result).toBeInViewport({ ratio: 1 });
    await expectSummary();
    await expect.poll(requestInk).toBeLessThan(start * 0.68);
    await scrub(0.74);
    await expect(figure).toHaveAttribute('data-phase', 'batching');
    await expect(result).toBeVisible();
    await expect(unit).toBeHidden();
    await scrub(0);
    await expect(figure).toHaveAttribute('data-phase', 'before');
    await expect(unit).toBeVisible();
    await expect(result).toBeHidden();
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

for (const width of [390, 1440]) {
  test(`globe strokes meet the request print and release on reverse scroll at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/?car=20');
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    const section = page.locator('#sec-experience');
    const ring = page.locator('.request-ring');
    const print = section.locator('.request-pulse');
    const move = (progress: number) =>
      section.evaluate((el, t) => {
        const end = parseFloat(getComputedStyle(el).scrollMarginTop);
        scrollTo({
          top: scrollY + el.getBoundingClientRect().top - (innerHeight + (end - innerHeight) * t),
          behavior: 'instant',
        });
      }, progress);
    await move(0.415);
    await expect(ring).toHaveCSS('opacity', '1');
    await expect(ring).toHaveCSS('pointer-events', 'none');
    await expect(page.locator('#sec-work')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(print).toHaveCSS('opacity', '0');
    const midpoint = await print.boundingBox();
    await move(1);
    await expect(ring).toHaveCount(0);
    await expect(print).toHaveCSS('opacity', '1');
    await expect(section.locator('.batch-print')).toHaveAttribute('data-phase', 'before');
    const landing = await print.boundingBox();
    expect(Math.abs(landing!.y - midpoint!.y)).toBeLessThan(6);
    await move(0.72);
    await expect(ring).toHaveCSS('opacity', '1');
    const pin = await page.evaluate(async () => {
      const panels = document.querySelectorAll(
        '.earthquake-feature, .experience-opening, .batch-print-sheet',
      );
      const tops = () => Array.from(panels, (el) => el.getBoundingClientRect().top);
      const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const baseline = tops();
      const shifts = [];
      const travel = [];
      for (const dy of [26, -26]) {
        const start = scrollY;
        scrollBy({ top: dy, behavior: 'instant' });
        travel.push(scrollY - start);
        // Sample before the animation callback can hide a one-frame slip.
        for (let i = 0; i < 3; i++) {
          shifts.push(...tops().map((top, index) => Math.abs(top - baseline[index])));
          await frame();
        }
      }
      return { count: panels.length, travel, drift: Math.max(...shifts) };
    });
    expect(pin.count).toBe(3);
    expect(pin.travel).toEqual([26, -26]);
    expect(pin.drift).toBeLessThan(1);
    await move(-0.1);
    await expect(ring).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Compare the Kamchatka reports' })).toBeVisible();
    await move(0.42);
    await expect(ring).toHaveCount(1);
    const link = section.locator('.experience-case');
    await page.keyboard.press('a');
    await link.focus();
    await expect(link).toBeFocused();
    await expect(ring).toHaveCount(0);
    await expect(link).toBeInViewport();
    await link.blur();
    await move(0.42);
    await expect(ring).toHaveCount(1);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(ring).toHaveCount(0);
    await expect(print).toHaveCSS('opacity', '1');
  });
}
