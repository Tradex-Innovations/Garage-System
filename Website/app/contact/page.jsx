import EnquiryPage from '../../components/EnquiryPage';
import { siteUrl } from '../../lib/site';
export const metadata = { title: 'Contact the workshop', description: 'Contact DC Motors in Cheltenham by email, phone or WhatsApp. Unit 02, Neptune Business Park, GL51 9FB.', alternates: { canonical: siteUrl('/contact/') } };
export default function ContactPage() { return <EnquiryPage title="Let’s talk cars." intro="A question, a repair or a new look. Send your enquiry directly to the team." />; }
