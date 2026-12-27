import { expect, test } from '@playwright/test';

for (const width of [320, 390, 1024, 1440]) {
  test('Work profile format and navigation at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/work/');
    await expect(page.locator('.index-catalog')).toBeVisible();
    await expect(page.locator('a[href$="#agent"]')).toHaveCount(0);
    await page.goto('/work/#agent');
    const format = page.getByRole('group', { name: 'Portfolio format' });
    const human = format.getByRole('link', { name: 'Human' });
    const agent = format.getByRole('link', { name: 'Agent' });
    await expect(agent).toBeInViewport({ ratio: 1 });
    await expect(agent).toHaveAttribute('aria-current', 'page');
    const profile = page.locator('main pre');
    await expect(profile).toContainText('Iodine (open-source contribution)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
    );
    await page.getByRole('button', { name: 'Copy Markdown' }).click();
    await expect(page.getByRole('status')).toHaveText('Text selected. Use Copy.');
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
      await profile.textContent(),
    );
    await human.click();
    await expect(page.locator('.identity h1')).toHaveText('Aiden Jang');
    await page.goBack();
    await expect(profile).toBeVisible();
    await page.evaluate(() => {
      location.hash = 'projects-heading';
    });
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport();
  });
}

test('the light project pages stay legible over the selected garage theme', async ({ page }) => {
  for (const slug of ['bloomnote', 'iguess', 'owewell', 'worth']) {
    await page.goto('/cases/' + slug + '/');
    const project = page.locator('.personal-project');
    await expect(project).toHaveCSS('background-image', 'none');
    const contrast = await project.evaluate((root) => {
      function luminance(css: string) {
        const channels = css
          .match(/[0-9.]+/g)!
          .slice(0, 3)
          .map((value) => Number(value) / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
      }
      const paper = luminance(getComputedStyle(root).backgroundColor);
      return Array.from(
        root.querySelectorAll('h1, h1 em, .pp-heading p, .pp-hint, .pp-result'),
        (node) => (paper + 0.05) / (luminance(getComputedStyle(node).color) + 0.05),
      );
    });
    expect(contrast).toHaveLength(5);
    expect(Math.min(...contrast)).toBeGreaterThanOrEqual(4.5);
  }
});

for (const width of [320, 390, 768, 1440]) {
  test('homepage format and section navigation at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    await page.goto('/#sec-experience');
    const nav = page.getByRole('navigation', { name: 'Portfolio navigation' });
    const format = nav.getByRole('group', { name: 'Portfolio format' });
    const agent = format.getByRole('link', { name: 'Agent' });
    const human = format.getByRole('link', { name: 'Human' });
    await expect(nav.getByRole('link', { name: 'Agent' })).toHaveCount(0);
    const title = page.locator('#sec-experience').getByText('Full-stack engineer');
    await expect(title).toBeInViewport();
    await expect(page.locator('#sec-intro a, #sec-intro p')).toHaveCount(0);
    await expect(page.locator('a[href="/Aiden_Jang_Resume.pdf"]')).toHaveCount(1);
    await page.evaluate(() => {
      location.hash = 'agent';
    });
    await expect(page).toHaveURL(/#agent$/);
    await expect(agent).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Copy Markdown' })).toBeInViewport();
    await expect(human).toHaveAttribute('href', '#human');
    await page.goBack();
    await expect(title).toBeInViewport();
    await expect(page).toHaveURL(/#sec-experience$/);
    await page.goForward();
    await expect(page.locator('.agent-profile')).toBeVisible();
    if (width < 600) await nav.getByRole('button', { name: 'Navigation menu' }).click();
    await nav.getByRole('link', { name: 'Projects', exact: true }).click();
    await expect(page).toHaveURL(/#sec-work$/);
    await expect(page.locator('.agent-profile')).toHaveCount(0);
    await expect(page.locator('#project-meanwhile h3')).toBeFocused();
    await expect(page.locator('#project-meanwhile h3')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'View all projects' })).toBeInViewport();
  });
}
