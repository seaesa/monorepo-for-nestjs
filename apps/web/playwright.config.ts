import { defineConfig, devices } from '@playwright/test';

// Browser tests against the running app: `pnpm infra:up`, then `pnpm --filter web test:browser`.
// The API (built) and the web app start here unless they are already up.
const WEB_URL = process.env.WEB_URL ?? 'http://localhost:3001';
const API_URL = process.env.API_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e-spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: WEB_URL, locale: 'en-US', trace: 'retain-on-failure' },
  // PW_CHANNEL=chrome uses the installed Chrome instead of `playwright install chromium`.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL } },
  ],
  webServer: [
    {
      command: 'pnpm --filter api start',
      url: `${API_URL}/health`,
      reuseExistingServer: true,
      cwd: '../..',
    },
    {
      command: `pnpm start --port ${new URL(WEB_URL).port}`,
      url: WEB_URL,
      reuseExistingServer: true,
    },
  ],
});
