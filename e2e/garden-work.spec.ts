import { expect, test } from '@playwright/test';
import { engineeringCases } from './engineering-cases';

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [375, 667],
]) {
  test.describe(`work and garden at ${width}px`, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 700, isMobile: width < 700 });
    test.beforeEach(async ({ page }) => {
      await page.route('**/*.glb', (route) => route.abort());
    });
    test('a personal flower keeps its note in the garden and on the sill', async ({ page }) => {
      const index = width === 1440 ? 0 : width === 390 ? 1 : 2;
      const name = ['Anemone', 'Gerbera', 'Ranunculus'][index];
      const note = 'You saved me the window seat on the train.';
      await page.goto('/#project-bloomnote');
      const garden = page.locator('#project-bloomnote');
      await garden.getByRole('button', { name, exact: true }).click();
      await garden.getByRole('button', { name: 'Write a note' }).click();
      await garden.getByRole('textbox').fill(note);
      await garden.getByRole('button', { name: 'Grow a flower' }).click();
      const inspect = garden.getByRole('button', { name: 'View full garden' });
      await inspect.click();
      const full = page.getByRole('dialog', { name: 'Full garden' });
      await expect(full.locator('blockquote')).toHaveText('“' + note + '”');
      await expect(full.locator('[aria-pressed="true"] .studio-flower-head')).toHaveCSS(
        'animation-name',
        'none',
      );
      await expect(full.getByRole('button', { name, exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await full.getByRole('button', { name: 'Close garden' }).click();
      await expect(inspect).toBeFocused();
      await inspect.click();
      await full.getByRole('button', { name: 'Edit your note' }).click();
      const updated = note + ' Again.';
      await full.getByRole('textbox').fill(updated);
      await full.getByRole('button', { name: 'Grow a flower' }).click();
      await expect(full.locator('blockquote')).toHaveText('“' + updated + '”');
      await full.getByRole('button', { name: 'Bean’s windowsill' }).click();
      const room = page.locator('#project-mrrp');
      const flower = room.getByRole('button', { name: `Read your ${name} note on the windowsill` });
      await expect(flower).toBeInViewport({ ratio: 0.95 });
      await expect(room.getByRole('status')).toContainText(
        `Tap your ${name.toLowerCase()} on the sill`,
      );
      await flower.click();
      await expect(room.getByRole('status')).toHaveText(updated);
      await room.getByRole('button', { name: 'Pet Bean', exact: true }).click();
      await expect(room.getByRole('status')).toContainText('Mrrp');
    });
    test('Iodine shows both commands and their recorded approval decisions', async ({ page }) => {
      await page.goto('/cases/iodine/');
      const scope = page.getByRole('region', { name: 'What an approval covers' });
      for (const [command, decision] of [
        ['ls src/components', 'Approval reused'],
        ['ls docs', 'Fresh approval needed'],
      ]) {
        const row = scope.locator('dl > div').filter({ hasText: command });
        await expect(row.getByRole('term')).toBeVisible();
        await expect(row.getByRole('definition')).toBeVisible();
        await expect(row.getByRole('definition')).toHaveText(decision);
      }
    });
    test('returning from dinner notes restores the saved Favorite and original demo link', async ({
      page,
    }) => {
      await page.goto('/work/#projects-heading');
      await page.getByRole('button', { name: 'Preview wherever', exact: true }).click();
      const origin = page.getByRole('link', { name: 'Choose dinner — wherever', exact: true });
      await expect(origin).toHaveAttribute('href', '/work/dinner/#project-wherever');
      await origin.click();
      const dinner = page.locator('.meal-story');
      const instruction = dinner.getByText('Pick this place', { exact: true });
      const paper = await instruction.boundingBox();
      expect(paper).not.toBeNull();
      await page.mouse.click(paper!.x + paper!.width / 2, paper!.y + paper!.height / 2);
      await expect(dinner).toHaveAttribute('data-moment', 'bill');
      await dinner.getByRole('button', { name: 'Split $48' }).click();
      const favorite = dinner.getByRole('button', { name: 'Favorite', exact: true });
      await favorite.click();
      const notes = dinner.getByRole('link', { name: 'Project notes for worth' });
      await expect(notes).toHaveAttribute('href', '/cases/worth/');
      await notes.click();
      await expect(page).toHaveURL((url) => url.pathname === '/cases/worth/' && !url.search);
      await page.goBack();
      await expect(page).toHaveURL(
        (url) => url.pathname === '/work/dinner/' && url.hash === '#project-worth',
      );
      await expect(favorite).toHaveAttribute('aria-pressed', 'true');
      await expect(notes).toBeFocused();
      await page.getByRole('link', { name: '← Work index' }).click();
      await expect(page).toHaveURL(/\/work\/#project-wherever$/);
      await expect(origin).toBeFocused();
    });
    test('Work index and browser history restore the selected engineering row', async ({
      page,
    }) => {
      await page.goto('/work/');
      const resume = page.getByRole('link', { name: /Résumé/ });
      await expect(resume).toHaveCount(1);
      await expect(resume).toBeInViewport({ ratio: 1 });
      await expect(resume).toHaveAttribute('href', '/Aiden_Jang_Resume.pdf');
      await expect(resume).toHaveAttribute('target', '_blank');
      if (width < 600) await page.getByRole('button', { name: 'Navigation menu' }).click();
      await page.getByRole('link', { name: 'Experience', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
      if (width < 600) await page.getByRole('button', { name: 'Navigation menu' }).click();
      await page
        .getByRole('navigation', { name: 'Portfolio' })
        .getByRole('link', { name: 'Projects' })
        .click();
      await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport();
      if (width < 600) await page.getByRole('button', { name: 'Navigation menu' }).click();
      await page.getByRole('link', { name: 'Experience', exact: true }).click();
      const experience = page.getByRole('region', { name: 'Experience', exact: true });
      const rows = experience.locator('a.experience-outcome');
      await expect(rows).toHaveCount(10);
      const first = rows.filter({ hasText: 'Publisher platform' });
      await expect(first).toContainText('45,000+ active newsletters');
      const story = (await first.locator('.experience-story').boundingBox())!;
      const preview = experience.locator('.engineering-preview');
      await expect(preview).toBeVisible();
      const panel = (await preview.boundingBox())!;
      const timeline = (await experience.locator('.experience-history').boundingBox())!;
      expect(timeline.y + timeline.height).toBeLessThan(panel.y);
      const row = experience.locator('a.experience-outcome[href="/cases/native-ads/"]');
      if (width > 1100) {
        expect(panel.x + panel.width).toBeLessThan(story.x);
        await first.focus();
        await expect(preview).toHaveAttribute('href', '/cases/publisher-platform/');
        await row.hover();
        await expect(preview).toHaveAttribute('href', '/cases/native-ads/');
      } else {
        expect(panel.y + panel.height).toBeLessThan(story.y);
        await experience.getByRole('button', { name: 'Previous preview' }).tap();
        await expect(preview).toHaveAttribute(
          'href',
          (await rows.last().getAttribute('href')) as string,
        );
        await experience.getByRole('button', { name: 'Next preview' }).tap();
        await expect(preview).toHaveAttribute('href', '/work/request-batching/');
      }
      await row.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      const position = (await row.boundingBox())!.y;
      await row.click();
      await expect(page).toHaveURL(/\/cases\/native-ads\/$/);
      await expect(page.locator('.creative-case-nav a')).toHaveText('Work index');
      for (const slug of [
        'request-batching',
        'publisher-platform',
        'sponsorships',
        'sales-pricing',
        'liveslides',
        'cerberus',
        'publisher-migrations',
      ]) {
        const next = page.locator('.creative-case-next a');
        const path = '/cases/' + slug + '/';
        await expect(next).toHaveAttribute('href', path);
        await next.click();
        await expect(page).toHaveURL((url) => url.pathname === path && !url.search);
      }
      const migration = page.locator('.migration-note');
      const commit = migration.getByRole('button', { name: /^Run (migration|again)$/ });
      const rollback = migration.getByRole('button', { name: 'Simulate a failure at Inventory' });
      const outcome = migration.getByRole('status').filter({ hasText: /account/ });
      await commit.press('ArrowRight');
      await expect(rollback).toBeFocused();
      await expect(outcome).toContainText('All three remain with the source account');
      await rollback.press('End');
      await expect(commit).toBeFocused();
      await expect(outcome).toContainText('All three moved to the destination account together');
      await expect(migration.getByRole('button', { name: 'Run again' })).toBeFocused();
      await page.locator('.creative-case-footer').getByRole('link', { name: 'Work index' }).click();
      await expect(page).toHaveURL(/\/work\/#experience$/);
      await expect(row).toBeFocused();
      await expect
        .poll(async () => Math.abs((await row.boundingBox())!.y - position))
        .toBeLessThan(3);
      await page.goForward();
      await expect(page.locator('.geo-demo')).toBeVisible();
      await page.goBack();
      await expect(row).toBeFocused();
      await expect(row).toHaveAttribute('data-selected', 'true');
      const selection = page.getByRole('button', { name: 'Preview Shared sign-in' });
      await selection.click();
      const signIn = page.getByRole('link', { name: 'Project notes for Shared sign-in' });
      await signIn.click();
      await expect(page).toHaveURL(/\/cases\/shared-sign-in\/$/);
      await page.locator('.pp-nav a').click();
      await expect(selection).toHaveAttribute('aria-pressed', 'true');
      await expect(signIn).toBeFocused();
    });
  });
}

test('a failed Work entry still offers experience, résumé and email', async ({ page }) => {
  await page.route(
    (url) => url.pathname.endsWith('.js'),
    (route) => route.abort(),
  );
  await Promise.all([
    page.waitForEvent('requestfailed', (request) => request.resourceType() === 'script'),
    page.goto('/work/'),
  ]);
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible();
  for (const slug of ['meanwhile', 'iodine', 'request-batching']) {
    await expect(page.locator('a[href="/work/' + slug + '/"]')).toBeVisible();
    const walkthrough = page.locator('a[href="/cases/' + slug + '/"]');
    await expect(walkthrough).toBeVisible();
    await expect(walkthrough).toHaveText('Full walkthrough');
  }
  for (const [, slug] of engineeringCases) {
    await expect(page.locator('a[href="/cases/' + slug + '/"]')).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Résumé' })).toHaveAttribute(
    'href',
    '/Aiden_Jang_Resume.pdf',
  );
  await expect(page.getByRole('link', { name: 'me@aidenjang.com' })).toHaveAttribute(
    'href',
    'mailto:me@aidenjang.com',
  );
});
