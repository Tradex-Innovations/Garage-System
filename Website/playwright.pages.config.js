import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser', testMatch: '**/pages.spec.js', workers: 1,
  use: { baseURL: 'http://127.0.0.1:3013', trace: 'retain-on-failure' },
  webServer: { command: 'node scripts/serve-pages.mjs', url: 'http://127.0.0.1:3013/Garage-System/', reuseExistingServer: false },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
    { name: 'desktop-safari', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
  ],
});
