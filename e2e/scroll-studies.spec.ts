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
    const sceneAtCenter = () =>
      page.evaluate(() => {
        const hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
        return hit?.closest('.rear-finish')
          ? 'garage'
          : hit?.closest('.meal-story')
            ? 'worth'
            : null;
      });
    await scrub(-0.08);
    await expect.poll(sceneAtCenter).toBe('worth');
    await scrub(0.02);
    await expect.poll(sceneAtCenter).toBe('garage');
    const worth = page.locator('.meal-app');
    await worth.evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
    await expect.poll(sceneAtCenter).toBe('worth');
    await expect(worth).toBeFocused();
    await track.getByRole('slider').focus();
    await expect.poll(sceneAtCenter).toBe('garage');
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
    const clay = stage.locator('.rear-finish-art > .rear-clay');
    await expect(clay).toHaveCSS('opacity', '0');
    await expect(stage.locator('.rear-lamplit')).toHaveCSS('opacity', '0');
    expect(await paintedStill.evaluate((el: HTMLImageElement) => el.currentSrc)).toBe(paint);
    await scrub(0.3);
    await expect.poll(progress).toBeLessThan(0.4);
    await expect(clay).toHaveCSS('opacity', '1');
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
    const leaf = page.locator('.studio-leaf-flight .leaf-art');
    await moveToLeaf(0.25);
    await expect(desk).toHaveAttribute('data-arriving', '');
    await expect(leaf).toBeVisible();
    const outbound = (await leaf.boundingBox())!;
    await moveToLeaf(0.71);
    await expect(desk).toHaveAttribute('data-arriving', '');
    await checkPin('.studio-desk-pin');
    const flowers = page.locator('.garden-pin');
    await expect(flowers).toHaveCSS('opacity', '0');
    await moveToLeaf(0.25);
    await expect(flowers).toHaveCSS('opacity', '1');
    await expect(leaf).toBeVisible();
    await expect
      .poll(async () => {
        const inbound = await leaf.boundingBox();
        return inbound ? Math.hypot(inbound.x - outbound.x, inbound.y - outbound.y) : Infinity;
      })
      .toBeLessThan(1);
    await page.locator('.scroll-film-track').evaluate((track) => {
      const travel = track.clientHeight - track.firstElementChild!.clientHeight;
      scrollBy({ top: track.getBoundingClientRect().top + travel * 0.91, behavior: 'instant' });
    });
    await expect(page.locator('#sec-contact')).toHaveAttribute('data-show-footer', '');
    await checkPin('#sec-contact .closing-title');
    await checkPin('#sec-contact .contact-footer');
  });
}

for (const width of [1412, 390]) {
  test(`ink and room camera follow fine and stepped scroll in both directions at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 715 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.route('**/*.glb', (route) => route.abort());
    await page.goto('/#project-iguess');
    const lane = page.locator('.studio-route');
    await expect(lane.locator('.room-objects')).toHaveAttribute('data-positioned', 'true');
    await expect(lane.locator('#drawing-board')).toBeInViewport({ ratio: 0.95 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const trace = await lane.evaluate(async (el) => {
      const desk = el.querySelector<HTMLElement>('.studio-desk-pin')!;
      const world = el.querySelector<HTMLElement>('.room-world')!;
      const ink = el.querySelector<HTMLElement>('#drawing-board')!;
      const span = el.querySelector<HTMLElement>('#project-mrrp')!.offsetTop;
      const top = scrollY + el.getBoundingClientRect().top - parseFloat(getComputedStyle(desk).top);
      const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
      const seek = async (y: number) => {
        scrollTo({ top: top + y, behavior: 'instant' });
        await frame();
        await frame();
        await frame();
        return Number(ink.dataset.inkPoints);
      };
      const total = await seek(0);
      const start = await seek(-0.49 * desk.clientHeight);
      const complete = await seek(-0.14 * desk.clientHeight);
      const room = el.querySelector<HTMLElement>('.studio-room-pin')!;
      const crossings = [];
      for (const direction of [1, -1]) {
        let last = await frame();
        const gaps = [];
        for (let i = 0; i <= 8; i++) {
          const fraction = direction > 0 ? i / 8 : 1 - i / 8;
          scrollTo({ top: top + fraction * span, behavior: 'instant' });
          const now = await frame();
          gaps.push(now - last);
          last = now;
        }
        // Include the first settled paint, where the room takes over from the desk.
        gaps.push((await frame()) - last);
        crossings.push({
          mode: (el as HTMLElement).dataset.mode,
          deskInert: desk.inert,
          roomInert: room.inert,
          worstMs: Math.round(Math.max(...gaps)),
        });
      }
      await seek(0.28 * span);
      const layers = () => [desk, room].map((node) => Number(getComputedStyle(node).opacity));
      const covered = layers();
      await seek(0.08 * span);
      const returning = layers();
      await seek(0.23 * span);
      const sample = (time: number) => {
        const m = new DOMMatrixReadOnly(getComputedStyle(world).transform);
        return { time, y: scrollY, pin: desk.getBoundingClientRect().top, scale: m.a, roll: m.b };
      };
      const runs = [];
      for (const direction of [1, -1]) {
        const samples = [sample(await frame())];
        for (const px of [3, 7, 15, 10, 4, 1, 72, 54]) {
          const deltaY = direction * px;
          window.dispatchEvent(new WheelEvent('wheel', { deltaY }));
          scrollBy({ top: deltaY, behavior: 'instant' });
          const begin = performance.now();
          do {
            samples.push(sample(await frame()));
          } while (px > 40 && performance.now() - begin < 100);
        }
        for (let i = 0; i < 4; i++) samples.push(sample(await frame()));
        runs.push({ direction, samples });
      }
      return { total, start, complete, crossings, covered, returning, runs };
    });
    await info.attach('scroll-samples', {
      body: JSON.stringify(trace),
      contentType: 'application/json',
    });
    // CI frame times are diagnostic. Interaction must transfer correctly on every runner.
    console.log(
      'Room crossing intervals',
      info.project.name,
      width,
      JSON.stringify(trace.crossings),
    );
    expect(trace.crossings).toMatchObject([
      { mode: 'room', deskInert: true, roomInert: false },
      { mode: 'desk', deskInert: false, roomInert: true },
    ]);
    expect(trace.start).toBeGreaterThan(0);
    expect(trace.start).toBeLessThan(trace.total);
    expect(trace.complete).toBe(trace.total);
    expect(trace.covered).toEqual([0, 1]);
    expect(trace.returning[0]).toBe(1);
    expect(trace.returning[1]).toBeGreaterThan(0);
    expect(trace.returning[1]).toBeLessThan(1);
    for (const { direction, samples } of trace.runs) {
      const first = samples[0];
      expect((first.scale - samples.at(-1)!.scale) * direction).toBeGreaterThan(0.01);
      for (const [i, s] of samples.entries()) {
        expect(Math.abs(s.roll)).toBeLessThan(0.0001);
        expect(Math.abs(s.pin - first.pin)).toBeLessThan(1);
        if (i) expect((s.scale - samples[i - 1].scale) * direction).toBeLessThan(0.001);
      }
    }
    expect(trace.runs[1].samples.at(-1)!.scale).toBeCloseTo(trace.runs[0].samples[0].scale, 2);
  });
}
