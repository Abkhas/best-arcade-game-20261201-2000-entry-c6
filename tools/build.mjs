// tools/build.mjs — VOIDSLING VII esbuild bundle.
// Bundles main.ts + src/* into dist/voidsling7.js for the browser.

import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'dist'), { recursive: true });

await build({
  entryPoints: [join(root, 'main.ts')],
  bundle: true,
  platform: 'browser',
  format: 'iife',
  outfile: join(root, 'dist', 'voidsling7.js'),
  // The Node branch dynamic-imports node:fs/path/url; those only ever
  // run under node (main() takes the browser branch in a browser), so
  // keep them external instead of failing the browser bundle.
  external: ['node:fs', 'node:path', 'node:url'],
  logLevel: 'info',
});

console.log('build: dist/voidsling7.js');
