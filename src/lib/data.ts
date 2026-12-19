/**
 * Astro-side data access. Reads every JSON file under src/data/places and
 * src/data/itineraries at build time; nothing in the UI lists places by hand.
 */
import { parsePlaces, parseItineraries, enrich, type EnrichedPlace, type WalkInfo } from './places-core';
import { parseGuide, validateGuide, discoverType } from './guide-core';
import { PRIMARY_PROPERTY } from '../config/site';
import { visualOf } from './photos';
import { withBase } from './base';
import walking from '../data/generated/walking.json';
import curated from '../data/curated.json';

/** Map type of a place: its approved Discover group, 'service', or 'other' (supporting places kept on the map). */
const MAP_GROUP = new Map<string, string>(curated.groups.flatMap((g) => g.items.map((id) => [id, g.id] as const)));
export const mapType = (p: { id: string; category: string }) => MAP_GROUP.get(p.id) ?? (discoverType(p.category) === 'service' ? 'service' : 'other');

const placeFiles = import.meta.glob('../data/places/*.json', { eager: true, import: 'default' });
const itinFiles = import.meta.glob('../data/itineraries/*.json', { eager: true, import: 'default' });

const parsed = parsePlaces(Object.entries(placeFiles).map(([file, data]) => ({ file, data })));
if (parsed.errors.length) throw new Error(`Invalid place data:\n${parsed.errors.join('\n')}`);

export const PLACES: EnrichedPlace[] = enrich(parsed.places, PRIMARY_PROPERTY, (walking as { routes: Record<string, WalkInfo> }).routes);
export const PLACE_BY_ID = new Map(PLACES.map((p) => [p.id, p]));

const it = parseItineraries(Object.entries(itinFiles).map(([file, data]) => ({ file, data })));
if (it.errors.length) throw new Error(`Invalid itinerary data:\n${it.errors.join('\n')}`);
export const ITINERARIES = it.itineraries;

const files = (g: Record<string, unknown>) => Object.entries(g).map(([file, data]) => ({ file, data }));
const guide = parseGuide({
  outings: files(import.meta.glob('../data/outings/*.json', { eager: true, import: 'default' })),
  tastes: files(import.meta.glob('../data/tastes/*.json', { eager: true, import: 'default' })),
  collections: files(import.meta.glob('../data/collections/*.json', { eager: true, import: 'default' })),
  seasons: files(import.meta.glob('../data/seasons/*.json', { eager: true, import: 'default' })),
});
const guideIssues = validateGuide(guide, new Set(PLACES.map((p) => p.id))).filter((i) => i.level === 'error');
if (guide.errors.length || guideIssues.length) throw new Error(`Invalid guide data:\n${[...guide.errors, ...guideIssues.map((i) => `${i.id}: ${i.message}`)].join('\n')}`);
export const OUTINGS = guide.outings;
export const TASTES = guide.tastes;
export const COLLECTIONS = guide.collections;
export const SEASON = guide.seasons[0];
export const OUTING_BY_ID = new Map(OUTINGS.map((o) => [o.id, o]));
export const TASTE_BY_ID = new Map(TASTES.map((t) => [t.id, t]));
/** Places promoted in Discover (the rest are on the map and in search only). */
export const DISCOVER_PLACES = PLACES.filter(
  (p) => p.layer === 'discover' && discoverType(p.category) !== 'service' && p.verificationStatus !== 'needs-verification' && p.operationalStatus !== 'temporarily-closed',
);
/** Outings each place belongs to. */
export const OUTINGS_FOR = (id: string) => OUTINGS.filter((o) => o.stops.some((s) => s.place === id));

export const byGroup = (g: string) => PLACES.filter((p) => p.group === g);
export const byCategory = (...c: string[]) => PLACES.filter((p) => c.includes(p.category));
export const featured = () => PLACES.filter((p) => p.featured);

/** Compact payload for client-side map/list/search. */
export function clientPayload(places: EnrichedPlace[] = PLACES) {
  return places.map((p) => ({
    id: p.id,
    n: p.name,
    c: p.category,
    g: p.group,
    lat: p.lat,
    lng: p.lng,
    d: Math.round(p.distanceM),
    w: p.walk ? [Math.round(p.walk.meters), Math.round(p.walk.minutes)] : null,
    s: p.summary,
    h: p.haystack,
    f: p.featured ? 1 : 0,
    fam: p.familyFriendly ?? null,
    pr: p.priceRange ?? null,
    set: p.setting ?? null,
    img: (() => {
      const ph = visualOf(p.id);
      return ph ? [withBase(`${ph.base}-480.webp`), withBase(`${ph.base}-960.webp`)] as [string, string] : null;
    })(),
    t: mapType(p),
    wh: p.when,
    cl: p.operationalStatus === 'temporarily-closed' ? 1 : 0,
    pa: p.pinPrecision === 'area' ? 1 : 0,
  }));
}
export type ClientPlace = ReturnType<typeof clientPayload>[number];
