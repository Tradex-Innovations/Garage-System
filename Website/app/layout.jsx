import './globals.css';
import './website.css';
import { siteOrigin, siteUrl, indexable } from '../lib/site';
import { withBasePath } from '../lib/hosting';

export function generateMetadata() {
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: 'DC Motors | Servicing, MOT & Vehicle Wrapping in Cheltenham', template: '%s | DC Motors Cheltenham' },
    description: 'Vehicle servicing, MOT preparation, mechanical repairs, colour-change wraps and fleet branding in Cheltenham. Check your MOT and contact DC Motors.',
    robots: { index: indexable(), follow: indexable() },
    openGraph: { type: 'website', locale: 'en_GB', siteName: 'DC Motors Ltd', images: [{ url: siteUrl('/website/hero.jpg'), width: 1600, height: 1067, alt: 'DC Motors automotive care in Cheltenham' }] },
    twitter: { card: 'summary_large_image' },
    icons: { icon: withBasePath('/icon.png') },
  };
}

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0c202d' };
export default function RootLayout({ children }) {
  return <html lang="en-GB"><body>{children}</body></html>;
}
