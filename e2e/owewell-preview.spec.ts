import { expect, test } from '@playwright/test';

// Chromium can round a rotated SVG's intersection ratio below 1 even when all
// four edges are visible. Compare the clipped and original device pixels.
function markerFullyVisible(node: Element) {
  return new Promise<boolean>((resolve) => {
    const observer = new IntersectionObserver(([entry]) => {
      observer.disconnect();
      const { boundingClientRect: bounds, intersectionRect: visible } = entry;
      const pixel = (value: number) => Math.round(value * devicePixelRatio);
      const edges = ['left', 'top', 'right', 'bottom'] as const;
      resolve(
        entry.isIntersecting && edges.every((edge) => pixel(bounds[edge]) === pixel(visible[edge])),
      );
    });
    observer.observe(node);
  });
}

test('a direct dinner link marks the current step and keeps short screens usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/dinner/#project-owewell');
  const receipt = page.getByRole('group', { name: 'Dinner progress' });
  const current = receipt.locator('[aria-current="step"]');
  await expect(current).toHaveText('Split');
  const split = page.getByRole('button', { name: 'Split $48' });
  await expect(split).toBeInViewport({ ratio: 1 });
  await split.press('Enter');
  await expect(current).toHaveText('Save');
  await expect(receipt).toBeInViewport({ ratio: 1 });
  const favorite = page.getByRole('button', { name: 'Favorite', exact: true });
  await expect(favorite).toBeFocused();
  await expect(favorite).toBeInViewport({ ratio: 1 });
});

test('reduced motion advances each dinner action on the next frame', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/dinner/');
  await page.evaluate(() => document.fonts.ready);
  for (const [action, anchor, step, next] of [
    [/Pick this place: Neighborhood/, 'project-owewell', 'Split', 'Split $48'],
    [/Split \$48/, 'project-worth', 'Save', 'Favorite'],
  ] as const) {
    const gap = await page.getByRole('button', { name: action }).evaluate(async (button, id) => {
      (button as HTMLButtonElement).click();
      await new Promise(requestAnimationFrame);
      const target = document.getElementById(id)!.getBoundingClientRect();
      const stage = document.querySelector('.meal-stage')!.getBoundingClientRect();
      return Math.abs(target.top - stage.top);
    }, anchor);
    expect(gap).toBeLessThanOrEqual(1.5);
    await expect(page.locator('.meal-progress [aria-current="step"]')).toHaveText(step);
    await expect(page.getByRole('button', { name: next, exact: true })).toBeFocused();
  }
  await expect(page.getByText('$24 each', { exact: true })).toBeVisible();
});

test('tacos and a custom share survive the dinner steps and reset together', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/dinner/');
  await page.getByRole('button', { name: 'Try tacos' }).click();
  await expect(page.getByRole('img', { name: /Soft tacos/ })).toBeInViewport();
  await page.getByRole('button', { name: 'Pick this place: Neighborhood Taco House' }).click();
  const share = page.getByRole('slider', { name: 'Your share in dollars' });
  await expect(share).toHaveValue('18');
  await share.press('Home');
  await expect(share).toHaveAttribute('aria-valuetext', 'You pay $0. Alex owes you $36.');
  await share.press('End');
  await expect(share).toHaveAttribute('aria-valuetext', 'You pay $36. Alex owes you $0.');
  await share.fill('13');
  await expect(page.getByText('$23.00', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Split $36' }).press('Enter');
  const favorite = page.getByRole('button', { name: 'Favorite', exact: true });
  await expect(favorite).toBeFocused();
  await expect(page.locator('.price b')).toHaveText('$13');
  await favorite.click();
  await page.addInitScript(() => {
    if (location.pathname !== '/cases/worth/') return;
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelector<HTMLAnchorElement>('.pp-play')?.click();
    });
  });
  await Promise.all([
    page.waitForURL('**/cases/worth/', { waitUntil: 'commit' }),
    page.getByRole('link', { name: 'Project notes for worth' }).click(),
  ]);
  await expect(page).toHaveURL(/\/work\/dinner\/#project-worth$/);
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('img', { name: /Soft tacos/ })).toBeVisible();
  await page.getByRole('button', { name: 'Split', exact: true }).click();
  await expect(share).toHaveValue('13');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByRole('img', { name: /Pepperoni pizza/ })).toBeInViewport();
  await page.locator('#project-worth').evaluate((el) => el.scrollIntoView());
  await expect(page.getByText('$24 each', { exact: true })).toBeVisible();
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
});

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
]) {
  test(`the dinner story keeps the pizza through the split and Favorite at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.route('**/*.glb', (route) => route.abort());
    const dinner = page.locator('#project-wherever');
    const progress = dinner.getByRole('group', { name: 'Dinner progress' });
    const current = progress.locator('[aria-current="step"]');
    await page.goto('/#project-mrrp');
    await expect(page).toHaveURL(
      (url) => url.pathname === '/classic/' && url.hash === '#project-mrrp',
    );
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.studio-route')).toHaveAttribute('data-mode', 'room');
    const bean = page.getByRole('button', { name: 'Pet Bean' });
    await expect(bean).toBeInViewport();
    await bean.click();
    await expect(page.getByText('Bean leans into your hand. Mrrp!')).toBeVisible();
    const seek = (progress: number) =>
      dinner.evaluate((article, progress) => {
        const entrance = article.querySelector<HTMLElement>('.supper-entrance')!;
        const stage = article.querySelector<HTMLElement>('.meal-stage')!;
        const inset = parseFloat(getComputedStyle(stage).top) || 0;
        scrollBy({
          top: article.getBoundingClientRect().top - inset + entrance.offsetHeight * progress,
          behavior: 'instant',
        });
      }, progress);
    await seek(0.5);
    await expect(dinner).toHaveAttribute('data-cut', 'waiting');
    await expect(dinner.locator('.meal-stage')).toHaveJSProperty('inert', true);
    await expect(dinner.getByRole('img', { name: /Pepperoni pizza/ })).toBeHidden();
    await expect(bean).toBeInViewport();
    await seek(1.08);
    await expect(dinner).toHaveAttribute('data-cut', 'open');
    await expect(dinner.locator('.meal-stage')).toHaveJSProperty('inert', false);
    await expect(dinner.getByRole('img', { name: /Pepperoni pizza/ })).toBeInViewport();
    const instruction = dinner.getByText('Pick this place', { exact: true });
    await expect(instruction).toBeInViewport();
    const paper = (await instruction.boundingBox())!;
    await page.mouse.click(paper.x + paper.width / 2, paper.y + paper.height / 2);
    await expect(dinner).toHaveAttribute('data-moment', 'bill');
    await seek(0.5);
    await expect(dinner).toHaveAttribute('data-cut', 'waiting');
    await expect(bean).toBeInViewport();

    await page.goto('/#project-wherever');
    await expect(dinner.getByRole('img', { name: /Pepperoni pizza/ })).toBeInViewport();
    const total = dinner.getByText('$48.00', { exact: true });
    const initialTotal = await total.elementHandle();
    await expect(dinner).toHaveAttribute('data-moment', 'vote');
    await expect(progress.locator('span')).toHaveText(['Pick', 'Split', 'Save']);
    await expect(current).toHaveText('Pick');
    const travel = await dinner.evaluate((scene) => {
      const blockHeight = (selector: string) =>
        scene.querySelector(selector)!.getBoundingClientRect().height;
      return (
        scene.getBoundingClientRect().height -
        blockHeight('.meal-stage') -
        blockHeight('.supper-entrance') -
        blockHeight('.worth-lamp-tail')
      );
    });
    expect(Math.abs(travel - height * (width <= 740 ? 1.1 : 1.38))).toBeLessThan(2);
    expect(
      await dinner.evaluate((scene) => {
        const room = document.querySelector('#project-mrrp');
        const f40 = document.querySelector('#f40-study');
        return (
          !!room &&
          !!f40 &&
          Boolean(room.compareDocumentPosition(scene) & Node.DOCUMENT_POSITION_FOLLOWING) &&
          Boolean(scene.compareDocumentPosition(f40) & Node.DOCUMENT_POSITION_FOLLOWING)
        );
      }),
    ).toBe(true);
    await dinner.getByRole('button', { name: /Pick this place: Neighborhood/ }).press('Enter');
    await expect(dinner).toHaveAttribute('data-moment', 'bill');
    await expect(dinner.getByRole('button', { name: 'Split $48', exact: true })).toBeFocused();
    await expect(current).toHaveText('Split');
    const photo = await dinner.getByRole('img', { name: /Pepperoni pizza/ }).elementHandle();
    await expect(dinner.getByRole('link', { name: 'Open app: owewell' })).toHaveAttribute(
      'href',
      'https://owewell.aidenjang.com',
    );
    await dinner.getByRole('button', { name: 'Split $48', exact: true }).click();
    await expect(dinner.getByText('$24.00', { exact: true })).toHaveCount(2);
    await expect(dinner).toHaveAttribute('data-moment', 'entry');
    await expect(current).toHaveText('Save');
    const circle = current.locator('svg');
    await expect(circle).toBeVisible();
    await expect
      .poll(() => circle.evaluate(markerFullyVisible), {
        message: 'The Save marker should be visible on all four edges',
      })
      .toBe(true);
    const receipt = dinner.getByText('$24 each', { exact: true });
    await expect(receipt).toBeVisible();
    await expect(receipt).toBeInViewport();
    expect(await total.evaluate((node, original) => node === original, initialTotal)).toBe(true);
    await expect(dinner.locator('.meal-character')).toBeInViewport();
    await dinner.getByRole('button', { name: 'Favorite', exact: true }).click();
    await expect(dinner.getByRole('button', { name: 'Favorite', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      await photo?.evaluate((node) => node === document.querySelector('.meal-photo img')),
    ).toBe(true);
    await dinner.evaluate((scene) => scene.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(dinner).toHaveAttribute('data-moment', 'vote');
    await expect(current).toHaveText('Pick');
    await page.evaluate(() => document.getElementById('project-worth')?.scrollIntoView());
    await expect(dinner).toHaveAttribute('data-phase', 'worth');
    await expect(dinner.getByRole('button', { name: 'Favorite', exact: true })).toBeInViewport();
    await expect(page).toHaveURL(
      (url) => url.pathname === '/classic/' && url.hash === '#project-wherever',
    );
  });
}
