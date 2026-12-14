import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import { personalHref, personalIds, playableHref } from '../src/ui/personalRoutes';

for (const width of [390, 1440]) {
  test.describe('Playable projects at ' + width, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    test('a note and keyboard sketch reach a printable postcard, then return to the Work cover', async ({
      page,
    }) => {
      await page.goto('/work/#project-bloomnote');
      const cover = page.locator('.cover-demo');
      await expect(cover).toHaveAttribute('href', '/work/studio/#project-bloomnote');
      await cover.click();
      const note = 'A sunny afternoon for Bean.';
      await page.locator('[data-flower="2"]').click();
      await page.locator('#note').fill(note);
      await page.locator('#next').click();
      await expect(page).toHaveURL(/#project-iguess$/);
      await page.locator('#clear').click();
      await expect(page.locator('#next')).toBeDisabled();
      const pad = page.locator('#pad');
      await pad.press('ArrowRight');
      await pad.press('Shift+ArrowDown');
      await expect(page.locator('#next')).toBeEnabled();
      await page.locator('#undo').click();
      await page.locator('#next').click();
      await page.locator('#bean').click();
      await expect(page.getByRole('status')).toContainText(/Bean|purr/);
      await page.locator('#sill').click();
      await expect(page.locator('#reply')).toContainText(note);
      await page.locator('#light').click();
      await page.locator('#next').click();
      await expect(page.locator('#card')).toHaveAccessibleName(new RegExp(note));
      const save = page.locator('#download');
      await expect(save).toHaveAttribute('href', /^blob:/);
      const download = page.waitForEvent('download');
      await save.click();
      const result = await download;
      expect(result.suggestedFilename()).toBe('beans-room.png');
      const image = PNG.sync.read(await readFile(await result.path()));
      expect([image.width, image.height]).toEqual([1800, 1300]);
      expect(image.data.some((n) => n !== image.data[0] && n !== 255)).toBe(true);
      await page.goBack();
      await page.locator('#sill').click();
      await expect(page.locator('#reply')).toContainText(note);
      await page.getByRole('link', { name: 'Back to projects' }).click();
      await expect(page).toHaveURL(/\/work\/#project-bloomnote$/);
      await expect(cover).toBeFocused();
    });

    test('each Work cover opens a distinct interactive page and shares its clean URL', async ({
      page,
    }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async () => {} },
          configurable: true,
        });
      });
      await page.goto('/work/#project-bloomnote');
      for (const id of personalIds) {
        const select = page.locator('.cover-list button[data-work-row="' + id + '"]');
        await select.click();
        await expect(select).toHaveAttribute('aria-pressed', 'true');
        await page.locator('.cover-play').click();
        await expect(page.locator('.cover-art .scene.open')).toBeVisible();
        const notes = page.locator('.cover-read');
        const href = personalHref(id);
        await expect(notes).toHaveAttribute('href', href);
        await notes.click();
        await expect(page).toHaveURL((u) => u.pathname === href && !u.search);
        const demo = page.locator('#demo');
        const result = demo.getByRole('status');
        const previous = await result.innerText();
        const choice = demo.locator('button[data-answer="1"]');
        await choice.click();
        await expect(choice).toHaveAttribute('aria-pressed', 'true');
        await expect(result).not.toHaveText(previous);
        await expect(page.locator('.pp-play')).toHaveAttribute(
          'href',
          playableHref(id) ?? '/cases/worth/',
        );
        await page.locator('.pp-nav button').click();
        await expect(page.getByRole('textbox', { name: 'Project link' })).toHaveValue(page.url());
        await page.getByRole('textbox', { name: 'Project link' }).press('Escape');
        await expect(page.locator('.pp-nav button')).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );
        await page.locator('.pp-nav a').click();
        await expect(notes).toBeFocused();
        await expect(select).toHaveAttribute('aria-pressed', 'true');
      }
    });
  });
}
