import test from 'node:test';
import assert from 'node:assert/strict';
import { emailDraft } from '../lib/email-draft.mjs';
test('email draft encodes customer content as body data without injecting headers', () => {
  const draft = emailDraft({ form: { name: 'Test & Customer', email: 'test@example.com', phone: '07700900123', registration: 'ab12cde', vehicle: 'Ford Focus', details: 'Blue wrap\nBcc: not-a-header@example.com', motPrep: true }, service: { title: 'MOT & preparation' }, visit: true, preferred: { date: '2026-12-10', time: '10:30' } });
  const parsed = new URL(draft.href);
  assert.equal(parsed.pathname, 'info@dcmotorsltd.co.uk');
  assert.equal(parsed.searchParams.get('subject'), 'Website enquiry: MOT & preparation - AB12CDE');
  assert.equal(parsed.searchParams.get('body'), draft.body); assert.equal(parsed.searchParams.has('bcc'), false);
  assert.ok(draft.body.includes('2026-12-10 at 10:30')); assert.ok(draft.body.includes('MOT preparation check requested.'));
});
