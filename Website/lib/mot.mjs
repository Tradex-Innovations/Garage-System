import { PublicError } from './http.mjs';
import { ukToday } from './dates.mjs';

export function normaliseRegistration(value) {
  const reg = typeof value === 'string' ? value.replace(/\s+/g, '').toUpperCase() : '';
  if (!/^[A-Z0-9]{2,8}$/.test(reg) || !/[A-Z]/.test(reg) || !/\d/.test(reg)) throw new PublicError('Enter a UK registration containing letters and numbers.', 400, 'INVALID_REGISTRATION');
  return reg;
}

const isoDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value)) ? value.slice(0, 10) : null;
const text = value => typeof value === 'string' ? value.slice(0, 2000) : null;

export function normaliseMot(data, now = new Date()) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || !data.registration || (!Array.isArray(data.motTests) && !('motTestDueDate' in data))) throw new PublicError('The MOT service returned an incomplete vehicle record. Please use the GOV.UK checker.', 502, 'INVALID_UPSTREAM_RESPONSE');
  const tests = (data.motTests || []).filter(t => isoDate(t.completedDate)).sort((a, b) => Date.parse(b.completedDate) - Date.parse(a.completedDate)).map(t => ({
    date: isoDate(t.completedDate),
    result: ['PASSED', 'FAILED'].includes(t.testResult) ? t.testResult : 'NOT RECORDED',
    expiryDate: isoDate(t.expiryDate),
    mileage: t.odometerResultType === 'READ' && /^\d+$/.test(String(t.odometerValue)) ? String(t.odometerValue) : null,
    mileageUnit: t.odometerUnit === 'MI' ? 'miles' : t.odometerUnit === 'KM' ? 'km' : null,
    testNumber: text(t.motTestNumber),
    source: text(t.dataSource),
    defects: (Array.isArray(t.defects) ? t.defects : []).filter(d => d.text).map(d => ({ text: text(d.text), type: text(d.type) || 'NOTE', dangerous: d.dangerous === true })),
  }));
  const expiryDate = tests.find(t => t.result === 'PASSED' && t.expiryDate)?.expiryDate || null;
  const firstTestDue = isoDate(data.motTestDueDate);
  const today = ukToday(now);
  // A failed test must remain visible even when a previous certificate has time left.
  const status = tests[0]?.result === 'FAILED' ? 'failed' : expiryDate ? (expiryDate < today ? 'expired' : 'pass-recorded') : firstTestDue ? (firstTestDue < today ? 'first-test-overdue' : 'first-test-due') : 'unknown';
  return {
    registration: normaliseRegistration(data.registration), make: text(data.make), model: text(data.model),
    colour: text(data.primaryColour), fuel: text(data.fuelType), registrationDate: isoDate(data.registrationDate),
    status, expiryDate, firstTestDue,
    recall: ['Yes', 'No', 'Unknown', 'Unavailable'].includes(data.hasOutstandingRecall) ? data.hasOutstandingRecall : 'Unavailable',
    tests, checkedAt: now.toISOString(), source: 'DVSA MOT History API',
  };
}

export function createMotClient({ env = process.env, fetchImpl = fetch, now = () => Date.now() } = {}) {
  let token = null; let tokenPromise = null;
  const cache = new Map(); const inFlight = new Map();
  function configuration() {
    if (!['DVSA_CLIENT_ID', 'DVSA_CLIENT_SECRET', 'DVSA_TOKEN_URL', 'DVSA_SCOPE', 'DVSA_API_KEY'].every(k => env[k])) throw new PublicError('MOT lookup is temporarily unavailable. You can check your vehicle on GOV.UK or contact the workshop.', 503, 'MOT_NOT_CONFIGURED');
    const url = new URL(env.DVSA_TOKEN_URL);
    if (url.protocol !== 'https:' || url.hostname !== 'login.microsoftonline.com' || !url.pathname.endsWith('/oauth2/v2.0/token')) throw new PublicError('MOT lookup is temporarily unavailable. Please contact the workshop.', 503, 'MOT_NOT_CONFIGURED');
  }
  async function accessToken() {
    if (token && token.until > now() + 60000) return token.value;
    if (!tokenPromise) tokenPromise = (async () => {
      const response = await fetchImpl(env.DVSA_TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.DVSA_CLIENT_ID, client_secret: env.DVSA_CLIENT_SECRET, scope: env.DVSA_SCOPE }), signal: AbortSignal.timeout(10000), cache: 'no-store' });
      if (!response.ok) throw new PublicError('The MOT service is temporarily unavailable. Please try the GOV.UK checker.', 503, 'MOT_AUTH_UNAVAILABLE');
      const body = await response.json();
      if (typeof body.access_token !== 'string' || !(Number(body.expires_in) > 0)) throw new PublicError('The MOT service could not authenticate. Please try again later.', 503, 'MOT_AUTH_UNAVAILABLE');
      token = { value: body.access_token, until: now() + Number(body.expires_in) * 1000 };
      return token.value;
    })().finally(() => { tokenPromise = null; });
    return tokenPromise;
  }
  async function lookup(reg) {
    let response;
    for (let attempt = 0; attempt < 2; attempt++) {
      response = await fetchImpl(`https://history.mot.api.gov.uk/v1/trade/vehicles/registration/${encodeURIComponent(reg)}`, { headers: { Authorization: `Bearer ${await accessToken()}`, 'X-API-Key': env.DVSA_API_KEY, Accept: 'application/json' }, signal: AbortSignal.timeout(10000), cache: 'no-store' });
      const expired = response.status === 403 && (await response.clone().json().catch(() => ({}))).errorCode === 'MOTH-FB-02';
      if ((response.status === 401 || expired) && attempt === 0) { token = null; continue; }
      break;
    }
    if (response.status === 404) throw new PublicError('No MOT record was found for that registration. Check the number or use the GOV.UK checker.', 404, 'VEHICLE_NOT_FOUND');
    if (response.status === 429) throw new PublicError('The DVSA service is busy. Please wait before searching again.', 429, 'MOT_RATE_LIMITED');
    if (!response.ok) throw new PublicError('The DVSA service is temporarily unavailable. Please try again later or use GOV.UK.', 503, 'MOT_UPSTREAM_UNAVAILABLE');
    const result = normaliseMot(await response.json(), new Date(now()));
    if (result.registration !== reg) throw new PublicError('The MOT service returned a different registration. Please use the GOV.UK checker.', 502, 'INVALID_UPSTREAM_RESPONSE');
    if (cache.size >= 500) cache.delete(cache.keys().next().value);
    cache.set(reg, { value: result, until: now() + 5 * 60000 });
    return result;
  }
  return {
    async lookup(value) {
      const reg = normaliseRegistration(value); configuration();
      const cached = cache.get(reg); if (cached?.until > now()) return cached.value;
      if (!inFlight.has(reg)) inFlight.set(reg, lookup(reg).catch(error => {
        if (error.name === 'TimeoutError' || error.name === 'AbortError') throw new PublicError('The MOT service took too long to respond. Please try again.', 504, 'MOT_TIMEOUT');
        throw error;
      }).finally(() => inFlight.delete(reg)));
      return inFlight.get(reg);
    },
  };
}
