import { defineConfig, devices } from '@playwright/test';

/**
 * E2E tests run against the production build (`astro preview`).
 * Uses the locally installed Google Chrome (channel: 'chrome') so no browser
 * download is needed. Set PW_CHANNEL=chromium to use Playwright's bundled build.
 */
const channel = process.env.PW_CHANNEL ?? 'chrome';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4321', channel, trace: 'off', serviceWorkers: 'block' },
  webServer: { command: 'npx astro preview --port 4321', url: 'http://localhost:4321/', reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'iphone', use: { ...devices['iPhone 13'], channel, browserName: 'chromium' } },
    { name: 'android', use: { ...devices['Pixel 7'], channel } },
  ],
});
