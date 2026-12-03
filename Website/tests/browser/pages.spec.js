import { addHeroChecks } from './helpers/hero-checks.js';
import { test, expect } from '@playwright/test';

const base = '/Garage-System';
test('Pages export has correct routes, images, metadata and official MOT link', async ({ page }) => {
  const errors = [], api = []; page.on('pageerror', e => errors.push(e.message)); page.on('request', r => { if (r.url().includes('/api/')) api.push(r.url()); });
  await page.goto(`${base}/`);
  await expect(page.locator('h1')).toContainText('Your car.');
  await expect(page.getByRole('link', { name: 'Check on GOV.UK' })).toHaveAttribute('href', 'https://www.gov.uk/check-mot-history');
  // Let link prefetches finish before full-page navigation; WebKit otherwise
  // reports the intentionally cancelled fetches as page errors.
  await page.waitForLoadState('networkidle');
  for (const slug of ['mot', 'full-service', 'major-service', 'mot-service-package', 'diagnostic-check', 'clutch-replacement', 'general-repairs']) {
    const response = await page.goto(`${base}/services/${slug}/`); expect(response.status()).toBe(200);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://tradex-innovations.github.io${base}/services/${slug}/`);
    await expect(page.locator('h1')).toBeVisible();
    const broken = await page.locator('img').evaluateAll(images => images.filter(i => i.complete && !i.naturalWidth).map(i => i.src)); expect(broken).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.waitForLoadState('networkidle');
  }
  for (const route of ['book', 'quote', 'contact', 'privacy']) { const r = await page.goto(`${base}/${route}/`, { waitUntil: 'networkidle' }); expect(r.status()).toBe(200); }
  await expect(page.locator('main')).toContainText('hosted by GitHub Pages');
  expect(api).toEqual([]); expect(errors).toEqual([]);
  await page.goto(`${base}/website/`); await expect(page).toHaveURL(new RegExp(`${base}/$`));
});

test('Pages enquiry prepares a complete email without claiming it was delivered', async ({ page }) => {
  const api = []; page.on('request', r => { if (r.url().includes('/api/')) api.push(r.url()); });
  await page.goto(`${base}/book/?service=mot&registration=AB12CDE`);
  await expect(page.getByLabel('Vehicle registration', { exact: true })).toHaveValue('AB12CDE');
  await expect(page.getByLabel('How can we help?')).toHaveValue('mot');
  await page.getByLabel('Make & model').fill('Ford Focus');
  await page.getByRole('checkbox', { name: 'I have a preferred date and time.' }).check();
  await page.locator('.dc-visit-grid button:not(:disabled)').first().click();
  const time = await page.getByLabel('Preferred time', { exact: true }).locator('option').nth(1).textContent();
  await page.getByLabel('Preferred time', { exact: true }).selectOption(time);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Your name').fill('Fictional Customer');
  await page.getByLabel('Phone number').fill('07700 900123');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByRole('checkbox', { name: /I have read/ }).check();
  await page.getByRole('button', { name: 'Prepare email' }).click();
  await expect(page.getByRole('heading', { name: 'Finish sending your email.' })).toBeVisible();
  const href = await page.getByRole('link', { name: 'Open email app' }).getAttribute('href');
  expect(href.startsWith('mailto:info@dcmotorsltd.co.uk?')).toBe(true);
  const params = new URL(href).searchParams;
  for (const text of ['AB12CDE', 'Ford Focus', 'Fictional Customer', 'Preferred visit:', time, 'test@example.com']) expect(params.get('body')).toContain(text);
  await expect(page.getByRole('heading', { name: 'Enquiry sent.' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Contact on WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa.me\/447598041341\?text=/);
  expect(api).toEqual([]);
});

addHeroChecks(test, expect, base);
