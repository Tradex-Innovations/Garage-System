import { siteUrl, indexable } from '../lib/site';
import { basePath } from '../lib/hosting';
export const dynamic = 'force-static';
export default function robots() {
  return { rules: { userAgent: '*', ...(indexable() ? { allow: `${basePath}/`, disallow: [`${basePath}/api/`] } : { disallow: '/' }) }, sitemap: siteUrl('/sitemap.xml') };
}
