import test from 'node:test';
import assert from 'node:assert/strict';
import { createMotClient, normaliseMot, normaliseRegistration } from '../lib/mot.mjs';

const env = { DVSA_CLIENT_ID: 'test-client', DVSA_CLIENT_SECRET: 'secret-not-for-browser', DVSA_TOKEN_URL: 'https://login.microsoftonline.com/test/oauth2/v2.0/token', DVSA_SCOPE: 'https://tapi.dvsa.gov.uk/.default', DVSA_API_KEY: 'test-api-key' };
const vehicle = { registration: 'AB12CDE', make: 'FORD', model: 'FOCUS', primaryColour: 'BLUE', fuelType: 'Petrol', hasOutstandingRecall: 'Unknown', motTests: [
  { completedDate: '2026-01-15T10:00:00Z', testResult: 'PASSED', expiryDate: '2027-01-14', odometerValue: '45000', odometerUnit: 'MI', odometerResultType: 'READ', defects: [] },
  { completedDate: '2026-12-01T10:00:00Z', testResult: 'FAILED', odometerResultType: 'UNREADABLE', defects: [{ text: 'Tyre unsafe', type: 'DANGEROUS', dangerous: true }] },
] };

test('registration normalisation rejects injection and malformed input before upstream requests', () => {
  assert.equal(normaliseRegistration(' ab12 cde '), 'AB12CDE');
  for (const input of ['<script>', '../AB12', 'ABCDEFG', '123456', '', 'AB123456789', null]) assert.throws(() => normaliseRegistration(input));
});

test('a newer failure is visible even if an older certificate has not expired', () => {
  const result = normaliseMot(vehicle, new Date('2026-12-02T12:00:00Z'));
  assert.equal(result.status, 'failed'); assert.equal(result.tests[0].result, 'FAILED');
  assert.equal(result.expiryDate, '2027-01-14'); assert.equal(result.tests[0].defects[0].dangerous, true);
  assert.equal(result.tests[0].mileage, null);
});

test('expiry is inclusive of the final UK calendar date, not a UTC midnight timestamp', () => {
  const data = { ...vehicle, motTests: [vehicle.motTests[0]] };
  assert.equal(normaliseMot(data, new Date('2027-01-14T23:59:00Z')).status, 'pass-recorded');
  assert.equal(normaliseMot(data, new Date('2027-01-15T00:01:00Z')).status, 'expired');
});

test('new vehicles use DVSA first-test date without inventing a pass or expiry', () => {
  const result = normaliseMot({ registration: 'AB24CDE', make: 'FORD', motTestDueDate: '2027-03-01', hasOutstandingRecall: 'Unavailable' }, new Date('2026-12-02'));
  assert.equal(result.status, 'first-test-due'); assert.equal(result.expiryDate, null); assert.equal(result.tests.length, 0);
  assert.equal(result.firstTestDue, '2027-03-01');
});

test('incomplete upstream records do not become successful results', () => {
  for (const data of [{}, [], null, { registration: 'AB12CDE' }]) assert.throws(() => normaliseMot(data), error => error.status === 502);
});

test('missing credentials fail clearly without a network call', async () => {
  const client = createMotClient({ env: {}, fetchImpl: () => assert.fail('network must not be called') });
  await assert.rejects(client.lookup('AB12CDE'), error => error.status === 503 && error.code === 'MOT_NOT_CONFIGURED');
});

test('OAuth requests, parallel token reuse, field mapping and lookup cache use the current DVSA API', async () => {
  const calls = [];
  const client = createMotClient({ env, fetchImpl: async (url, options) => {
    calls.push({ url, options });
    if (url.includes('microsoftonline')) return Response.json({ access_token: 'cached-token', expires_in: 3600 });
    return Response.json({ ...vehicle, registration: url.endsWith('CD34EFG') ? 'CD34EFG' : 'AB12CDE' });
  } });
  await Promise.all([client.lookup('AB12CDE'), client.lookup('AB12 CDE'), client.lookup('CD34EFG')]);
  await client.lookup('AB12CDE');
  assert.equal(calls.length, 3); assert.equal(calls.filter(c => c.url.includes('microsoftonline')).length, 1);
  assert.equal(calls[0].options.body.get('grant_type'), 'client_credentials');
  const api = calls.find(c => c.url.includes('history.mot.api.gov.uk'));
  assert.equal(api.url, 'https://history.mot.api.gov.uk/v1/trade/vehicles/registration/AB12CDE');
  assert.equal(api.options.headers.Authorization, 'Bearer cached-token'); assert.equal(api.options.headers['X-API-Key'], env.DVSA_API_KEY);
});

test('upstream failures are mapped without exposing credentials or raw messages', async () => {
  for (const [status, expected] of [[404, 404], [429, 429], [403, 503], [500, 503]]) {
    const client = createMotClient({ env, fetchImpl: async url => url.includes('microsoftonline') ? Response.json({ access_token: 'token', expires_in: 3600 }) : new Response('sensitive provider diagnostics', { status }) });
    await assert.rejects(client.lookup('AB12CDE'), error => error.status === expected && !error.message.includes('sensitive'));
  }
});

test('expired access tokens are renewed once rather than retried indefinitely', async () => {
  let tokens = 0, requests = 0;
  const client = createMotClient({ env, fetchImpl: async url => {
    if (url.includes('microsoftonline')) { tokens++; return Response.json({ access_token: `token-${tokens}`, expires_in: 3600 }); }
    requests++; return requests === 1 ? new Response('', { status: 401 }) : Response.json(vehicle);
  } });
  await client.lookup('AB12CDE'); assert.equal(tokens, 2); assert.equal(requests, 2);
});

test('a mismatched returned registration is rejected', async () => {
  const client = createMotClient({ env, fetchImpl: async url => url.includes('microsoftonline') ? Response.json({ access_token: 'token', expires_in: 3600 }) : Response.json({ ...vehicle, registration: 'ZZ99ZZZ' }) });
  await assert.rejects(client.lookup('AB12CDE'), error => error.code === 'INVALID_UPSTREAM_RESPONSE');
});

test('DVSA-specific expired-token 403 is refreshed while other forbidden errors are not', async () => {
  let apiCalls = 0;
  const client = createMotClient({ env, fetchImpl: async url => {
    if (url.includes('microsoftonline')) return Response.json({ access_token: 'renewed', expires_in: 3600 });
    return ++apiCalls === 1 ? Response.json({ errorCode: 'MOTH-FB-02' }, { status: 403 }) : Response.json(vehicle);
  } });
  await client.lookup('AB12CDE'); assert.equal(apiCalls, 2);
});
