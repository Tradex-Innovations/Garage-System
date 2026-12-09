import localFont from 'next/font/local';
import './globals.css';
import './website.css';
import { siteOrigin, siteUrl, indexable } from '../lib/site';
import { withBasePath } from '../lib/hosting';
import ChristmasExperience from '../components/ChristmasExperience';

const figtree = localFont({
  src: './fonts/Figtree.woff2',
  weight: '300 900',
  display: 'swap',
  fallback: ['sans-serif'],
});

export function generateMetadata() {
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: 'DC Motors | MOT, Servicing & Repairs in Cheltenham', template: '%s | DC Motors Cheltenham' },
    description: 'MOT testing, full and major servicing, MOT + service packages, diagnostic checks, clutch replacement and general repairs in Cheltenham. Contact DC Motors.',
    robots: { index: indexable(), follow: indexable() },
    openGraph: { type: 'website', locale: 'en_GB', siteName: 'DC Motors Ltd', images: [{ url: siteUrl('/website/hero-poster.jpg'), width: 1280, height: 720, alt: 'DC Motors automotive care in Cheltenham' }] },
    twitter: { card: 'summary_large_image' },
    icons: { icon: withBasePath('/icon.png') },
  };
}

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0c202d' };
export default function RootLayout({ children }) {
  return (
    <html lang="en-GB" className={figtree.className}>
      <body><ChristmasExperience>{children}</ChristmasExperience></body>
    </html>
  );
}
