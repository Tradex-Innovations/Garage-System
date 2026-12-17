import { siteUrl } from '../lib/site';
import { services } from '../lib/services';
export const dynamic = 'force-static';
export default function sitemap() {
  return ['/', '/contact/', '/book/', '/quote/', '/faq/', '/privacy/', ...services.map(s => `/services/${s.slug}/`)].map(path => ({ url: siteUrl(path) }));
}
