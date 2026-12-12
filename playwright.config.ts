import { defineConfig, devices } from '@playwright/test';

const reportTimestamp = new Date().toISOString();
const reportFolder = `playwright-report/${reportTimestamp.replaceAll(':', '-')}-${process.pid}`;

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Limit parallelism on CI. */
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['./reporters/environment.ts', { reportFolder }],
    ['list'],
    ['html', { outputFolder: reportFolder, title: `Playwright report — ${reportTimestamp}` }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], browserName: 'firefox' },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], browserName: 'webkit' },
    },
  ],
});
