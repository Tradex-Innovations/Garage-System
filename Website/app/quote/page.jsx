import EnquiryPage from '../../components/EnquiryPage';
import { siteUrl } from '../../lib/site';
export const metadata = { title: 'Request a quote', description: 'Request a diagnostic check, clutch replacement or general repair quote from DC Motors. Tell us about your vehicle and the work it needs.', alternates: { canonical: siteUrl('/quote/') } };
export default function QuotePage() { return <EnquiryPage title="Let’s talk about your repair." intro="Tell us about your vehicle and the work you have in mind for a tailored quotation." initialService="general-repairs" />; }
