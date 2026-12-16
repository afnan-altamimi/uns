/**
 * Validates every place and itinerary file. Run: npm run validate
 * Fails (exit 1) on schema errors, duplicates, invalid coordinates or broken
 * itinerary references. Prints warnings for stale verification dates etc.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parsePlaces, parseItineraries, validatePlaces, validateItineraries, isBuilt } from '../src/lib/places-core';
import { parseGuide, validateGuide } from '../src/lib/guide-core';

const root = new URL('..', import.meta.url).pathname;
const bounds = { minLat: 24.2, maxLat: 24.75, minLng: 39.3, maxLng: 39.95 };

function load(dir: string) {
  const full = join(root, dir);
  return readdirSync(full)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ file: `${dir}/${f}`, data: JSON.parse(readFileSync(join(full, f), 'utf8')) as unknown }));
}

const placeFiles = load('src/data/places');
const { places, errors } = parsePlaces(placeFiles);
for (const f of placeFiles) {
  const id = (f.data as { id?: string }).id;
  if (id && !f.file.endsWith(`/${id}.json`)) errors.push(`${f.file}: file name must match id "${id}"`);
}
// Duplicate and freshness checks apply to what the site builds; drafts and internal places are kept as records.
const issues = validatePlaces(places.filter(isBuilt), bounds);
const itins = parseItineraries(load('src/data/itineraries'));
const published = new Set(places.filter(isBuilt).map((p) => p.id));
issues.push(...validateItineraries(itins.itineraries, published));
errors.push(...itins.errors);
const guide = parseGuide({ outings: load('src/data/outings'), tastes: load('src/data/tastes'), collections: load('src/data/collections'), seasons: load('src/data/seasons') });
errors.push(...guide.errors);
issues.push(...validateGuide(guide, published));

const errs = [...errors, ...issues.filter((i) => i.level === 'error').map((i) => `${i.id}: ${i.message}`)];
const warns = issues.filter((i) => i.level === 'warning');

const pub = places.filter(isBuilt);
const byStatus = pub.reduce<Record<string, number>>((a, p) => ((a[p.verificationStatus] = (a[p.verificationStatus] ?? 0) + 1), a), {});
console.log(`places: ${places.length} (${pub.length} built, ${places.length - pub.length} draft or internal) · itineraries: ${itins.itineraries.length}`);
console.log(`guide: ${guide.outings.length} outings · ${guide.tastes.length} tastes · ${guide.collections.length} collections · ${guide.seasons.length} season(s)`);
console.log(`verification: ${JSON.stringify(byStatus)}`);
const noImg = pub.filter((p) => !p.image).length;
console.log(`images: ${pub.length - noImg} with licensed image, ${noImg} without (brand placeholder used)`);
for (const w of warns) console.warn(`warn  ${w.id}: ${w.message}`);
if (errs.length) {
  for (const e of errs) console.error(`error ${e}`);
  console.error(`\n${errs.length} error(s).`);
  process.exit(1);
}
console.log('data OK');
