import { defineConfig } from '@playwright/test';

const preview = 'npm run preview -- --host 127.0.0.1 --port 4175 --strictPort';

const detailGroups = ['garage', 'intro', 'portfolio'];
const skipDetails = process.env.PORTFOLIO_BROWSER_SKIP_DETAILS?.split(/\s+/) ?? [];
const skipped = detailGroups.filter(
  (group) => process.env.PORTFOLIO_BROWSER_CORE_ONLY === '1' || skipDetails.includes(group),
);

export default defineConfig({
  testDir: './e2e',
  testIgnore: skipped.includes('garage')
    ? ['**/studio-exhibits.spec.ts', '**/studio-mechanics.spec.ts']
    : [],
  grepInvert: skipped.length ? new RegExp(`@(?:${skipped.join('|')})-detail\\b`) : undefined,
  workers: 1,
  // CI software rendering can spend minutes on multi-scene flows and accessibility scans.
  timeout: process.env.CI ? 360_000 : 180_000,
  expect: { timeout: 20_000 },
  forbidOnly: !!process.env.CI,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4175',
    contextOptions: { reducedMotion: 'reduce', timezoneId: 'America/New_York' },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: process.env.PORTFOLIO_BUILD_READY === '1' ? preview : `npm run build && ${preview}`,
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
