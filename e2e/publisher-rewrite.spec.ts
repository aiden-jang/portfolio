import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`trace a publisher signup without leaving the case at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#work/monolith-django-rest-react-rewrite');
    await expect(page).toHaveURL(/\/cases\/publisher-platform\/$/);
    const reader = page.locator('.creative-case');
    const opening = reader.getByRole('region', {
      name: 'Publisher onboarding before and after the rewrite',
    });
    const legacy = opening.getByRole('button', { name: 'PHP monolith' });
    const replacement = opening.getByRole('button', { name: 'Replacement' });
    const status = opening.getByRole('status');
    const trace = opening.getByRole('button', { name: 'Trace request' });
    await expect(trace).toBeInViewport({ ratio: 0.99 });
    await replacement.press('ArrowLeft');
    await expect(legacy).toBeFocused();
    await expect(legacy).toHaveAttribute('aria-pressed', 'true');
    await expect(opening.getByText(/while we built its replacement/)).toBeVisible();
    await legacy.press('ArrowRight');
    await expect(replacement).toBeFocused();
    await trace.click();
    await expect(status).toContainText('submits');
    const form = opening.getByRole('button', { name: /React \+ TypeScript/ });
    const api = opening.getByRole('button', { name: /Django REST/ });
    await form.press('ArrowDown');
    await expect(api).toBeFocused();
    await expect(status).toContainText('checks');
    await opening.getByRole('button', { name: 'Continue trace' }).click();
    await expect(status).toContainText('saves');
    await expect(opening.getByRole('button', { name: /PostgreSQL/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    await opening.getByRole('button', { name: 'Replay request' }).click();
    await expect(form).toHaveAttribute('aria-current', 'step');
    await expect(page).toHaveURL(/\/cases\/publisher-platform\/$/);
    await reader
      .locator('.creative-case-nav')
      .getByRole('link', { name: 'Experience', exact: true })
      .click();
    await expect(page).toHaveURL(/#sec-experience$/);
    await expect(reader).toHaveCount(0);
  });
}
