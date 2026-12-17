import Link from 'next/link';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { Footer, Header } from '../../components/Chrome';
import { services } from '../../lib/services';
import { site, siteUrl } from '../../lib/site';

export const metadata = {
  title: 'MOT and Car Servicing FAQ',
  description: 'Find out what an MOT costs in Cheltenham, how to get a car service quote, and how to book an MOT and service together at DC Motors.',
  alternates: { canonical: siteUrl('/faq/') },
};

const mot = services.find(service => service.slug === 'mot');
const motPackage = services.find(service => service.slug === 'mot-service-package');

const topics = [
  {
    id: 'mot-faq',
    title: 'MOT testing in Cheltenham',
    questions: [
      ['How much does an MOT cost at DC Motors?', <>A standalone MOT costs {mot.price}. {mot.priceNote} See <Link href="/services/mot/">MOT testing in Cheltenham</Link> to request a visit.</>],
      ['How do I book an MOT in Cheltenham?', <>Use the <Link href="/book/?service=mot">MOT appointment form</Link> to send your vehicle registration and preferred visit date. We’ll get in touch to confirm a time at our Neptune Business Park workshop.</>],
      ['How early can I get my MOT done?', <>You can usually take your MOT up to one month less one day before it expires and keep your renewal date. For example, if it expires on 20 June, you can take the test from 21 May. Check the <a href="https://www.gov.uk/getting-an-mot#earliest-date-you-can-get-an-mot">GOV.UK guidance on MOT dates</a>, including the rules for cars last tested in Northern Ireland.</>],
      ['What happens if my car fails its MOT?', 'We’ll explain the findings and discuss any repairs with you. You can request a quote before agreeing to the work.'],
    ],
  },
  {
    id: 'servicing-faq',
    title: 'Car servicing in Cheltenham',
    questions: [
      ['What’s included in a full car service?', <>Our <Link href="/services/full-service/">full car service</Link> covers routine maintenance suited to your vehicle and mileage. The workshop will confirm the checks and work included for your car before your visit.</>],
      ['How do I get a price for a car service?', <>Send your registration and mileage using the <Link href="/book/?service=full-service">full-service enquiry form</Link>. We’ll confirm the recommended work and the price for your vehicle.</>],
      ['What’s the difference between a full service and a major service?', <>A full service covers routine maintenance. For a <Link href="/services/major-service/">major service</Link>, we review your mileage and service history against your vehicle’s schedule to confirm which additional maintenance is due.</>],
    ],
  },
  {
    id: 'mot-service-faq',
    title: 'MOT and service packages',
    questions: [
      ['Can I arrange my MOT and service together?', <>Yes. You can book an MOT and a full or major service in one visit to our Cheltenham garage. Use the <Link href="/services/mot-service-package/">MOT and service package</Link> page to request a date, and tell us when your MOT is due.</>],
      ['How much does an MOT and service cost together?', <>Our combined package is priced {motPackage.price.toLowerCase()}. {motPackage.priceNote} We’ll confirm the total for your vehicle before the visit.</>],
      ['Can I get a package quote if I’m unsure which service I need?', <>Yes. Send your vehicle registration, mileage and any service history you have with your <Link href="/book/?service=mot-service-package">MOT and service enquiry</Link>. We’ll help you choose a service and confirm the combined price.</>],
    ],
  },
  {
    id: 'workshop-faq',
    title: 'Booking and visiting',
    questions: [
      ['Is my appointment confirmed when I submit a request?', 'Send us your vehicle details and a preferred visit date. Your appointment is confirmed once the workshop contacts you and agrees a time with you.'],
      ['Can I get a quote before bringing my car in?', 'Yes. Choose the service you need and describe the work or symptoms. Photos can help explain your enquiry. Some work may require an inspection before a final price can be agreed.'],
      ['Can I pay my invoice online?', 'Use View & pay invoice to open the DC Motors billing website and pay your invoice.'],
      ['Where are you and when are you open?', <>Find us at {site.address}. Our regular hours are Monday to Friday, 9am–6pm and Saturday, 9:30am–3pm. We’re closed on Sunday.</>],
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="dc-site">
      <Header faqActive />
      <main id="main" className="dc-container dc-section dc-faq">
        <div className="dc-faq-intro">
          <h1>Frequently asked questions</h1>
          <p>Find MOT prices, car servicing options and booking details for our Cheltenham workshop.</p>
          <a href={site.whatsapp} target="_blank" rel="noreferrer" className="dc-btn dc-faq-whatsapp">
            <MessageCircle size={18} aria-hidden="true" />Chat with us on WhatsApp
          </a>
        </div>
        <div>
          {topics.map(({ id, title, questions }) => (
            <section key={id} className="dc-faq-topic" aria-labelledby={id}>
              <h2 id={id}>{title}</h2>
              <div className="dc-questions">
                {questions.map(([question, answer]) => (
                  <details key={question}>
                    <summary>{question}<ChevronDown size={18} aria-hidden="true" /></summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
