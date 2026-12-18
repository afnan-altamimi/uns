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
// Licensed photos (scripts/images/build.py): each must have a credit, licence and source page.
const photos = JSON.parse(readFileSync(join(root, 'src/data/generated/images.json'), 'utf8')) as Record<string, { credit?: string; license?: string; sourcePage?: string; alt?: { ar?: string; en?: string }; illustrative?: boolean; caption?: { ar?: string; en?: string } }>;
for (const [id, ph] of Object.entries(photos)) {
  if (!ph.credit || !ph.license || !ph.sourcePage || !ph.alt?.ar || !ph.alt?.en) { console.error(`error ${id}: photo lacks credit, licence, source or alt`); process.exitCode = 1; }
  // Illustrations (what a place serves, not the place) are labelled and captioned on screen.
  const ill = /^(dish|farm)-/.test(id);
  if (ill && (!ph.illustrative || !ph.caption?.ar || !ph.caption?.en)) { console.error(`error ${id}: illustration must be marked illustrative with a caption`); process.exitCode = 1; }
  if (!ill && ph.illustrative) { console.error(`error ${id}: only dish-/farm- ids may be illustrations`); process.exitCode = 1; }
  if (!ill && !id.startsWith('city-') && !places.some((p) => p.id === id)) { console.error(`error ${id}: photo for an unknown place`); process.exitCode = 1; }
}
const noImg = pub.filter((p) => !photos[p.id]).length;
console.log(`photos: ${pub.length - noImg} places with a licensed photo, ${noImg} without (typographic tile used)`);
for (const w of warns) console.warn(`warn  ${w.id}: ${w.message}`);
if (errs.length) {
  for (const e of errs) console.error(`error ${e}`);
  console.error(`\n${errs.length} error(s).`);
  process.exit(1);
}
console.log('data OK');
