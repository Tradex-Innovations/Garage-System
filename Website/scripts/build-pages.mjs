import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { services } from '../lib/services.js';
import { spawnSync } from 'node:child_process';

const root = process.cwd(), build = path.join(root, '.pages-build');
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Garage-System';
if (!/^\/[A-Za-z0-9_/-]*$/.test(base) && base !== '') throw new Error('Invalid GitHub Pages base path');
const origin = new URL(process.env.PAGES_SITE_ORIGIN || 'https://tradex-innovations.github.io').origin;
await rm(build, { recursive: true, force: true }); await mkdir(build, { recursive: true });
for (const name of ['app', 'components', 'lib', 'public', 'next.config.mjs', 'package.json']) {
  await cp(path.join(root, name), path.join(build, name), { recursive: true, filter: src => !src.startsWith(path.join(root, 'app', 'api')) });
}
const result = spawnSync(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build'], {
  cwd: build, stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'production', NEXT_PUBLIC_SITE_MODE: 'github-pages', NEXT_PUBLIC_BASE_PATH: base, SITE_URL: origin, SITE_INDEXABLE: 'false', NEXT_TELEMETRY_DISABLED: '1' },
});
if (result.status !== 0) process.exit(result.status || 1);
await rm(path.join(root, 'out'), { recursive: true, force: true });
await cp(path.join(build, 'out'), path.join(root, 'out'), { recursive: true });
await writeFile(path.join(root, 'out', '.nojekyll'), '');
function redirect(target) { return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"><link rel="canonical" href="${origin}${target}"><title>DC Motors</title></head><body><a href="${target}">Open DC Motors website</a></body></html>`; }
await writeFile(path.join(root, 'out', 'website', 'index.html'), redirect(`${base}/`));
for (const { slug } of services) {
  const folder = path.join(root, 'out', 'website', 'services', slug); await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, 'index.html'), redirect(`${base}/services/${slug}/`));
}
// Keep old inbound URLs useful without advertising withdrawn services.
for (const [slug, target] of Object.entries({ servicing: 'services/full-service/', repairs: 'services/general-repairs/', wrapping: '#services', branding: '#services' })) {
  for (const prefix of ['services', 'website/services']) {
    const folder = path.join(root, 'out', prefix, slug); await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, 'index.html'), redirect(`${base}/${target}`));
  }
}
console.log(`GitHub Pages export ready: ${origin}${base}/`);
