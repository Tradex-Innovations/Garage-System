import nodemailer from 'nodemailer';
import { PublicError } from './http.mjs';

export function createEmailSender({ env = process.env, transportFactory = nodemailer.createTransport } = {}) {
  let transport;
  return async function send(message) {
    const keys = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'ENQUIRY_TO'];
    if (!keys.every(k => env[k]) || /[\r\n]/.test(env.MAIL_FROM) || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(env.ENQUIRY_TO)) throw new PublicError('Email enquiries are temporarily unavailable. Please email info@dcmotorsltd.co.uk or call 01242 783053.', 503, 'EMAIL_NOT_CONFIGURED');
    const port = Number(env.SMTP_PORT || 587);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new PublicError('Email enquiries are temporarily unavailable. Please contact the workshop.', 503, 'EMAIL_NOT_CONFIGURED');
    transport ||= transportFactory({
      host: env.SMTP_HOST, port, secure: env.SMTP_SECURE === 'true' || port === 465,
      requireTLS: true,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
      tls: { minVersion: 'TLSv1.2' },
      disableFileAccess: true, disableUrlAccess: true,
    });
    try {
      const result = await transport.sendMail({ ...message, from: env.MAIL_FROM, to: env.ENQUIRY_TO, disableFileAccess: true, disableUrlAccess: true });
      if (!result.accepted?.some(address => String(address).toLowerCase() === env.ENQUIRY_TO.toLowerCase())) throw new Error('RecipientNotAccepted');
      return result.messageId;
    } catch {
      throw new PublicError('Your enquiry could not be sent. Please try again, email info@dcmotorsltd.co.uk or call 01242 783053.', 502, 'EMAIL_DELIVERY_FAILED');
    }
  };
}
