import { test } from '@playwright/test';

// Keep browser layout and input coordinates while reducing software-rendered pixels and readbacks.
export const softwareSceneTest = test.extend({
  deviceScaleFactor: 0.5,
  trace: { mode: 'retain-on-failure', screenshots: false },
  channel: [
    async ({ browserName, channel }, use) => {
      await use(browserName === 'chromium' ? 'chromium' : channel);
    },
    { scope: 'worker' },
  ],
});
