import { expect, test } from '@playwright/test';

for (const width of [1440, 390, 320]) {
  test(`engineering examples stay visible while navigating case studies at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 320 ? 668 : width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#work/agentic-ai-playwright-framework');
    const reader = page.getByRole('dialog');
    const repair = reader.getByRole('button', { name: 'Repair', exact: true });
    await expect(repair).toHaveAttribute('aria-pressed', 'true');
    if (width === 320) {
      await page.evaluate(() => document.fonts.ready);
      await expect(
        reader.getByRole('button', { name: 'Copy case link', exact: true }),
      ).toBeVisible();
      const migrations = reader.getByRole('link', { name: 'Previous case study: Migrations' });
      const lines = await migrations.locator('span').evaluate((label) => {
        const range = document.createRange();
        range.selectNodeContents(label);
        return range.getClientRects().length;
      });
      expect(lines).toBe(1);
    }
    await expect(reader.getByText('await expect(saved).toBeVisible()')).toBeInViewport({
      ratio: 1,
    });
    await repair.press('ArrowLeft');
    await expect(reader.getByRole('button', { name: 'Generate', exact: true })).toBeFocused();
    await expect(reader.getByText("name: 'Save changes',")).toHaveCount(0);
    await repair.click();
    await expect(reader.getByText('No match', { exact: true })).toBeVisible();
    await reader.getByRole('button', { name: 'Repair test', exact: true }).click();
    await expect(reader.getByText('Test passed', { exact: true })).toBeVisible();
    await expect(reader.getByText("name: 'Save changes',")).toBeInViewport({ ratio: 1 });
    await reader.getByRole('link', { name: 'Next case study: Creative mapping' }).click();
    await expect(reader.getByRole('img', { name: /newsletter’s top banner/ })).toBeInViewport({
      ratio: 1,
    });
    await expect(reader.getByRole('list', { name: 'Placement rule delivery' })).toBeInViewport({
      ratio: 1,
    });
    await reader.getByRole('button', { name: 'Inline', exact: true }).click();
    await expect(reader.getByRole('img', { name: /inline beneath/ })).toBeVisible();
    await reader.getByRole('link', { name: 'Next case study: Ad Manager' }).click();
    const targeting = reader.getByRole('table', { name: 'Ad eligibility by reader location' });
    await expect(targeting).toBeInViewport({ ratio: 1 });
    await expect(targeting.getByRole('row', { name: 'New York Eligible' })).toBeVisible();
    await expect(targeting.getByRole('row', { name: 'New Jersey Excluded' })).toBeVisible();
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
      name: 'Ad Slot Details',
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
      await page
        .getByRole('link', { name: 'How two engineers replaced a live publisher backend' })
        .click();
      const rewrite = page.getByRole('dialog', { name: 'Replacing a live publisher backend' });
      const architecture = rewrite.getByRole('region', {
        name: 'Publisher onboarding before and after the rewrite',
      });
      await expect(architecture.getByText('PHP monolith', { exact: true })).toBeInViewport();
      await expect(architecture.getByText('PostgreSQL', { exact: true })).toBeInViewport();
      await expect(rewrite.getByText(/30,000\+ active publisher newsletters/)).toBeInViewport();
      await rewrite.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(
        page.getByRole('heading', {
          name: 'Ad Slot Details went from about a minute to two seconds.',
        }),
      ).toBeVisible();
    }
    await page.goBack();
    await expect(lead).toBeFocused();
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
    await expect(experience.getByText('weekly impressions', { exact: true })).toBeVisible();
    const more = experience.locator('.experience-more');
    await more.getByText('Three more stories').click();
    await expect(more.getByRole('button')).toHaveCount(3);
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
    expect(layout).toHaveLength(6);
    expect(
      layout.every(
        (row) => row.withinViewport && row.withoutOverflow && row.stacked && row.detailVisible,
      ),
    ).toBe(true);
    if (width === 390) {
      await section.getByRole('button', { name: /Scheduling sponsored ads/ }).click();
      const relationship = page.getByRole('img', {
        name: 'Line item A reaches newsletters one and two. Line item B also reaches newsletter two.',
      });
      await expect(relationship).toBeInViewport({ ratio: 1 });
      await expect(relationship.getByText('Newsletter two', { exact: true })).toHaveCount(1);
    }
  });
}
