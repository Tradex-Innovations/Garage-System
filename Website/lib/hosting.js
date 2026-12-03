export const staticHosting = process.env.NEXT_PUBLIC_SITE_MODE === 'github-pages';
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const withBasePath = path => `${basePath}${path}`;
