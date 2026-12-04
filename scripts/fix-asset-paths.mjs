// Expo exports fonts and icons to assets/node_modules, and some web hosts skip folders with that name.
// Rename the folder and update the links to it. Usage: node scripts/fix-asset-paths.mjs [dist]

import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const from = join(dist, 'assets', 'node_modules');

if (existsSync(from)) {
  renameSync(from, join(dist, 'assets', 'vendor'));
  for (const file of readdirSync(dist, { recursive: true })) {
    if (!/\.(js|html|css)$/.test(file)) continue;
    const path = join(dist, file);
    const text = readFileSync(path, 'utf8');
    const fixed = text.replaceAll('assets/node_modules/', 'assets/vendor/');
    if (fixed !== text) writeFileSync(path, fixed);
  }
}
