import EnquiryPage from '../../components/EnquiryPage';
import { siteUrl } from '../../lib/site';

export const metadata = { title: 'Book a workshop visit', description: 'Request a visit to DC Motors in Cheltenham. Send your vehicle details and preferred date directly to the workshop.', alternates: { canonical: siteUrl('/book/') } };
export default function BookPage() {
  return <EnquiryPage title="Let’s book your next visit." intro="Tell us what your car needs. We’ll get in touch to confirm the details." initialService="full-service" readBookingQuery />;
}
