import { pricingForService } from './services.js';

export function emailDraft({ form, service, visit, preferred }, recipient = 'info@dcmotorsltd.co.uk') {
  const subject = `Website enquiry: ${service.title} - ${form.registration.toUpperCase()}`;
  const pricing = pricingForService(service, form.job);
  const body = [
    'Hello DC Motors,', '', `Service: ${service.title}`,
    ...(pricing.price ? [`Website price: ${pricing.price}`] : []),
    ...(pricing.priceNote ? [`Pricing information: ${pricing.priceNote}`] : []),
    ...(form.job ? [`Specific job: ${form.job}`] : []),
    `Name: ${form.name}`, `Email: ${form.email}`,
    `Phone: ${form.phone}`, `Registration: ${form.registration.toUpperCase()}`, `Vehicle: ${form.vehicle}`,
    ...(visit ? [`Preferred visit: ${preferred.date} at ${preferred.time} (UK local time)`] : []),
    '', form.details || 'Please contact me about this service.', '',
    'I understand a visit is subject to workshop confirmation.',
  ].join('\n');
  return { subject, body, href: `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
