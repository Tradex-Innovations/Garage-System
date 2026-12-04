const isDevelopment = process.env.NODE_ENV === 'development';
const staticExport = process.env.NEXT_PUBLIC_SITE_MODE === 'github-pages';
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy', value: `default-src 'self'; script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src https://www.google.com/maps/embed; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` },
];
export default {
  output: staticExport ? 'export' : 'standalone',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  ...(!staticExport && { async headers() { return [{ source: '/:path*', headers: securityHeaders }]; } }),
};
