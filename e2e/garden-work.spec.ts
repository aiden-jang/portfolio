import { expect, test } from '@playwright/test';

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
    test('closing dinner notes restores the saved Favorite and original demo link', async ({
      page,
    }) => {
      await page.goto('/work/#projects-heading');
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
      const notes = dinner.getByRole('button', { name: 'Project notes for worth' });
      await notes.click();
      await page.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(favorite).toHaveAttribute('aria-pressed', 'true');
      await expect(notes).toBeFocused();
      await page.getByRole('link', { name: '← Work index' }).click();
      await expect(origin).toBeFocused();
    });
    test('Close and Back restore the selected index row and disclosure', async ({ page }) => {
      await page.goto('/work/');
      await page.getByRole('link', { name: 'Experience', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
      await page
        .getByRole('navigation', { name: 'Portfolio' })
        .getByRole('link', { name: 'Projects' })
        .click();
      await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport();
      await page.getByRole('link', { name: 'Experience', exact: true }).click();
      const experience = page.getByRole('region', { name: 'Experience', exact: true });
      const resume = experience.getByRole('link', { name: /Résumé/ });
      await expect(resume).toBeInViewport();
      await expect(resume).toHaveAttribute('href', '/Aiden_Jang_Resume.pdf');
      await expect(resume).toHaveAttribute('target', '_blank');
      await expect(page.getByText('30,000+', { exact: true })).toHaveCount(1);
      const first = page.getByRole('button', { name: /Replaced a live PHP backend/ });
      const story = (await first.locator('.experience-story').boundingBox())!;
      const metric = (await first.locator('.experience-figure').boundingBox())!;
      const timeline = (await experience.locator('.experience-history').boundingBox())!;
      expect(metric.x + metric.width).toBeLessThan(story.x);
      expect(metric.y + metric.height).toBeGreaterThan(story.y);
      if (width < 700) expect(timeline.y + timeline.height).toBeLessThan(metric.y);
      else expect(timeline.x + timeline.width).toBeLessThan(metric.x);
      await page.locator('.experience-more summary').click();
      const row = page.getByRole('button', { name: /Google Ad Manager native ads/ });
      await row.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      const position = (await row.boundingBox())!.y;
      await row.click();
      const reader = page.getByRole('navigation', { name: 'Browse case studies' });
      for (const [label, id] of [
        ['120 → 1', 'ad-slot-details-120-1-api-call'],
        ['PHP rewrite', 'monolith-django-rest-react-rewrite'],
        ['Publisher tools', 'sponsorships-audience-extension-blackout-periods'],
        ['Migrations', 'publisher-account-migrations'],
      ]) {
        const next = reader.getByRole('link', { name: 'Next case study: ' + label, exact: true });
        await expect(next).toHaveAttribute('href', '/#work/' + id);
        await next.click();
        await expect(page).toHaveURL((url) => url.hash === '#work/' + id);
      }
      const migration = page.getByRole('dialog', { name: 'Publisher account migrations' });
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
      await migration.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(page).toHaveURL(/\/work\/#experience$/);
      await expect(row).toBeFocused();
      await expect
        .poll(async () => Math.abs((await row.boundingBox())!.y - position))
        .toBeLessThan(3);
      await page.goForward();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.goBack();
      await expect(row).toBeFocused();
      await expect(page.locator('.experience-more')).toHaveJSProperty('open', true);
      const signIn = page.getByRole('link', {
        name: 'Shared sign-in — Project notes',
        exact: true,
      });
      await signIn.click();
      await page.getByRole('button', { name: 'Close', exact: true }).press('Escape');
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
  await expect(page.locator('a[href^="/#work/"]')).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Résumé' })).toHaveAttribute(
    'href',
    '/Aiden_Jang_Resume.pdf',
  );
  await expect(page.getByRole('link', { name: 'me@aidenjang.com' })).toHaveAttribute(
    'href',
    'mailto:me@aidenjang.com',
  );
});
