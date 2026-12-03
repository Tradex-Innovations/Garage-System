import { createHash } from 'node:crypto';

export class PublicError extends Error {
  constructor(message, status = 400, code = 'INVALID_REQUEST') { super(message); this.status = status; this.code = code; }
}

export function json(body, status = 200, headers = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export function errorResponse(error) {
  if (error instanceof PublicError) return json({ error: error.message, code: error.code }, error.status, error.status === 429 ? { 'Retry-After': '60' } : {});
  // Do not log request bodies, registrations, credentials, or upstream responses.
  console.error('Website service error:', error?.name || 'UnknownError');
  return json({ error: 'The service could not complete your request. Please try again or contact the workshop.', code: 'SERVICE_ERROR' }, 503);
}

const rateBuckets = new Map();
export function rateLimit(request, scope, limit, windowMs, now = Date.now()) {
  const ip = process.env.TRUST_PROXY === 'true' ? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() : 'local';
  const key = `${scope}:${createHash('sha256').update(ip || 'unknown').digest('hex')}`;
  if (rateBuckets.size > 5000) for (const [k, bucket] of rateBuckets) if (bucket.until <= now) rateBuckets.delete(k);
  let bucket = rateBuckets.get(key);
  if (!bucket || bucket.until <= now) { bucket = { count: 0, until: now + windowMs }; rateBuckets.set(key, bucket); }
  if (++bucket.count > limit) throw new PublicError('Too many requests. Please wait a minute and try again.', 429, 'RATE_LIMITED');
}

export function assertSameOrigin(request) {
  const origin = request.headers.get('origin');
  const allowed = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : new URL(request.url).origin;
  if (!origin || origin !== allowed) throw new PublicError('Please submit the form from the DC Motors website.', 403, 'INVALID_ORIGIN');
}

export async function limitedBody(request, maxBytes) {
  if (Number(request.headers.get('content-length') || 0) > maxBytes) throw new PublicError('The attachments are too large. Keep all photos under 10 MB in total.', 413, 'BODY_TOO_LARGE');
  const reader = request.body?.getReader();
  if (!reader) throw new PublicError('The request is empty.');
  const chunks = []; let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) { await reader.cancel(); throw new PublicError('The request is too large.', 413, 'BODY_TOO_LARGE'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks, length);
}
