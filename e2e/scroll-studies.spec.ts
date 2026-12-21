import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`recorded globe readings and the F40 study follow scroll at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.route('**/_vercel/**', (route) => route.fulfill({ body: '' }));
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type.startsWith('webgl')) return null;
        return Reflect.apply(get, this, [type, ...args]);
      } as typeof get;
    });
    await page.goto('/#sec-work');
    function place(selector: string, offset: number) {
      return page.locator(selector).evaluate((element, top) => {
        scrollTo({
          top: scrollY + element.getBoundingClientRect().top - innerHeight * top,
          behavior: 'instant',
        });
      }, offset);
    }
    await place('.orbit-feature', 0.2);
    const retryGlobe = page.getByRole('button', {
      name: 'Retry globe',
      exact: true,
    });
    const exploreGlobe = page.getByRole('button', {
      name: 'Explore globe',
      exact: true,
    });
    await expect(retryGlobe.or(exploreGlobe)).toBeVisible();
    if (await exploreGlobe.isVisible()) await exploreGlobe.click();
    await expect(retryGlobe).toBeVisible();

    const quake = page.locator('#project-meanwhile');
    const verdict = quake.getByRole('complementary', {
      name: 'Recorded Kamchatka depth readings',
    });
    await place('#sec-work', 0);
    const parkedScroll = await page.evaluate(() => scrollY);
    await expect(verdict).toHaveCSS('opacity', '1');
    await expect(verdict).toContainText('54.7 km');
    await expect(verdict).toContainText('71.0 km');
    expect(await page.evaluate(() => scrollY)).toBe(parkedScroll);
    const pinPosition = () =>
      quake.locator('.quake-reading-track').evaluate((pin) => {
        const art = pin.parentElement!.getBoundingClientRect();
        const rect = pin.getBoundingClientRect();
        return {
          x: (rect.left + rect.width / 2 - art.left) / art.width,
          y: (rect.top + rect.height / 2 - art.top) / art.height,
        };
      });
    const original = await pinPosition();
    const compare = quake.getByRole('button', { name: 'Compare the Kamchatka reports' });
    await compare.click();
    const back = quake.getByRole('button', { name: 'Back to globe' });
    await expect(back).toBeVisible();
    const resized = await pinPosition();
    expect(resized.x).toBeCloseTo(original.x, 2);
    expect(resized.y).toBeCloseTo(original.y, 2);
    await back.click();
    await expect(compare).toBeFocused();
    await place('#sec-work', 0.8);
    await expect(verdict).toBeHidden();
    await place('#sec-work', 0);
    await expect(verdict).toHaveCSS('opacity', '1');

    const track = page.locator('.scroll-film-track');
    const stage = page.locator('.rear-finish-stage');
    await page.evaluate(() => {
      location.hash = 'f40-study';
    });
    const progress = () => page.locator('.rear-finish').evaluate((el) => Number(el.dataset.finish));
    await expect.poll(progress).toBe(0);
    const scrub = async (fraction: number) =>
      track.evaluate((el, fraction) => {
        const travel = el.clientHeight - el.firstElementChild!.clientHeight;
        scrollBy({
          top: el.getBoundingClientRect().top + travel * fraction,
          behavior: 'instant',
        });
      }, fraction);
    const invitation = page.getByRole('heading', { name: 'Get in touch', exact: true });
    const email = page.getByRole('link', {
      name: 'me@aidenjang.com',
      exact: true,
    });
    await expect(email).toBeHidden();
    await expect(invitation).toBeHidden();
    const start = await track.getByRole('slider').boundingBox();
    await scrub(0.44);
    await expect.poll(progress).toBeGreaterThan(0.48);
    await expect(stage.locator('canvas')).toBeVisible();
    await expect(track.getByRole('slider')).toHaveAttribute('aria-valuetext', /^\d+% paint$/);
    const mid = await track.getByRole('slider').boundingBox();
    expect(mid!.y).toBeCloseTo(start!.y, 0);
    await expect(track.locator('.scroll-film')).toHaveCSS('position', 'sticky');
    expect(
      await track
        .locator('.scroll-film')
        .evaluate((el) => getComputedStyle(el, '::before').content),
    ).toBe('none');
    await scrub(0.79);
    await expect.poll(progress).toBe(1);
    await expect(email).toBeInViewport();
    await expect(track.getByRole('heading')).toBeHidden();
    await scrub(0.92);
    await expect(invitation).toBeInViewport();
    const paintedStill = stage.locator('.rear-paint img');
    const paint = await paintedStill.evaluate((el: HTMLImageElement) => el.currentSrc);
    await expect(stage.locator('.rear-paint')).toHaveCSS('opacity', '1');
    await expect(email).toBeInViewport();
    await page.evaluate(() => {
      location.hash = 'sec-contact';
    });
    await expect(email).toBeInViewport();
    await expect(stage.locator('.rear-paint')).toHaveCSS('opacity', '1');
    expect(await paintedStill.evaluate((el: HTMLImageElement) => el.currentSrc)).toBe(paint);
    await scrub(0.3);
    await expect.poll(progress).toBeLessThan(0.4);
    await expect(email).toBeHidden();
    await expect(invitation).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => {
      location.hash = 'f40-study';
    });
    const slider = track.getByRole('slider');
    await expect(slider).toBeInViewport();
    await expect(stage.locator('canvas')).toBeHidden();
    await slider.fill('100');
    await expect.poll(progress).toBe(1);
  });
}

for (const width of [1440, 390]) {
  test(`garden, drawing desk and Contact stay pinned during scroll at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.route('**/*.glb', (route) => route.abort());
    await page.goto('/#project-bloomnote');
    const garden = page.locator('.studio-garden-page');
    const desk = page.locator('.studio-desk-pin');
    await expect(garden).toBeInViewport();
    await page.evaluate(() => document.fonts.ready.then(() => true));

    const checkPin = async (selector: string) => {
      const panel = page.locator(selector);
      await expect(panel).toBeInViewport();
      const samples = await panel.evaluate(async (el) => {
        const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const top = () => el.getBoundingClientRect().top;
        await frame();
        await frame();
        const origin = top();
        const shifts = [];
        const travel = [];
        for (const dy of [6, 26, -26, -6]) {
          const start = scrollY;
          scrollBy({ top: dy, behavior: 'instant' });
          travel.push(scrollY - start);
          // Sampling only after the scroll handler runs misses the one-frame jump.
          for (let i = 0; i < 3; i++) {
            shifts.push(Math.abs(top() - origin));
            await frame();
          }
        }
        return { travel, drift: Math.max(...shifts) };
      });
      expect(samples.travel).toEqual([6, 26, -26, -6]);
      expect(samples.drift, selector).toBeLessThan(1);
    };

    const moveToLeaf = (progress: number) =>
      desk.evaluate((pin, progress) => {
        const lane = pin.closest('.studio-route')!;
        const top = lane.getBoundingClientRect().top - parseFloat(getComputedStyle(pin).top);
        scrollBy({ top: top - (1 - progress) * pin.clientHeight, behavior: 'instant' });
      }, progress);
    await moveToLeaf(0);
    await checkPin('.studio-garden-page');
    await moveToLeaf(0.71);
    await expect(desk).toHaveAttribute('data-arriving', '');
    await checkPin('.studio-desk-pin');
    await page.locator('.scroll-film-track').evaluate((track) => {
      const travel = track.clientHeight - track.firstElementChild!.clientHeight;
      scrollBy({ top: track.getBoundingClientRect().top + travel * 0.91, behavior: 'instant' });
    });
    await expect(page.locator('#sec-contact')).toHaveAttribute('data-show-footer', '');
    await checkPin('#sec-contact .closing-title');
    await checkPin('#sec-contact .contact-footer');
  });
}
