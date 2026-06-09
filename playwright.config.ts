import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/generated',

  // Run all tests in parallel
  fullyParallel: true,

  // Fail the build on CI if test.only is accidentally left in source
  forbidOnly: !!process.env.CI,

  // Retry failed tests in CI — catches transient flakiness
  retries: process.env.CI ? 2 : 0,

  // 4 workers per shard. With 5 shards = 20 parallel browsers total
  workers: process.env.CI ? 4 : 2,

  reporter: [
    // Human-readable HTML report
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    // Machine-readable JSON for S3 + dashboards
    ['json', { outputFile: 'test-results/results.json' }],
    // Blob reporter for shard merging
    ['blob', { outputDir: 'blob-report' }],
    // Live progress in CI logs
    ['line'],
  ],

  use: {
    // Always headless in CI
    headless: true,

    // Capture artifacts only on failure — keeps S3 storage lean
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',

    // Timeouts
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Test artifacts output folder
  outputDir: 'test-results/',
});
