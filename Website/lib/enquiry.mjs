import { createHmac, randomBytes, timingSafeEqual, randomUUID } from 'node:crypto';
import { jobsForService, pricingForService, services } from './services.js';
import { preferredTimes, ukToday } from './dates.mjs';
import { PublicError } from './http.mjs';

const devSecret = randomBytes(32).toString('hex');
function secret(env) {
  if (env.ENQUIRY_FORM_SECRET?.length >= 32) return env.ENQUIRY_FORM_SECRET;
  if (env.NODE_ENV !== 'production') return devSecret;
  throw new PublicError('Enquiries are temporarily unavailable. Please email or call the workshop.', 503, 'ENQUIRY_NOT_CONFIGURED');
}
export function issueFormToken(env = process.env, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ id: randomUUID(), issued: now })).toString('base64url');
  return `${payload}.${createHmac('sha256', secret(env)).update(payload).digest('base64url')}`;
}
export function verifyFormToken(value, env = process.env, now = Date.now()) {
  if (typeof value !== 'string' || value.length > 600) throw new PublicError('Please reopen the form and try again.', 400, 'INVALID_FORM_TOKEN');
  const [payload, signature, extra] = value.split('.');
  const expected = createHmac('sha256', secret(env)).update(payload || '').digest('base64url');
  const given = Buffer.from(signature || ''), wanted = Buffer.from(expected);
  if (extra || given.length !== wanted.length || !timingSafeEqual(given, wanted)) throw new PublicError('Please reopen the form and try again.', 400, 'INVALID_FORM_TOKEN');
  let parsed;
  try { parsed = JSON.parse(Buffer.from(payload, 'base64url').toString()); } catch { throw new PublicError('Please reopen the form and try again.'); }
  if (!Number.isFinite(parsed.issued) || !/^[a-f0-9-]{36}$/.test(parsed.id || '') || now - parsed.issued < 2000 || now - parsed.issued > 2 * 60 * 60000) throw new PublicError('Your form session has expired or was submitted too quickly. Please try again.', 400, 'EXPIRED_FORM_TOKEN');
  return parsed.id;
}

function field(form, key, max, { required = false, multiline = false } = {}) {
  const value = form.get(key);
  if (value !== null && typeof value !== 'string') throw new PublicError(`Please check the ${key} field.`);
  const result = (value || '').trim();
  if ((required && !result) || result.length > max || (multiline ? /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/ : /[\x00-\x1F\x7F]/).test(result)) throw new PublicError(`Please check the ${key} field.`);
  return result;
}

export function validateEnquiry(form, now = new Date()) {
  if (field(form, 'website', 200)) throw new PublicError('The enquiry could not be submitted. Please contact the workshop.', 400, 'INVALID_FORM');
  const slug = field(form, 'service', 30, { required: true });
  const service = services.find(s => s.slug === slug);
  if (!service) throw new PublicError('Choose one of the listed services.');
  const job = field(form, 'job', 70);
  const legacyBrakeJob = slug === 'general-repairs' && job === 'Brakes';
  if (job && !legacyBrakeJob && !jobsForService(slug).includes(job)) throw new PublicError('Choose a job listed for the selected service.');
  const name = field(form, 'name', 100, { required: true });
  const email = field(form, 'email', 150, { required: true });
  if (!/^[^\s@<>(),;:\\]+@[^\s@<>(),;:\\]+\.[^\s@<>(),;:\\]+$/.test(email)) throw new PublicError('Enter a valid email address.');
  const phone = field(form, 'phone', 25, { required: true });
  if (!/^(?:\+44\d{9,10}|0\d{9,10})$/.test(phone.replace(/[\s()-]/g, ''))) throw new PublicError('Enter a UK phone number starting with 0 or +44.');
  const registration = field(form, 'registration', 10, { required: true }).replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z0-9]{2,8}$/.test(registration) || !/[A-Z]/.test(registration) || !/\d/.test(registration)) throw new PublicError('Enter a valid vehicle registration.');
  const vehicle = field(form, 'vehicle', 100, { required: true });
  const details = field(form, 'details', 3000, { required: Boolean(service.requiresDetails), multiline: true });
  const date = field(form, 'date', 10), time = field(form, 'time', 5);
  if ((date && !preferredTimes(date, now).includes(time)) || (!date && time)) throw new PublicError('Choose a preferred date and time during workshop hours, within the next six months.');
  if (form.get('privacy') !== 'true') throw new PublicError('Please acknowledge the privacy notice before sending your enquiry.');
  return { service: service.title, slug, job, name, email, phone, registration, vehicle, details, date, time };
}

export async function validateAttachments(files) {
  const realFiles = files.filter(f => f && typeof f !== 'string' && f.size > 0);
  if (realFiles.length > 3 || realFiles.some(f => f.size > 5 * 1024 * 1024) || realFiles.reduce((n, f) => n + f.size, 0) > 10 * 1024 * 1024) throw new PublicError('Attach up to 3 photos, each under 5 MB and under 10 MB in total.');
  const attachments = [];
  for (const file of realFiles) {
    const content = Buffer.from(await file.arrayBuffer());
    const isJpeg = content[0] === 0xff && content[1] === 0xd8 && content[2] === 0xff;
    const isPng = content.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const isWebp = content.toString('ascii', 0, 4) === 'RIFF' && content.toString('ascii', 8, 12) === 'WEBP';
    const mime = isJpeg ? 'image/jpeg' : isPng ? 'image/png' : isWebp ? 'image/webp' : null;
    if (!mime || file.type !== mime) throw new PublicError('Photos must be valid JPG, PNG or WebP images.');
    const extension = mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : 'webp';
    // Generate safe attachment names; never trust a user-supplied path or extension.
    attachments.push({ filename: `vehicle-photo-${attachments.length + 1}.${extension}`, content, contentType: mime, contentDisposition: 'attachment' });
  }
  return attachments;
}

const escapeHtml = value => String(value || 'Not supplied').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function enquiryMessage(enquiry, reference, attachments = []) {
  const service = services.find(item => item.slug === enquiry.slug);
  const pricing = pricingForService(service, enquiry.job);
  const rows = [
    ['Reference', reference], ['Service', enquiry.service],
    ...(pricing?.price ? [['Website price', pricing.price]] : []),
    ...(pricing?.priceNote ? [['Pricing information', pricing.priceNote]] : []),
    ...(enquiry.job ? [['Specific job', enquiry.job]] : []),
    ['Name', enquiry.name], ['Email', enquiry.email],
    ['Phone', enquiry.phone], ['Registration', enquiry.registration], ['Vehicle', enquiry.vehicle],
    ['Preferred visit', enquiry.date ? `${enquiry.date} at ${enquiry.time} (Europe/London)` : 'No visit requested'],
    ['Message', enquiry.details || 'No additional message'],
  ];
  return {
    subject: `[Website ${reference}] ${enquiry.service} · ${enquiry.registration}`,
    replyTo: { name: enquiry.name, address: enquiry.email },
    text: `New DC Motors website enquiry\n\n${rows.map(([key, value]) => `${key}: ${value}`).join('\n')}\n\nA preferred time is an enquiry, not a confirmed appointment. Reply to this email to contact the customer.`,
    html: `<div style="font:16px Arial,sans-serif;color:#142734;max-width:680px"><h1 style="color:#008dcb;font-size:26px">New website enquiry</h1><table style="width:100%;border-collapse:collapse">${rows.map(([key, value]) => `<tr><th style="text-align:left;padding:12px;border-bottom:1px solid #e0e7eb;vertical-align:top">${key}</th><td style="padding:12px;border-bottom:1px solid #e0e7eb;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`).join('')}</table><p>A preferred time is an enquiry, not a confirmed appointment. Reply to this email to contact the customer.</p></div>`,
    attachments,
  };
}

export function enquiryReference(now = new Date()) {
  return `DC-${ukToday(now).replaceAll('-', '')}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

// In-process deduplication covers retries and concurrent submits on one server.
// Use a shared store before scaling to multiple instances (documented in README).
const submissions = new Map();
export async function submitOnce(tokenId, send, now = Date.now()) {
  for (const [id, item] of submissions) if (item.until < now) submissions.delete(id);
  if (submissions.has(tokenId)) return submissions.get(tokenId).promise;
  if (submissions.size > 5000) throw new PublicError('The enquiry service is busy. Please try again shortly.', 503, 'BUSY');
  const promise = Promise.resolve().then(send).catch(error => { submissions.delete(tokenId); throw error; });
  submissions.set(tokenId, { promise, until: now + 2 * 60 * 60000 });
  return promise;
}
