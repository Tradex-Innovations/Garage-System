import CustomerWebsite from '../components/CustomerWebsite';
import { siteUrl, site } from '../lib/site';

import { services } from '../lib/services';
import { christmasHours } from '../lib/dates.mjs';

import { publicServices } from '../lib/services';


export const metadata = { alternates: { canonical: siteUrl('/') } };
export default function HomePage() {
  const schema = {
    '@context': 'https://schema.org', '@type': 'AutoRepair', name: site.name,
    url: siteUrl('/'), image: siteUrl('/dc-motors-logo.png'), telephone: site.telephone, email: site.email,
    address: { '@type': 'PostalAddress', streetAddress: 'Unit 02, Neptune Business Park', addressLocality: 'Cheltenham', postalCode: 'GL51 9FB', addressCountry: 'GB' },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:30', closes: '15:00' },
    ],

    specialOpeningHoursSpecification: Object.entries(christmasHours).map(([date, hours]) => ({
      '@type': 'OpeningHoursSpecification', validFrom: date, validThrough: date,
      opens: hours?.opens ?? '00:00', closes: hours?.closes ?? '00:00',
    })),
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Workshop services', itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, url: siteUrl(`/services/${s.slug}/`) } })) },

    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Workshop services', itemListElement: publicServices.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, url: siteUrl(`/services/${s.slug}/`) } })) },

  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} /><CustomerWebsite /></>;
}
