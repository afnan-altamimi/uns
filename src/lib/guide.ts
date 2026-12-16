/** Build-time helpers that turn guide data into Discover entries. */
import { PLACES, PLACE_BY_ID, OUTINGS, TASTES, COLLECTIONS, DISCOVER_PLACES } from './data';
import { discoverType, type DiscoverType } from './guide-core';
import { haversine } from './geo';
import { normalize } from './search';
import type { EnrichedPlace } from './places-core';
import type { Outing, Taste } from './schema';

const HARAM = PLACE_BY_ID.get('masjid-an-nabawi')!;
export const NEAR_UNS_M = 5000;
export const NEAR_HARAM_M = 1500;

export const haramDistance = (p: { lat: number; lng: number }) => haversine(HARAM.lat, HARAM.lng, p.lat, p.lng);

/** Collections each item belongs to (key = kind:id). */
const memberOf = new Map<string, string[]>();
for (const c of COLLECTIONS) for (const it of c.items) {
  const k = `${it.kind}:${it.id}`;
  memberOf.set(k, [...(memberOf.get(k) ?? []), c.id]);
}
export const collectionsOf = (kind: string, id: string) => memberOf.get(`${kind}:${id}`) ?? [];

export interface Entry {
  key: string;
  kind: 'outing' | 'place' | 'taste';
  type: Exclude<DiscoverType, 'service'>;
  id: string;
  when: string[];
  family: boolean;
  free: boolean;
  dUns: number;
  dHaram: number;
  cols: string[];
  q: string;
  /** Shown only for a search (places kept to the map layer). */
  searchOnly: boolean;
  place?: EnrichedPlace;
  outing?: Outing;
  taste?: Taste;
}

const placeEntry = (p: EnrichedPlace, searchOnly = false): Entry => ({
  key: `place:${p.id}`, kind: 'place', type: discoverType(p.category) as Entry['type'], id: p.id,
  when: p.when, family: !!p.familyFriendly, free: p.priceRange === 'free', dUns: p.distanceM, dHaram: haramDistance(p),
  cols: collectionsOf('place', p.id), q: p.haystack, searchOnly, place: p,
});

export function entries(): Entry[] {
  const out: Entry[] = [];
  for (const o of OUTINGS) {
    const stops = o.stops.map((s) => PLACE_BY_ID.get(s.place)!);
    out.push({
      key: `outing:${o.id}`, kind: 'outing', type: 'outing', id: o.id, when: o.when, family: o.family,
      free: false, dUns: Math.min(...stops.map((s) => s.distanceM)), dHaram: Math.min(...stops.map(haramDistance)),
      cols: collectionsOf('outing', o.id),
      q: normalize([o.title.ar, o.title.en, o.promise.ar, o.promise.en, o.area.ar, o.area.en, ...stops.flatMap((s) => [s.name.ar, s.name.en, ...s.aliases])].join(' ')),
      searchOnly: false, outing: o,
    });
  }
  for (const t of TASTES) {
    const where = t.where.map((w) => PLACE_BY_ID.get(w.place)!);
    out.push({
      key: `taste:${t.id}`, kind: 'taste', type: 'food', id: t.id, when: [], family: true, free: false,
      dUns: Math.min(...where.map((s) => s.distanceM)), dHaram: Math.min(...where.map(haramDistance)), cols: collectionsOf('taste', t.id),
      q: normalize([t.title.ar, t.title.en, t.what.ar, t.what.en, ...t.tags, ...where.flatMap((s) => [s.name.ar, s.name.en])].join(' ')),
      searchOnly: false, taste: t,
    });
  }
  // Places in a collection first (in collection order), then the rest of Discover, then map-layer places for search.
  const ranked = [...DISCOVER_PLACES].sort((a, b) => rank(a) - rank(b) || a.distanceM - b.distanceM);
  for (const p of ranked) out.push(placeEntry(p));
  const inDiscover = new Set(DISCOVER_PLACES.map((p) => p.id));
  for (const p of PLACES) if (!inDiscover.has(p.id) && discoverType(p.category) !== 'service') out.push(placeEntry(p, true));
  return out;
}

const firstPos = new Map<string, number>();
COLLECTIONS.forEach((c, ci) => c.items.forEach((it, ii) => {
  if (it.kind === 'place' && !firstPos.has(it.id)) firstPos.set(it.id, ci * 100 + ii);
}));
const rank = (p: EnrichedPlace) => firstPos.get(p.id) ?? 10_000;
