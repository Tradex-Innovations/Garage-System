// The customer's current public service catalogue. Forms and service pages share it.
const serviceJobs = {
  mot: ['MOT test', 'Repairs after an MOT failure'],
  'full-service': ['Full service', 'Interim service', 'Oil and filter change'],
  'mot-service-package': ['MOT + full service', 'MOT + major service'],
  'diagnostic-check': ['Warning light', 'Car won’t start', 'Electrical fault'],
  'clutch-replacement': ['Clutch assessment', 'Clutch replacement', 'Flywheel check'],
  'general-repairs': ['Steering and suspension', 'Exhaust', 'Timing belt or chain'],
};

export function jobsForService(slug) {
  if (slug === 'brake-repairs') return brakeJobs.map(job => job.title);
  return Object.hasOwn(serviceJobs, slug) ? serviceJobs[slug] : [];
}

export function pricingForService(service, job) {
  return service?.slug === 'brake-repairs'
    ? brakeJobs.find(item => item.title === job) || service
    : service;
}

export const services = [
  { slug: 'mot', title: 'MOT testing', searchTitle: 'MOT Testing', price: '£54.85', priceNote: '£34.99 when booked with a full or major service.', short: 'MOT', icon: 'ClipboardCheck', tag: 'ROAD READY', summary: 'We carry out your MOT test and explain any issues it finds.', intro: 'Request an MOT test at our Cheltenham garage. Send us your vehicle details and preferred date, and we’ll confirm your appointment.', includes: ['MOT test enquiries', 'A visit time agreed with the workshop', 'Advice on the next steps after your test'], type: 'MOT booking', service: 'MOT testing', action: 'Request an MOT', image: 'services/mot-illustration.webp' },
  { slug: 'full-service', title: 'Full service', searchTitle: 'Full Car Service', short: 'Full service', icon: 'Gauge', tag: 'KEEP IT RUNNING', summary: 'We carry out routine maintenance suited to your vehicle and mileage.', intro: 'Book a full car service at DC Motors in Cheltenham. Share your registration and mileage so we can confirm the work your car needs and give you a price.', includes: ['Full vehicle service enquiries', 'Maintenance discussed for your vehicle', 'Work and pricing agreed before your visit'], type: 'Service booking', service: 'Full service', action: 'Request a full service', priceAction: 'Ask for a full service price', image: 'services/full-service-illustration.webp' },
  { slug: 'major-service', title: 'Major service', searchTitle: 'Major Car Service', short: 'Major service', icon: 'Settings2', tag: 'A CLOSER LOOK', summary: 'We review your service history and carry out the maintenance your vehicle is due for.', intro: 'Arrange a major car service at our Cheltenham workshop. Share your mileage and service history so we can confirm what’s due and give you a quote.', includes: ['A review of your mileage and service history', 'Oil, filters and other scheduled maintenance checked against your vehicle’s service schedule', 'A list of the work and a price agreed before the visit'], type: 'Service booking', service: 'Major service', action: 'Request a major service', priceAction: 'Ask for a major service price', image: 'services/major-service-illustration.webp' },
  { slug: 'mot-service-package', title: 'MOT + service package', searchTitle: 'MOT & Car Service', price: 'From £178.50', priceNote: 'MOT component: £34.99 with a full or major service.', short: 'MOT & service', icon: 'CalendarCheck', tag: 'ONE VISIT', summary: 'We carry out your MOT and service in one workshop visit.', intro: 'Book your MOT and full or major car service in one visit to our Cheltenham garage. Tell us when your MOT is due and we’ll help you arrange both.', includes: ['£34.99 MOT when booked with a full or major service', 'A service and total price confirmed for your vehicle', 'One agreed workshop visit'], type: 'Service booking', service: 'MOT + service package', action: 'Request MOT + service', image: 'services/mot-service-package-illustration.webp' },
  { slug: 'diagnostic-check', title: 'Diagnostic check', price: '£50.00', short: 'Diagnostics', icon: 'ScanLine', tag: 'FIND THE FAULT', summary: 'We investigate warning lights and other faults and explain what we find.', intro: 'A warning light or an unfamiliar problem? Tell us what you have noticed and request a diagnostic check to help identify the next step.', includes: ['Warning light and fault enquiries', 'A diagnostic check arranged with the team', 'Findings discussed before further work'], type: 'Repair estimate', service: 'Diagnostic check', requiresDetails: true, action: 'Request a diagnostic check', image: 'services/diagnostic-check-illustration.webp' },
  { slug: 'clutch-replacement', title: 'Clutch replacement', short: 'Clutch replacement', icon: 'Cog', tag: 'SMOOTHER JOURNEYS', summary: 'We assess your clutch and agree the replacement parts and labour with you.', intro: 'If your clutch is slipping or difficult to operate, tell us about the symptoms. We will discuss an assessment and provide a replacement quotation for your vehicle.', includes: ['Clutch assessment enquiries', 'Vehicle-specific replacement quotations', 'Parts and work agreed with you'], type: 'Repair estimate', service: 'Clutch replacement', requiresDetails: true, action: 'Get a clutch quote', image: 'services/clutch-replacement-illustration.webp' },
  { slug: 'general-repairs', title: 'General repairs', price: 'Get an estimate', priceNote: 'Labour £83/hour. Visual inspection is free; investigation work may be charged.', short: 'Repairs', icon: 'Wrench', tag: 'BACK ON THE ROAD', summary: 'We assess the fault and give you an estimate before starting repairs.', intro: 'Something does not feel right? Describe the fault and our workshop will help you work out the next step, with an estimate before agreed repairs begin.', includes: ['Visual inspection at no charge', 'Investigations may incur labour charges at £83/hour', 'An estimate before agreed repairs'], type: 'Repair estimate', service: 'General repairs', requiresDetails: true, action: 'Get a repair quote', image: 'services/general-repairs-illustration.webp' },
  {
    slug: 'pre-mot', title: 'Pre-MOT check', price: '£50.00', short: 'Pre-MOT',
    icon: 'ClipboardCheck', tag: 'BEFORE YOUR TEST',
    summary: 'Check your vehicle before its MOT and discuss any work it may need.',
    intro: 'Arrange a pre-MOT check before your test. We will discuss the findings and any recommended repairs with you. The MOT test is a separate service.',
    includes: ['A check before your MOT', 'Findings explained by the workshop', 'Any repairs quoted separately'],
    type: 'MOT booking', service: 'Pre-MOT check', action: 'Request a pre-MOT check',
    image: 'services/pre-mot-illustration.webp',
  },
  {
    slug: 'brake-repairs', title: 'Brake repairs', short: 'Brake repairs',
    icon: 'CircleDot', tag: 'BRAKING CARE',
    summary: 'Front and rear brake pads and discs, plus brake fluid replacement.',
    intro: 'Choose the brake work you need, or tell us what you’ve noticed. We’ll confirm the work and price for your vehicle.',
    includes: ['Brake parts and fluid checked against your vehicle’s specification', 'Work and price agreed before repairs begin'],
    type: 'Repair estimate', service: 'Brake repairs', action: 'Ask about brake repairs',
    image: 'services/brake-repairs-illustration.webp',
  },
  {
    parentSlug: 'brake-repairs',
    slug: 'brake-fluid-replacement', title: 'Brake fluid replacement', price: '£85.00', short: 'Brake fluid',
    icon: 'Droplets', tag: 'BRAKING CARE',
    summary: 'Arrange a brake-fluid change suited to your vehicle’s maintenance schedule.',
    intro: 'Request a brake-fluid replacement. Share your registration and service history so the workshop can confirm the work and your preferred visit.',
    includes: ['Brake-fluid replacement enquiries', 'Fluid specification checked for your vehicle', 'A visit agreed with the workshop'],
    type: 'Service booking', service: 'Brake fluid replacement', action: 'Request a brake-fluid change',
    image: 'services/full-service-illustration.webp',
  },
  {
    slug: 'winter-health-check', title: 'Winter health check', price: '£50.00', short: 'Winter check',
    icon: 'Snowflake', tag: 'READY FOR WINTER',
    summary: 'Arrange a vehicle health check ahead of colder weather.',
    intro: 'Book a winter health check and discuss any concerns before colder weather arrives. The team will explain the findings and quote for any additional work.',
    includes: ['A winter vehicle health check', 'Findings and recommendations explained', 'Additional work quoted separately'],
    type: 'Service booking', service: 'Winter health check', action: 'Request a winter check',
    image: 'services/winter-health-check-illustration.webp',
  },
  ...[
    ['front-brakes-discs-pads', 'Front brakes (discs & pads)', '£195.60', 'Front discs & pads', 'front brake discs and pads'],
    ['front-brake-pads', 'Front brakes (pads)', '£106.80', 'Front pads', 'front brake pads'],
    ['rear-brakes-discs-pads', 'Rear brakes (discs & pads)', '£286.41', 'Rear discs & pads', 'rear brake discs and pads'],
    ['rear-brake-pads', 'Rear brakes (pads)', '£106.80', 'Rear pads', 'rear brake pads'],
  ].map(([slug, title, price, short, work]) => ({
    parentSlug: 'brake-repairs',
    slug, title, price: `From ${price}`, priceNote: 'Final price confirmed for your vehicle.', short,
    icon: 'CircleDot', tag: 'BRAKE REPLACEMENT',
    summary: `Request replacement ${work}, with a quote for your vehicle.`,
    intro: `Tell us your vehicle details to arrange replacement ${work}. The workshop will confirm the parts, total price and visit before work begins.`,
    includes: [`Replacement ${work}`, 'Vehicle-specific parts and pricing confirmed', 'Work agreed before the repair'],
    type: 'Repair estimate', service: title, action: 'Request a brake quote',
    image: 'services/general-repairs-illustration.webp',
  })),
];

export const publicServices = services.filter(service => !service.parentSlug);
export const brakeJobs = services.filter(service => service.parentSlug === 'brake-repairs');
