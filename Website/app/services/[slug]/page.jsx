import { notFound } from 'next/navigation';
import CustomerWebsite from '../../../components/CustomerWebsite';
import { services } from '../../../lib/services';
import { siteUrl } from '../../../lib/site';

export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }
export const dynamicParams = false;
export async function generateMetadata({ params }) {
  const { slug } = await params; const service = services.find(s => s.slug === slug);
  if (!service) return {};
  return {
    title: service.searchTitle ? { absolute: `${service.searchTitle} in Cheltenham | DC Motors` } : service.title,
    description: service.intro,
    alternates: { canonical: siteUrl(`/services/${slug}/`) },
  };
}
export default async function ServicePage({ params }) {
  const { slug } = await params;
  if (!services.some(s => s.slug === slug)) notFound();
  return <CustomerWebsite serviceSlug={slug} />;
}
