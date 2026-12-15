import { defineConfig, devices } from '@playwright/test';
import { restfulBookerUrl } from './tests/site-urls';

const reportTimestamp = new Date().toISOString();
const reportId = `${reportTimestamp.replaceAll(':', '-')}-${process.pid}`;
const reportFolder = `test-results/reporter/${reportId}`;
const reportFilename = `playwright-report-${reportId}.html`;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results/artifacts',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Limit parallelism on CI. */
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['./reporters/environment.ts', { reportFolder, reportFilename }],
    ['list'],
    ['html', { outputFolder: reportFolder, title: `Playwright report — ${reportTimestamp}` }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure desktop browsers and mobile emulation */
  projects: [
    { name: 'api', testMatch: '**/*.api.ts', use: { baseURL: restfulBookerUrl } },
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
    {
      name: 'Mobile Chrome',
      use: { ...devices['Galaxy S24'] },
    },

    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 16'], browserName: 'webkit' },
    },
  ],
});
