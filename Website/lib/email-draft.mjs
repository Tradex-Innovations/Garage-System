export function emailDraft({ form, service, visit, preferred }, recipient = 'info@dcmotorsltd.co.uk') {
  const subject = `Website enquiry: ${service.title} - ${form.registration.toUpperCase()}`;
  const body = [
    'Hello DC Motors,', '', `Service: ${service.title}`,
    ...(service.price ? [`Website price: ${service.price}`] : []),
    ...(service.priceNote ? [`Pricing information: ${service.priceNote}`] : []),
    ...(form.job ? [`Specific job: ${form.job}`] : []),
    `Name: ${form.name}`, `Email: ${form.email}`,
    `Phone: ${form.phone}`, `Registration: ${form.registration.toUpperCase()}`, `Vehicle: ${form.vehicle}`,
    ...(visit ? [`Preferred visit: ${preferred.date} at ${preferred.time} (UK local time)`] : []),
    '', form.details || 'Please contact me about this service.', '',
    'I understand a visit is subject to workshop confirmation.',
  ].join('\n');
  return { subject, body, href: `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
