import test from 'node:test';
import assert from 'node:assert/strict';
import { issueFormToken, verifyFormToken, validateEnquiry, validateAttachments, enquiryMessage, submitOnce } from '../lib/enquiry.mjs';
import { ukToday, preferredTimes, isOpenDate, isChristmasSeason } from '../lib/dates.mjs';
import { assertSameOrigin, limitedBody, rateLimit } from '../lib/http.mjs';
import { createEmailSender } from '../lib/mail.mjs';

const now = new Date('2026-12-02T10:00:00Z');
const env = { NODE_ENV: 'production', ENQUIRY_FORM_SECRET: 'a-test-secret-with-more-than-thirty-two-characters' };
const valid = () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({ service: 'full-service', name: 'Fictional Test Customer', email: 'test@example.com', phone: '07700 900123', registration: 'AB12 CDE', vehicle: 'Ford Focus', details: 'A service enquiry', privacy: 'true', date: '', time: '' })) form.set(key, value);
  return form;
};

test('UK dates and opening times observe UK time, Sundays, Saturday closing and advance limits', () => {
  assert.equal(ukToday(new Date('2026-07-01T23:30:00Z')), '2026-07-02');
  assert.equal(isOpenDate('2026-02-30', new Date('2026-01-01')), false);
  assert.equal(preferredTimes('2026-12-06', now).length, 0);
  assert.equal(preferredTimes('2026-12-04', now)[0], '09:00');
  assert.equal(preferredTimes('2026-12-05', now)[0], '09:30');
  assert.equal(preferredTimes('2026-12-05', now).at(-1), '14:30');
  assert.equal(preferredTimes('2026-12-04', now).at(-1), '17:30');
  assert.equal(preferredTimes('2026-12-01', now).length, 0);
  assert.equal(preferredTimes('2027-12-01', now).length, 0);
  assert.equal(preferredTimes('2026-12-02', now)[0], '11:30');
});

test('Christmas closures and early closing apply to the calendar and to submitted enquiries', () => {
  for (const date of ['2026-12-25', '2026-12-26', '2026-12-27']) {
    assert.deepEqual(preferredTimes(date, now), []);
    const form = valid(); form.set('date', date); form.set('time', '10:00');
    assert.throws(() => validateEnquiry(form, now), /during workshop hours/);
  }
  for (const date of ['2026-12-31', '2027-01-01']) {
    const times = preferredTimes(date, now);
    assert.equal(times[0], '09:00');
    assert.equal(times.at(-1), '15:30');
    const form = valid(); form.set('date', date); form.set('time', '15:30');
    assert.equal(validateEnquiry(form, now).time, '15:30');
    form.set('time', '16:00');
    assert.throws(() => validateEnquiry(form, now), /during workshop hours/);
  }
  assert.equal(preferredTimes('2026-12-24', now).at(-1), '17:30');
  assert.equal(preferredTimes('2027-01-02', now).at(-1), '14:30');
  assert.equal(isChristmasSeason(new Date('2026-12-08T23:59:59Z')), false);
  assert.equal(isChristmasSeason(new Date('2026-12-09T00:00:00Z')), true);
  assert.equal(isChristmasSeason(new Date('2027-01-01T23:59:59Z')), true);
  assert.equal(isChristmasSeason(new Date('2027-01-02T00:00:00Z')), false);
});

test('signed enquiry tokens reject tampering, premature sends and expired forms', () => {
  const token = issueFormToken(env, now.valueOf());
  assert.match(verifyFormToken(token, env, now.valueOf() + 5000), /^[a-f0-9-]{36}$/);
  assert.throws(() => verifyFormToken(token + 'x', env, now.valueOf() + 5000));
  assert.throws(() => verifyFormToken(token, env, now.valueOf() + 500));
  assert.throws(() => verifyFormToken(token, env, now.valueOf() + 3 * 3600000));
  assert.throws(() => issueFormToken({ NODE_ENV: 'production' }), e => e.status === 503);
});

test('server validation accepts an enquiry without a visit and normalises the registration', () => {
  const enquiry = validateEnquiry(valid(), now); assert.equal(enquiry.registration, 'AB12CDE'); assert.equal(enquiry.date, '');
});

test('server rejects consent omission, header injection, invalid contact details and service manipulation', () => {
  for (const [key, value] of [['privacy', 'false'], ['name', 'Bob\r\nBcc: x@example.com'], ['email', 'a@b.com,evil@example.com'], ['service', 'arbitrary'], ['phone', '123'], ['registration', '<script>'], ['website', 'bot-filled']]) {
    const f = valid(); f.set(key, value); assert.throws(() => validateEnquiry(f, now), undefined, key);
  }
});

test('preferred dates and times are validated on the server', () => {
  const f = valid(); f.set('date', '2026-12-04'); f.set('time', '09:00'); assert.equal(validateEnquiry(f, now).time, '09:00');
  f.set('time', '08:30'); assert.throws(() => validateEnquiry(f, now));
  f.set('date', '2026-12-05'); f.set('time', '09:00'); assert.throws(() => validateEnquiry(f, now));
  f.set('time', '14:30'); assert.equal(validateEnquiry(f, now).time, '14:30');
  f.set('time', '15:00'); assert.throws(() => validateEnquiry(f, now));
  f.set('date', '2026-12-06'); assert.throws(() => validateEnquiry(f, now));
});

test('HTML email escapes customer text and preserves the workshop recipient as configuration', () => {
  const e = validateEnquiry(valid(), now); e.details = '<img src=x onerror=alert(1)>';
  const mail = enquiryMessage(e, 'DC-TEST'); assert.ok(mail.html.includes('&lt;img')); assert.ok(!mail.html.includes('<img src=x'));
  assert.equal(mail.replyTo.address, 'test@example.com'); assert.ok(!('to' in mail)); assert.ok(mail.text.includes('<img'));
});

test('real attachments are kept and disguised file types or excess photos are rejected', async () => {
  const png = new File([Buffer.from([137,80,78,71,13,10,26,10,0])], '../../unsafe.html', { type: 'image/png' });
  const photos = await validateAttachments([png]); assert.equal(photos[0].filename, 'vehicle-photo-1.png'); assert.equal(photos[0].contentType, 'image/png');
  await assert.rejects(validateAttachments([new File(['<script>'], 'image.png', { type: 'image/png' })]));
  await assert.rejects(validateAttachments([png, png, png, png]));
  await assert.rejects(validateAttachments([new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'too-big.jpg', { type: 'image/jpeg' })]));
});

test('concurrent retries send once and a failed send may be retried', async () => {
  let sent = 0;
  const send = async () => { sent++; return { reference: 'DC-ONCE' }; };
  const results = await Promise.all([submitOnce('test-once', send), submitOnce('test-once', send)]);
  assert.equal(sent, 1); assert.deepEqual(results[0], results[1]);
  await assert.rejects(submitOnce('test-retry', () => { throw new Error('transient'); }));
  assert.deepEqual(await submitOnce('test-retry', send), { reference: 'DC-ONCE' });
});

test('SMTP is encrypted, uses a trusted sender, and successful return requires recipient acceptance', async () => {
  const mailEnv = { SMTP_HOST: 'smtp.example.com', SMTP_USER: 'u', SMTP_PASS: 'p', MAIL_FROM: 'DC Motors <website@example.com>', ENQUIRY_TO: 'workshop@example.com', SMTP_PORT: '587' };
  let options, message;
  const send = createEmailSender({ env: mailEnv, transportFactory: o => { options = o; return { sendMail: async m => { message = m; return { accepted: ['workshop@example.com'], messageId: 'accepted-id' }; } }; } });
  assert.equal(await send({ subject: 'Example', to: 'attacker@example.com', from: 'attacker@example.com' }), 'accepted-id');
  assert.equal(options.requireTLS, true); assert.equal(options.disableUrlAccess, true);
  assert.equal(message.to, 'workshop@example.com'); assert.equal(message.from, mailEnv.MAIL_FROM);
  const rejected = createEmailSender({ env: mailEnv, transportFactory: () => ({ sendMail: async () => ({ accepted: [] }) }) });
  await assert.rejects(rejected({}), e => e.status === 502 && e.code === 'EMAIL_DELIVERY_FAILED');
});

test('unconfigured email never gives a false success', async () => {
  await assert.rejects(createEmailSender({ env: {} })({}), e => e.status === 503 && e.code === 'EMAIL_NOT_CONFIGURED');
});

test('cross-origin POSTs are blocked and missing Content-Length cannot bypass upload limits', async () => {
  assert.throws(() => assertSameOrigin(new Request('http://127.0.0.1:3001/api/enquiries', { headers: { Origin: 'https://attacker.example' } })), e => e.status === 403);
  assertSameOrigin(new Request('http://127.0.0.1:3001/api/enquiries', { headers: { Origin: process.env.SITE_URL || 'http://127.0.0.1:3001' } }));
  const request = new Request('http://localhost/', { method: 'POST', body: '0123456789' });
  await assert.rejects(limitedBody(request, 5), e => e.status === 413);
});

test('request throttles expire and reject bursts', () => {
  const r = new Request('http://localhost/');
  rateLimit(r, 'unit-test', 1, 1000, 0);
  assert.throws(() => rateLimit(r, 'unit-test', 1, 1000, 1), e => e.status === 429);
  rateLimit(r, 'unit-test', 1, 1000, 1001);
});


test('all current services can be requested and retired services stay unavailable', () => {
  for (const slug of ['mot', 'full-service', 'major-service', 'mot-service-package', 'diagnostic-check', 'clutch-replacement', 'general-repairs', 'pre-mot', 'brake-repairs', 'brake-fluid-replacement', 'winter-health-check', 'front-brakes-discs-pads', 'front-brake-pads', 'rear-brakes-discs-pads', 'rear-brake-pads']) {
    const f = valid(); f.set('service', slug); assert.equal(validateEnquiry(f, now).slug, slug);
  }
  for (const slug of ['wrapping', 'branding', 'servicing', 'repairs']) {
    const f = valid(); f.set('service', slug); assert.throws(() => validateEnquiry(f, now));
  }
});

test('new service enquiries use catalogue prices rather than customer-supplied prices', () => {
  for (const [slug, price] of [
    ['pre-mot', '£50.00'], ['brake-fluid-replacement', '£85.00'], ['winter-health-check', '£50.00'],
    ['front-brakes-discs-pads', 'From £195.60'], ['front-brake-pads', 'From £106.80'],
    ['rear-brakes-discs-pads', 'From £286.41'], ['rear-brake-pads', 'From £106.80'],
  ]) {
    const form = valid(); form.set('service', slug); form.set('details', ''); form.set('price', '£0.01');
    const message = enquiryMessage(validateEnquiry(form, now), 'DC-TEST');
    assert.ok(message.text.includes(`Website price: ${price}`));
    assert.ok(!message.text.includes('£0.01'));
    if (slug.includes('brake') && slug !== 'brake-fluid-replacement') {
      assert.ok(message.text.includes('Final price confirmed for your vehicle.'));
    }
  }

  const form = valid();
  form.set('service', 'brake-repairs');
  form.set('job', 'Rear brakes (discs & pads)');
  form.set('price', '£0.01');
  const message = enquiryMessage(validateEnquiry(form, now), 'DC-TEST');
  assert.ok(message.text.includes('Specific job: Rear brakes (discs & pads)'));
  assert.ok(message.text.includes('Website price: From £286.41'));
  assert.ok(!message.text.includes('£0.01'));
  form.set('job', 'Unlisted brake job');
  assert.throws(() => validateEnquiry(form, now), /Choose a job listed/);
});

test('diagnostic and repair enquiries require symptoms, routine bookings do not', () => {
  for (const slug of ['diagnostic-check', 'clutch-replacement', 'general-repairs']) {
    const f = valid(); f.set('service', slug); f.set('details', ''); assert.throws(() => validateEnquiry(f, now));
  }
  const f = valid(); f.set('details', ''); assert.equal(validateEnquiry(f, now).details, '');
});
