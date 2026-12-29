import { test, expect } from '@playwright/test';
for (const width of [1440, 1024, 768, 390, 375, 320]) {
  test(`project scenes and Work fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : width < 600 ? 667 : 900 });
    await page.route('**/*.glb', (route) => route.abort());
    if (width === 320)
      await page.route('**/projects/scenes/wherever-pizza.jpg', (route) =>
        route.fulfill({ status: 404 }),
      );
    await page.goto('/#project-wherever');
    const dinner = page.locator('#project-wherever');
    if (width === 320) await expect(dinner.getByText('Pizza for two')).toBeVisible();
    else await expect(dinner.getByAltText('Pepperoni pizza on a wooden peel')).toBeInViewport();
    await expect(dinner.getByRole('link', { name: 'Open app: wherever' })).toHaveAttribute(
      'target',
      '_blank',
    );
    const projectFrames = await page
      .locator('#project-bloomnote, #project-iguess, #project-mrrp, #project-wherever')
      .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
    const contentWidth = await page.evaluate(() => document.documentElement.clientWidth);
    for (const frame of projectFrames) {
      expect(frame.left).toBeCloseTo(0);
      expect(frame.width).toBeCloseTo(contentWidth, 0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      contentWidth + 1,
    );
    await page.goto('/#sec-more-work');
    const listing = page.locator('#sec-more-work');
    await expect(listing.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport();
    await expect(listing.locator('#project-iodine')).toHaveCount(1);
    await expect(listing.getByRole('heading', { name: 'Shared sign-in', exact: true })).toHaveCount(
      0,
    );
    await expect(listing.locator('#batching-study, #f40-study')).toHaveCount(0);
    await page.goto('/#sec-work');
    const browse = page.getByRole('link', { name: 'View all projects' });
    await expect(browse).toBeInViewport({ ratio: 1 });
    if (width < 700) {
      await browse.scrollIntoViewIfNeeded();
      const target = (await browse.boundingBox())!;
      const x = target.x + target.width / 2,
        y = target.y + target.height / 2;
      for (const offset of [-21, 21]) {
        expect(
          await browse.evaluate(
            (link, point) => document.elementFromPoint(point.x, point.y)?.closest('a') === link,
            { x, y: y + offset },
          ),
        ).toBe(true);
      }
    }
    await browse.click();
    await expect(page).toHaveURL(/\/#projects$/);
    await expect(page.getByRole('button', { name: 'Preview Shared sign-in' })).toBeVisible();
    await expect(page.locator('.index-project')).toHaveCount(9);
    await expect(page.getByRole('button', { name: 'Engineering', exact: true })).toBeVisible();
    for (const path of ['/work/request-batching/', '/cases/request-batching/']) {
      await expect(page.locator('.index-catalog a[href="' + path + '"]')).toHaveCount(0);
    }
    await expect(page.getByRole('link', { name: /^(120 calls → 1|F40 study)/ })).toHaveCount(0);
    await page.mouse.move(0, 0);
    for (const [title, destination, preview] of [
      ['meanwhile.', '/work/meanwhile/', 'Locate quake'],
      ['Iodine', '/work/iodine/', 'Undo change'],
    ]) {
      await expect(
        page.getByRole('button', { name: preview + ' — ' + title, exact: true }),
      ).toBeVisible();
      const titleLink = page.getByRole('link', { name: title + ' Case study', exact: true });
      await expect(titleLink).toHaveAttribute('href', destination);
      await expect(titleLink.getByText('Case study', { exact: true })).toBeVisible();
    }
    await expect(
      page.getByRole('link', { name: 'Explore globe — meanwhile.', exact: true }),
    ).toHaveAttribute('href', '/?start=work');
    const undo = page.getByRole('link', { name: 'Undo an edit — Iodine', exact: true });
    await expect(undo).toHaveAttribute('href', '/?start=iodine');
    expect((await undo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const projects = page.getByRole('heading', { name: 'Projects', exact: true });
    await expect(projects).toBeInViewport({ ratio: 1 });
    const cards = page.locator('.index-project');
    await expect(cards.first()).toBeInViewport();
    const external = cards.locator('a[target="_blank"][rel~="noopener"][href^="https://"]');
    await expect(external).toHaveCount(9);
    const heights = await external.evaluateAll((links) =>
      links.map((link) => link.getBoundingClientRect().height),
    );
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    const app = page.getByRole('link', { name: 'Open app — bloomnote', exact: true });
    await expect(app).toHaveAttribute('href', 'https://bloomnote.aidenjang.com');
    await expect(app).toHaveAccessibleDescription('Opens in a new tab');
    await expect(page.getByRole('link', { name: 'View commits — Iodine' })).toHaveAttribute(
      'href',
      'https://github.com/hyunwookshin/iodine/commits/main/?author=aiden-jang',
    );
    await expect(page.getByRole('link', { name: 'Project notes for bloomnote' })).toHaveAttribute(
      'href',
      '/cases/bloomnote/',
    );
    const collection = page.getByRole('dialog', { name: 'All projects' });
    await expect(collection.getByRole('contentinfo')).toHaveCount(0);
    await expect(collection.getByRole('button', { name: 'Close' })).toBeInViewport();
    await expect(page.locator('.email')).toHaveAttribute('href', 'mailto:me@aidenjang.com');
    const covers = cards.locator('.index-project-cover');
    const [globe, iodine, bloomnote] = await covers.evaluateAll((links) =>
      links.slice(0, 3).map((link) => link.getBoundingClientRect().toJSON()),
    );
    for (const [index, cover] of [globe, iodine].entries()) {
      const title = await cards.nth(index).getByRole('heading').boundingBox();
      expect(cover.width).toBeGreaterThan(bloomnote.width * (width > 900 ? 1.2 : 2));
      expect(title!.x).toBeCloseTo(cover.x, 0);
      expect(title!.y).toBeGreaterThanOrEqual(cover.bottom);
      expect(title!.y - cover.bottom).toBeLessThanOrEqual(31);
    }
    if (width > 900) {
      expect(iodine.x).toBeGreaterThan(globe.right);
      expect(iodine.y).toBeCloseTo(globe.y, 0);
      expect(iodine.height).toBeCloseTo(globe.height, 0);
      expect(globe.width / iodine.width).toBeCloseTo(1.2, 2);
    } else {
      expect(iodine.x).toBeCloseTo(globe.x, 0);
      expect(iodine.y).toBeGreaterThan(globe.bottom);
    }
    if (width <= 640) {
      expect(iodine.height).toBeLessThan(globe.height);
      if (width === 390) {
        await page.locator('.work-covers').evaluate((el) => el.scrollIntoView({ block: 'start' }));
        await expect(cards.nth(3)).toBeInViewport({ ratio: 1 });
      }
    }
    await collection.evaluate((dialog) => {
      dialog.scrollTop = dialog.scrollHeight;
    });
    await expect(cards.last()).toBeInViewport({ ratio: 0.99 });
    if (width === 1440 || width === 390) {
      const bar = await collection.locator('.collection-head').boundingBox();
      const heading = await collection.locator('#covers-heading').boundingBox();
      expect(heading!.y).toBeGreaterThan(bar!.y + bar!.height);
    }
    await page.getByRole('button', { name: 'Engineering', exact: true }).click();
    await expect(page.locator('.experience-outcome[href="/work/request-batching/"]')).toContainText(
      '120 requests became one',
    );
    await expect(page.locator('.experience-outcome')).toHaveCount(10);
    const indexOverflow = await page.evaluate(() => {
      const root = document.querySelector('#allProjects')!;
      return Math.max(
        root.scrollWidth - root.clientWidth,
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    });
    expect(indexOverflow).toBeLessThanOrEqual(1);
  });
}

test('Work previews respond to hover, keyboard focus and Escape without changing pages', async ({
  page,
}) => {
  await page.goto('/work/#projects-heading');
  const quake = page.locator('.index-project-meanwhile').getByRole('button');
  await quake.hover();
  await expect(quake.locator('..')).toContainText('54.7 km deep · USGS');
  await page.mouse.move(0, 0);
  await expect(quake.locator('..')).toContainText('17 Aug 2026');
  const editor = page.locator('.index-project-iodine').getByRole('button');
  await page.getByRole('link', { name: 'Open app — meanwhile.', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(editor).toBeFocused();
  await expect(editor.locator('..')).toContainText('Restored');
  await page.keyboard.press('Escape');
  await expect(editor).toBeFocused();
  await expect(editor.locator('..')).toContainText('Agent edit');
  await expect(page).toHaveURL(/\/#projects$/);
});

test.describe('Work previews on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('tapping each cover toggles it in place and loads a small pizza cover', async ({ page }) => {
    await page.goto('/work/#projects-heading');
    for (const [project, action, reset] of [
      ['meanwhile', 'Locate quake', 'Reset view'],
      ['iodine', 'Undo change', 'Replay edit'],
    ]) {
      const cover = page.locator('.index-project-' + project).getByRole('button');
      await expect(cover).toContainText(action);
      await cover.tap();
      await expect(cover).toContainText(reset);
      await cover.tap();
      await expect(cover).toContainText(action);
    }
    const cover = page.locator('.index-project-wherever img');
    await cover.scrollIntoViewIfNeeded();
    await expect
      .poll(() => cover.evaluate((img: HTMLImageElement) => img.currentSrc))
      .toMatch(/wherever-cover-(192|384)\.webp$/);
  });
});

test('featured case studies name the next story and keep the return links together', async ({
  page,
}) => {
  for (const [slug, destination] of [
    ['meanwhile', '/cases/request-batching/'],
    ['iodine', '/cases/publisher-migrations/'],
    ['request-batching', '/cases/publisher-platform/'],
  ]) {
    await page.goto('/cases/' + slug + '/');
    const next = page.locator('.creative-case-next a');
    await expect(next).toContainText('Next case study');
    await expect(next).toHaveAttribute('href', destination);
    const links = page.locator('.creative-case-footer a');
    const engineering = slug === 'request-batching';
    await expect(links).toHaveText([
      'Portfolio',
      engineering ? 'Engineering' : 'Projects',
      'Contact Aiden',
      ...(engineering ? ['Résumé'] : []),
    ]);
    for (const width of [1440, 820, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => document.fonts.ready);
      const [back, index, contact, resume] = await links.evaluateAll((nodes) =>
        nodes.map((n) => n.getBoundingClientRect().toJSON()),
      );
      expect(back.y).toBeCloseTo(index.y, 0);
      if (engineering && width <= 415) {
        expect(contact.y).toBeGreaterThanOrEqual(back.bottom);
        expect(contact.y).toBeCloseTo(resume.y, 0);
        expect(contact.right).toBeLessThan(resume.left);
      } else {
        expect(index.y).toBeCloseTo(contact.y, 0);
        expect(index.right).toBeLessThan(contact.left);
        if (engineering) expect(contact.right).toBeLessThan(resume.left);
      }
      if (engineering) {
        expect(resume.height).toBeGreaterThanOrEqual(44);
        expect(resume.right).toBeLessThanOrEqual(width);
      }
      expect(back.right).toBeLessThan(index.left);
      expect(contact.right).toBeLessThanOrEqual(width);
      expect(Math.min(back.height, index.height, contact.height)).toBeGreaterThanOrEqual(44);
    }
  }
});
