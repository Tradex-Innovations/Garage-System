import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { SMTPServer } from 'smtp-server';
import nodemailer from 'nodemailer';
import { createEmailSender } from '../lib/mail.mjs';
import { enquiryMessage } from '../lib/enquiry.mjs';

test('real SMTP delivery negotiates TLS and carries reply-to, message and photo bytes', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'dc-mail-test-'));
  let server;
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-keyout', path.join(dir, 'key.pem'), '-out', path.join(dir, 'cert.pem'), '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1'], { stdio: 'ignore' });
    const cert = await readFile(path.join(dir, 'cert.pem')), key = await readFile(path.join(dir, 'key.pem'));
    let raw, secured;
    server = new SMTPServer({
      secure: false, key, cert,
      onAuth(auth, session, callback) { callback(null, { user: auth.username }); },
      onData(stream, session, callback) {
        const chunks = []; secured = session.secure;
        stream.on('data', chunk => chunks.push(chunk));
        stream.on('end', () => { raw = Buffer.concat(chunks).toString(); callback(); });
      },
    });
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const env = { SMTP_HOST: '127.0.0.1', SMTP_PORT: String(server.server.address().port), SMTP_USER: 'local-test', SMTP_PASS: 'local-test-only', MAIL_FROM: 'Website <website@example.com>', ENQUIRY_TO: 'workshop@example.com' };
    const send = createEmailSender({ env, transportFactory: options => nodemailer.createTransport({ ...options, tls: { ...options.tls, ca: cert } }) });
    const message = enquiryMessage({ service: 'Vehicle wrapping', name: 'Fictional Test Customer', email: 'customer@example.com', phone: '07700900123', registration: 'AB12CDE', vehicle: 'Ford Focus', details: 'A blue wrap', date: '', motPrep: false }, 'DC-LOCAL-ONLY', [{ filename: 'vehicle-photo-1.png', content: Buffer.from('local-photo-fixture'), contentType: 'image/png' }]);
    await send(message);
    assert.equal(secured, true);
    assert.match(raw, /To: workshop@example.com/); assert.match(raw, /Reply-To: Fictional Test Customer <customer@example.com>/);
    assert.match(raw, /DC-LOCAL-ONLY/); assert.match(raw, /filename=vehicle-photo-1.png/);
    assert.ok(raw.includes(Buffer.from('local-photo-fixture').toString('base64')));
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  }
});
