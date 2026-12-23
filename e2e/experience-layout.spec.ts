import { expect, test } from '@playwright/test';

for (const width of [1440, 390, 320]) {
  test(`engineering examples stay visible while navigating case studies at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 320 ? 668 : width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#work/agentic-ai-playwright-framework');
    await expect(page).toHaveURL(/\/cases\/playwright\/$/);
    const reader = page.locator('.creative-case');
    const repair = reader.getByRole('button', { name: 'Repair', exact: true });
    await expect(repair).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => document.fonts.ready);
    const nav = reader.locator('.creative-case-nav');
    await expect(nav.getByRole('button', { name: 'Share' })).toBeInViewport({ ratio: 0.99 });
    const [back, label, share] = await nav
      .locator('a, button, .case-opening-label')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
    expect(back.right).toBeLessThan(label.left);
    expect(label.right).toBeLessThan(share.left);
    expect(share.right).toBeLessThanOrEqual(width);
    await expect(reader.getByText('await expect(saved).toBeVisible()')).toBeInViewport({
      ratio: 0.99,
    });
    await repair.press('ArrowLeft');
    await expect(reader.getByRole('button', { name: 'Generate', exact: true })).toBeFocused();
    await expect(reader.getByText("name: 'Save changes',")).toHaveCount(0);
    await repair.click();
    await expect(reader.getByText('No match', { exact: true })).toBeVisible();
    await reader.getByRole('button', { name: 'Repair test', exact: true }).click();
    await expect(reader.getByText('Test passed', { exact: true })).toBeVisible();
    await expect(reader.getByText("name: 'Save changes',")).toBeInViewport({ ratio: 0.99 });
    await reader.locator('.creative-case-next a[href="/cases/creative-mapping/"]').click();
    await expect(page).toHaveURL(/\/cases\/creative-mapping\/$/);
    await expect(reader.getByRole('img', { name: /newsletter’s top banner/ })).toBeInViewport({
      ratio: 0.99,
    });
    const flow = reader.getByRole('list', { name: 'Placement rule delivery' });
    if (width === 320) await flow.scrollIntoViewIfNeeded();
    await expect(flow).toBeInViewport({
      ratio: 0.99,
    });
    await reader.getByRole('button', { name: 'Inline', exact: true }).click();
    await expect(reader.getByRole('img', { name: /inline beneath/ })).toBeVisible();
    await reader.locator('.creative-case-next a[href="/cases/native-ads/"]').click();
    await expect(page).toHaveURL(/\/cases\/native-ads\/$/);
    const targeting = reader.getByRole('group', { name: 'Reader location' });
    await expect(targeting).toBeInViewport({ ratio: 0.99 });
    const status = reader.locator('.geo-result');
    const edition = reader.getByRole('region', { name: 'Illustrative newsletter' });
    await expect(targeting.getByRole('button', { name: 'New York' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(status).toHaveText('Ad eligible');
    await expect(edition).toContainText('Sponsored by River Line');
    await targeting.getByRole('button', { name: 'New Jersey' }).click();
    await expect(status).toHaveText('Ad excluded');
    await expect(edition).toContainText('Along the Hudson');
    await expect(edition).not.toContainText('Sponsored by River Line');
    await targeting.getByRole('button', { name: 'New York' }).click();
    await expect(edition).toContainText('Sponsored by River Line');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const width of [2560, 1440, 1024, 768, 390, 375, 320]) {
  test(`experience history and outcomes do not overlap at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : width === 375 ? 667 : 900 });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (/webgl/.test(type)) return null;
        return Reflect.apply(get, this, [type, ...args]);
      } as typeof get;
    });
    await page.goto('/#sec-experience');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#sec-experience');
    const replayHeading = section.getByRole('heading', {
      name: 'One request for the whole ad slot.',
      exact: true,
    });
    await expect(replayHeading).toBeVisible({ timeout: 3000 });
    const summaryClear = await section.locator('#batching-study').evaluate((study) => {
      const copy = study.querySelector('.batch-summary')!.getBoundingClientRect();
      const graphic = study.querySelector('.batch-graphic')!.getBoundingClientRect();
      return copy.right <= graphic.left || copy.bottom <= graphic.top;
    });
    expect(summaryClear, 'The request animation must leave the summary readable').toBe(true);
    await expect(page.locator('.request-handoff')).toHaveCount(0);
    const lead = section.getByRole('link', { name: 'How I batched the requests', exact: true });
    await expect(lead).toBeVisible();
    await lead.click();
    await expect(page).toHaveURL(/request-batching/);
    if (width === 375) {
      const next = page.locator('.creative-case-next a[href="/cases/publisher-platform/"]');
      await next.click();
      await expect(page).toHaveURL(/\/cases\/publisher-platform\/$/);
      const rewrite = page.locator('.creative-case');
      const architecture = rewrite.getByRole('region', {
        name: 'Sponsorship inventory before and after the migration',
      });
      await expect(architecture.getByText('Before migration', { exact: true })).toBeInViewport();
      await expect(architecture.getByText('PostgreSQL', { exact: true })).toBeInViewport();
      const scale = architecture.getByRole('status');
      await expect(scale).toContainText('45,000+ active publisher newsletters');
      await scale.scrollIntoViewIfNeeded();
      await expect(scale).toBeInViewport();
      await rewrite
        .locator('.creative-case-nav')
        .getByRole('link', { name: 'Ad Slot Details', exact: true })
        .click();
      await expect(page).toHaveURL(/\/cases\/request-batching\/$/);
      await expect(next).toBeFocused();
    }
    await page.goBack();
    await expect(lead).toBeFocused();
    if (width < 600) await page.getByRole('button', { name: 'Navigation menu' }).click();
    await page.getByRole('link', { name: 'Experience', exact: true }).click();
    await expect(page).toHaveURL(/#sec-experience$/);
    const experience = section;
    await expect(
      experience.getByRole('heading', { name: 'Experience', exact: true }),
    ).toBeInViewport();
    await expect(
      experience.getByRole('heading', { name: 'Experience', exact: true }),
    ).toBeFocused();
    await expect(
      experience.locator('.experience-history').getByText('LiveIntent', { exact: true }),
    ).toHaveCount(1);
    await expect(experience.locator('.experience-history')).toContainText(
      'Associate Software Engineer',
    );
    const rows = experience.locator('a.experience-outcome');
    await expect(rows).toHaveCount(10);
    await expect(
      rows.filter({ hasText: 'Sponsorships' }).getByText('Up to 35 newsletters', { exact: true }),
    ).toBeVisible();
    await expect(experience.locator('.experience-more')).toHaveCount(0);
    const layout = await experience.evaluate((element) => {
      const rows = [...element.querySelectorAll('.experience-outcome')].filter(
        (row) => row.getClientRects().length,
      );
      return rows.map((row, index) => {
        const box = row.getBoundingClientRect();
        return {
          stacked: index === 0 || box.top >= rows[index - 1].getBoundingClientRect().bottom - 1,
          detailVisible:
            row.querySelector('.experience-story > span')!.getBoundingClientRect().height > 0,
          withinViewport: box.left >= 0 && box.right <= innerWidth + 1,
          withoutOverflow: row.scrollWidth <= row.clientWidth + 1,
        };
      });
    });
    expect(layout).toHaveLength(10);
    expect(
      layout.every(
        (row) => row.withinViewport && row.withoutOverflow && row.stacked && row.detailVisible,
      ),
    ).toBe(true);
    if (width === 390) {
      const scheduleRow = rows.filter({ hasText: 'Sponsorships' });
      await scheduleRow.click();
      await expect(page).toHaveURL(/\/cases\/sponsorships\/$/);
      const schedule = page.locator('.sch-stage');
      await expect(schedule).toBeInViewport({ ratio: 0.99 });
      const blackout = schedule.getByRole('switch', { name: /Tuesday/ });
      const tuesday = schedule.getByRole('button', { name: /, Tuesday,/ });
      await expect(tuesday).toHaveCount(2);
      await expect(schedule).toHaveAttribute('data-live', 'true');
      await blackout.click();
      await expect(blackout).toHaveAttribute('aria-checked', 'true');
      await expect(schedule).toHaveAttribute('data-live', 'false');
      await expect(schedule.getByRole('button', { name: /, Tuesday, blackout/ })).toHaveCount(2);
      await expect(schedule.locator('.sch-book')).toBeDisabled();
      await blackout.click();
      await expect(schedule).toHaveAttribute('data-live', 'true');
      await schedule.locator('.sch-book').click();
      await expect(schedule).toHaveAttribute('data-live', 'false');
      await tuesday.nth(1).click();
      await expect(schedule).toHaveAttribute('data-live', 'true');
      await page.locator('.creative-case-nav a').click();
      await expect(scheduleRow).toBeFocused();
      await expect(scheduleRow).toBeInViewport();
    }
  });
}
