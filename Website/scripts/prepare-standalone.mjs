import { cp, mkdir, readdir, rm } from 'node:fs/promises';
await mkdir('.next/standalone/.next', { recursive: true });
await cp('public', '.next/standalone/public', { recursive: true });
await cp('.next/static', '.next/standalone/.next/static', { recursive: true });
for (const file of await readdir('.next/standalone')) {
  if (file === '.env' || file.startsWith('.env.')) await rm(`.next/standalone/${file}`, { force: true });
}
console.log('Standalone server assets prepared.');
