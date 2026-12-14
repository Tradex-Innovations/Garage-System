import { addHeroChecks } from './helpers/hero-checks.js';
import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { services } from '../../lib/services.js';
import { christmasNoticeKey } from '../../lib/dates.mjs';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(key => {
    if (window === window.top) sessionStorage.setItem(key, '1');
  }, christmasNoticeKey);
});

test('homepage and all customer routes work without the admin demonstration', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Your car.');
  await expect(page.getByRole('link', { name: /Workshop demo/ })).toHaveCount(0);
  await expect(page.locator('.dc-services > article')).toHaveCount(10);
  for (const { slug } of services) {
    await page.goto(`/services/${slug}/`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`/services/${slug}/$`));
  }
  for (const route of ['/book/', '/quote/', '/contact/', '/privacy/']) {
    const response = await page.goto(route); expect(response.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('new service cards keep their prices and selections through the enquiry flow', async ({ page }) => {
  await page.goto('/#services');
  for (const [title, slug, price] of [
    ['Pre-MOT check', 'pre-mot', '£50.00'],
    ['Winter health check', 'winter-health-check', '£50.00'],
  ]) {
    const card = page.locator('.dc-service-card').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
    await expect(card.locator('.dc-service-price')).toHaveText(price);
    await card.getByRole('link', { name: title, exact: true }).click();
    const preview = page.getByRole('dialog', { name: title, exact: true });
    await expect(preview.locator('.dc-service-price')).toHaveText(price);
    await preview.getByRole('button', { name: /Request/ }).click();
    const enquiry = page.getByRole('dialog', { name: 'How can we help?', exact: true });
    await expect(enquiry.getByLabel('How can we help?')).toHaveValue(slug);
    await expect(enquiry.locator('.dc-service-price')).toHaveText(price);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await enquiry.getByRole('button', { name: 'Close enquiry' }).click();
  }

  const brakes = page.locator('.dc-service-card').filter({ has: page.getByRole('heading', { name: 'Brake repairs', exact: true }) });
  const enquiry = page.getByRole('dialog', { name: 'How can we help?', exact: true });
  for (const [job, price] of [
    ['Brake fluid replacement', '£85.00'],
    ['Front brakes (discs & pads)', 'From £195.60'],
    ['Front brakes (pads)', 'From £106.80'],
    ['Rear brakes (discs & pads)', 'From £286.41'],
    ['Rear brakes (pads)', 'From £106.80'],
  ]) {
    await brakes.getByRole('button', { name: `${job} ${price}`, exact: true }).click();
    await expect(enquiry.getByLabel('How can we help?')).toHaveValue('brake-repairs');
    await expect(enquiry.getByLabel('Specific job (optional)')).toHaveValue(job);
    await expect(enquiry.locator('.dc-service-price')).toHaveText(price);
    await enquiry.getByRole('button', { name: 'Close enquiry' }).click();
  }
  await brakes.getByRole('link', { name: 'Brake repairs', exact: true }).click();
  const brakePreview = page.getByRole('dialog', { name: 'Brake repairs', exact: true });
  await expect(brakePreview.getByRole('list', { name: 'Brake repair options' }).getByRole('button')).toHaveCount(5);
  await brakePreview.getByRole('button', { name: 'Rear brakes (discs & pads) From £286.41', exact: true }).click();
  await expect(enquiry.getByLabel('Specific job (optional)')).toHaveValue('Rear brakes (discs & pads)');

  await page.goto('/book/?service=rear-brake-pads');
  await expect(page.getByLabel('How can we help?')).toHaveValue('brake-repairs');
  await expect(page.getByLabel('Specific job (optional)')).toHaveValue('Rear brakes (pads)');
  await expect(page.locator('.dc-service-price')).toHaveText('From £106.80');

  await page.goto('/book/?service=general-repairs');
  await expect(page.locator('.dc-service-price-note')).toContainText('£83/hour');
  await page.getByLabel('How can we help?').selectOption('mot');
  await expect(page.locator('.dc-service-price')).toHaveText('£54.85');
  await expect(page.locator('.dc-service-price-note')).toContainText('£34.99 when booked with a full or major service.');
});

test('real MOT endpoint handles missing credentials and exposes the official alternative', async ({ page }) => {
  await page.goto('/#mot');
  await page.getByLabel('Vehicle registration for MOT').fill('AB12 CDE');
  await page.getByRole('button', { name: 'Check MOT', exact: true }).click();
  await expect(page.locator('.dc-mot-feedback[role=alert]')).toContainText('temporarily unavailable');
  await expect(page.getByRole('link', { name: 'Use the official GOV.UK checker' })).toHaveAttribute('href', 'https://www.gov.uk/check-mot-history');
  await expect(page.getByRole('dialog', { name: 'MOT result', exact: true })).toHaveCount(0);
});

test('MOT UI renders test history and passes the correct registration into the enquiry', async ({ page }) => {
  // Only this test intercepts the provider result; production never uses a fixture.
  await page.route('**/api/mot?**', route => route.fulfill({ json: { registration: 'AB12CDE', make: 'FORD', model: 'FOCUS', colour: 'BLUE', fuel: 'Petrol', status: 'failed', expiryDate: '2027-01-14', firstTestDue: null, recall: 'Yes', checkedAt: '2026-12-02T10:00:00Z', tests: [{ date: '2026-12-01', result: 'FAILED', expiryDate: null, mileage: '45000', mileageUnit: 'miles', testNumber: '123456789012', defects: [{ text: 'Tyre unsafe', type: 'DANGEROUS', dangerous: true }] }] } }));
  await page.goto('/#mot');
  await page.getByLabel('Vehicle registration for MOT').fill('AB12CDE');
  await page.getByRole('button', { name: 'Check MOT', exact: true }).click();
  const result = page.getByRole('dialog', { name: 'MOT result', exact: true });
  await expect(result).toBeVisible();
  await expect(page.locator('#mot .dc-mot-record')).toHaveCount(0);
  await expect(result.getByText('Latest test failed', { exact: true })).toBeVisible();
  await expect(result.getByText('An outstanding safety recall is recorded.', { exact: false })).toBeVisible();
  await result.getByText('View test history (1)', { exact: true }).click();
  await expect(result.getByText('Tyre unsafe', { exact: false })).toBeVisible();
  await result.getByRole('button', { name: 'Request an MOT', exact: true }).click();
  const enquiry = page.getByRole('dialog', { name: 'How can we help?', exact: true });
  await expect(result).toHaveCount(0);
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await expect(enquiry).toBeVisible();
  await expect(enquiry.getByLabel('Vehicle registration', { exact: true })).toHaveValue('AB12CDE');
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');
});

test('MOT result popup closes accessibly, restores focus and supports another lookup', async ({ page }) => {
  await page.route('**/api/mot?**', route => route.fulfill({ json: {
    registration: 'AB12CDE', make: 'FORD', model: 'FOCUS', colour: 'BLUE', fuel: 'Petrol',
    status: 'first-test-due', expiryDate: null, firstTestDue: '2027-01-14', recall: 'No',
    checkedAt: '2026-12-02T10:00:00Z', tests: [],
  } }));
  await page.goto('/#mot');
  const search = page.getByRole('button', { name: 'Check MOT', exact: true });
  const result = page.getByRole('dialog', { name: 'MOT result', exact: true });
  await page.getByLabel('Vehicle registration for MOT').fill('AB12CDE');
  for (const dismissal of ['close button', 'Escape', 'backdrop']) {
    await search.click();
    await expect(result).toBeVisible();
    await expect(result.getByRole('button', { name: 'Close MOT result' })).toBeFocused();
    await expect(result.getByText('FORD FOCUS', { exact: false })).toBeVisible();
    await result.getByText('View test history (0)', { exact: true }).click();
    await expect(result.getByText('No completed MOT tests are recorded for this vehicle.')).toBeVisible();
    expect(await result.evaluate(dialog => dialog.scrollWidth <= dialog.clientWidth)).toBe(true);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    if (dismissal === 'close button') await result.getByRole('button', { name: 'Close MOT result' }).click();
    else if (dismissal === 'Escape') await page.keyboard.press('Escape');
    else await page.mouse.click(3, 3);
    await expect(result).toHaveCount(0);
    await expect(search).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');
    await expect(page.getByLabel('Vehicle registration for MOT')).toHaveValue('AB12CDE');
  }
});

test('enquiry survives a delivery failure and reports a successful response only after sending', async ({ page }) => {
  let sends = 0;
  await page.route('**/api/enquiries', async route => {
    if (route.request().method() === 'GET') return route.continue();
    sends++;
    if (sends === 1) return route.fulfill({ status: 502, json: { error: 'Your enquiry could not be sent. Please try again.', code: 'EMAIL_DELIVERY_FAILED' } });
    await new Promise(resolve => setTimeout(resolve, 300));
    return route.fulfill({ json: { reference: 'DC-TEST-ONLY' } });
  });
  await page.goto('/book/?service=mot&registration=AB12CDE');
  await expect(page.getByLabel('Vehicle registration', { exact: true })).toHaveValue('AB12CDE');
  await page.getByLabel('Make & model').fill('Ford Focus');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Your name').fill('Fictional Customer');
  await page.getByLabel('Phone number').fill('07700 900123');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByRole('checkbox', { name: /I have read/ }).check();
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.locator('.dc-error[role=alert]')).toContainText('could not be sent');
  await expect(page.getByLabel('Your name')).toHaveValue('Fictional Customer');
  await expect(page.getByRole('heading', { name: 'Enquiry sent.' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('button', { name: 'Sending…' })).toBeDisabled();
  await expect(page.getByRole('heading', { name: 'Enquiry sent.' })).toBeVisible();
  await expect(page.getByText('DC-TEST-ONLY', { exact: true })).toBeVisible();
  expect(sends).toBe(2);
});

test('actual missing-email configuration returns a failure, not a saved browser record', async ({ page }) => {
  await page.goto('/contact/');
  await page.getByLabel('Vehicle registration', { exact: true }).fill('AB12CDE');
  await page.getByLabel('Make & model').fill('Ford Focus');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Your name').fill('Fictional Customer');
  await page.getByLabel('Phone number').fill('07700 900123');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByRole('checkbox', { name: /I have read/ }).check();
  // The anti-abuse token deliberately requires the form to have been open briefly.
  await page.waitForTimeout(2100);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.locator('.dc-error[role=alert]')).toContainText('Email enquiries are temporarily unavailable');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('preferred visit and a real photo are included in the email enquiry payload', async ({ page }) => {
  let sent;
  // Receive the browser's actual multipart upload. Chromium's request-inspection
  // API omits uploaded file bytes, so postDataBuffer() cannot verify attachments.
  const receiver = createServer(async (request, response) => {
    const headers = { 'Access-Control-Allow-Origin': 'http://127.0.0.1:3011', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' };
    if (request.method === 'OPTIONS') { response.writeHead(204, headers); response.end(); return; }
    const chunks = []; for await (const chunk of request) chunks.push(chunk);
    sent = await new Response(Buffer.concat(chunks), { headers: { 'Content-Type': request.headers['content-type'] } }).formData();
    response.writeHead(200, headers); response.end(JSON.stringify({ reference: 'DC-PHOTO-TEST' }));
  });
  await new Promise(resolve => receiver.listen(0, '127.0.0.1', resolve));
  try {
    await page.route('**/api/enquiries', route => route.request().method() === 'POST' ? route.continue({ url: `http://127.0.0.1:${receiver.address().port}/enquiry` }) : route.continue());
  await page.goto('/quote/');
  await page.getByLabel('Vehicle registration', { exact: true }).fill('AB12CDE');
  await page.getByLabel('Make & model').fill('Ford Focus');
  await page.getByRole('checkbox', { name: 'I have a preferred date and time.' }).check();
  await page.locator('.dc-visit-grid button:not(:disabled)').first().click();
  const time = await page.getByLabel('Preferred time', { exact: true }).locator('option').nth(1).getAttribute('value') || await page.getByLabel('Preferred time', { exact: true }).locator('option').nth(1).textContent();
  await page.getByLabel('Preferred time', { exact: true }).selectOption(time);
  await page.getByLabel('Tell us what needs attention').fill('The clutch slips when accelerating.');
  await page.getByLabel('Attach photos', { exact: true }).setInputFiles('public/icon.png');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Your name').fill('Fictional Customer');
  await page.getByLabel('Phone number').fill('07700 900123');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByRole('checkbox', { name: /I have read/ }).check();
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('heading', { name: 'Enquiry sent.' })).toBeVisible();
  expect(sent.get('service')).toBe('general-repairs'); expect(sent.get('date')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(sent.get('time')).toBe(time); expect(sent.get('photos').type).toBe('image/png'); expect(sent.get('photos').size).toBeGreaterThan(0);
  } finally { await new Promise(resolve => receiver.close(resolve)); }
});

test('mobile navigation, keyboard interaction, images and layouts remain usable', async ({ page }, testInfo) => {
  await page.goto('/');
  if (testInfo.project.name === 'mobile') {
    const menu = page.getByRole('button', { name: 'Open menu' }); await menu.click();
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(page).toHaveURL(/\/contact\/?$/);
    await page.goto('/');
  }
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `page overflow at ${width}px`).toBe(true);
  }
  const brokenImages = await page.locator('img').evaluateAll(images => images.filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
  expect(brokenImages).toEqual([]);
  const missing = await page.request.get('/not-a-real-page/'); expect(missing.status()).toBe(404);
  const invalid = await page.request.get('/api/mot?registration=invalid'); expect(invalid.status()).toBe(400);
});

addHeroChecks(test, expect);
