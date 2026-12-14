import { Header, Footer } from './Chrome';
import EnquiryForm from './EnquiryForm';
import { Clock3, Mail, MapPin, Phone } from 'lucide-react';
import { site } from '../lib/site';
import { ChristmasHours } from './ChristmasHours';

export default function EnquiryPage({ title, intro, initialService, initialRegistration, readBookingQuery = false }) {
  return <div className="dc-site"><Header /><main id="main" className="dc-container dc-enquiry-page"><div className="dc-enquiry-intro"><h1>{title}</h1><p>{intro}</p><div className="dc-contact-card"><h2>Talk to the workshop.</h2><a href={`tel:${site.telephone}`}><Phone />{site.phone}</a><a href={`mailto:${site.email}`}><Mail />{site.email}</a><p><MapPin />{site.address}</p><p><Clock3 />Mon–Fri 9:00am–6pm<br />Saturday 9:30am–3pm<br />Sunday closed</p></div><ChristmasHours /></div><section className="dc-enquiry-panel" aria-label="Send an enquiry"><EnquiryForm initialService={initialService} initialRegistration={initialRegistration} readBookingQuery={readBookingQuery} /></section></main><Footer /></div>;
}
