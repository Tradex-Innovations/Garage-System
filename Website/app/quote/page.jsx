import EnquiryPage from '../../components/EnquiryPage';
import { siteUrl } from '../../lib/site';
export const metadata = { title: 'Request a quote', description: 'Request a repair, vehicle wrapping or fleet branding quote from DC Motors. Attach photos and tell us about your project.', alternates: { canonical: siteUrl('/quote/') } };
export default function QuotePage() { return <EnquiryPage title="Your vision. Let’s make it happen." intro="Tell us about your vehicle and the work you have in mind for a tailored quotation." initialService="wrapping" />; }
