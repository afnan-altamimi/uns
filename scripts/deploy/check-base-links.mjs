// Verify a sub-path build: every root-relative URL in the HTML starts with the
// base and points at a file that exists in dist/. Usage:
//   PUBLIC_BASE_PATH=/uns npx astro build && node scripts/deploy/check-base-links.mjs /uns
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const base = (process.argv[2] ?? '/').replace(/\/?$/, '/');
const dist = 'dist';
const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(html|webmanifest|xml)$/.test(f)) files.push(p);
  }
})(dist);

const bad = new Set();
const missing = new Set();
const re = /(?:href|src|content|data-share|"u")\s*[=:]\s*["']((?:\/|https?:\/\/[^"']*github\.io\/)[^"'#?]*)/g;
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const [, raw] of text.matchAll(re)) {
    if (raw.startsWith('//')) continue;
    const path = raw.replace(/^https?:\/\/[^/]+/, '');
    if (!path.startsWith(base)) { bad.add(`${file}: ${raw}`); continue; }
    const rel = decodeURIComponent(path.slice(base.length));
    const target = join(dist, rel);
    const ok = rel === '' ? existsSync(join(dist, 'index.html'))
      : existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
    // 404.html's canonical/lang links name /404/ itself (pre-existing, harmless).
    if (!ok && !file.endsWith('404.html')) missing.add(`${file}: ${raw}`);
  }
}
console.log(`Checked ${files.length} files against base ${base}`);
for (const b of bad) console.log('OUTSIDE BASE', b);
for (const m of missing) console.log('MISSING', m);
process.exit(bad.size || missing.size ? 1 : 0);
