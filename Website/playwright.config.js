import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser', testIgnore: '**/pages.spec.js', fullyParallel: false, workers: 1,
  timeout: 30000, expect: { timeout: 8000 },
  use: { baseURL: 'http://127.0.0.1:3011', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: {
    command: 'node .next/standalone/server.js', url: 'http://127.0.0.1:3011', reuseExistingServer: false,
    env: {
      HOSTNAME: '127.0.0.1', PORT: '3011', SITE_URL: 'http://127.0.0.1:3011', SITE_INDEXABLE: 'false',
      ENQUIRY_FORM_SECRET: 'isolated-browser-test-secret-not-a-live-secret',
      DVSA_CLIENT_ID: '', DVSA_CLIENT_SECRET: '', DVSA_TOKEN_URL: '', DVSA_SCOPE: '', DVSA_API_KEY: '',
      SMTP_HOST: '', SMTP_USER: '', SMTP_PASS: '', MAIL_FROM: '', ENQUIRY_TO: '', TRUST_PROXY: 'false',
    },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
});
