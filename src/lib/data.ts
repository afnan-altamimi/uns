/**
 * Astro-side data access. Reads every JSON file under src/data/places and
 * src/data/itineraries at build time; nothing in the UI lists places by hand.
 */
import { parsePlaces, parseItineraries, enrich, type EnrichedPlace, type WalkInfo } from './places-core';
import { PRIMARY_PROPERTY } from '../config/site';
import walking from '../data/generated/walking.json';

const placeFiles = import.meta.glob('../data/places/*.json', { eager: true, import: 'default' });
const itinFiles = import.meta.glob('../data/itineraries/*.json', { eager: true, import: 'default' });

const parsed = parsePlaces(Object.entries(placeFiles).map(([file, data]) => ({ file, data })));
if (parsed.errors.length) throw new Error(`Invalid place data:\n${parsed.errors.join('\n')}`);

export const PLACES: EnrichedPlace[] = enrich(parsed.places, PRIMARY_PROPERTY, (walking as { routes: Record<string, WalkInfo> }).routes);
export const PLACE_BY_ID = new Map(PLACES.map((p) => [p.id, p]));

const it = parseItineraries(Object.entries(itinFiles).map(([file, data]) => ({ file, data })));
if (it.errors.length) throw new Error(`Invalid itinerary data:\n${it.errors.join('\n')}`);
export const ITINERARIES = it.itineraries;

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
    img: p.image ? p.image.src : null,
  }));
}
export type ClientPlace = ReturnType<typeof clientPayload>[number];
