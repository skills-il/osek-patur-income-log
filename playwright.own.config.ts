import { defineConfig, devices } from '@playwright/test';

// The App as people run it: a build WITHOUT demo mode, where the log is kept in the browser.
export default defineConfig({
  testDir: 'e2e-own',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:3101', locale: 'he-IL', ...devices['Desktop Chrome'] },
  webServer: { command: 'npx next start -p 3101', url: 'http://localhost:3101', reuseExistingServer: false, timeout: 60_000 },
});
