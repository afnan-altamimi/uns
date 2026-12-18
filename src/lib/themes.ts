/**
 * Discover themes: plain-language ways in ("Coffee and breakfast", "For families"…).
 * They are views over the same places, not sections: a place can sit in several.
 * Places with a photo come first, so every row opens with something to see.
 */
import { PLACES, DISCOVER_PLACES, OUTINGS, PLACE_BY_ID, COLLECTIONS } from './data';
import { discoverType } from './guide-core';
import { entries } from './guide';
import { visualOf, visualRank, type Photo } from './photos';
import type { EnrichedPlace } from './places-core';
import type { Outing } from './schema';

export type ThemeId = 'must-see' | 'experiences' | 'restaurants' | 'coffee' | 'family' | 'nature' | 'shopping' | 'landmarks';

export interface Theme {
  id: ThemeId;
  title: { ar: string; en: string };
  line: { ar: string; en: string };
}

export const THEMES: Theme[] = [
  { id: 'must-see', title: { ar: 'أماكن لا تفوتك', en: 'Not to miss' }, line: { ar: 'ما يأتي الزائر من أجله، والأقرب إلى قلب المدينة.', en: 'What visitors come for, and what sits closest to the city\'s heart.' } },
  { id: 'landmarks', title: { ar: 'معالم تاريخية ودينية', en: 'Historic and sacred sites' }, line: { ar: 'مساجد ومعالم السيرة ومتاحف المدينة.', en: 'Mosques, sites of the Seerah and the city\'s museums.' } },
  { id: 'experiences', title: { ar: 'أفضل تجارب المدينة', en: 'The best of Madinah' }, line: { ar: 'أماكن تقضي فيها ساعة أو أمسية كاملة.', en: 'Places for an hour or a whole evening.' } },
  { id: 'nature', title: { ar: 'طبيعة وإطلالات', en: 'Nature and views' }, line: { ar: 'جبال ونخيل وممشى بأفق مفتوح.', en: 'Mountains, palms and walks with open views.' } },
  { id: 'family', title: { ar: 'أماكن للعائلة', en: 'For families' }, line: { ar: 'مساحات مفتوحة وأنشطة يستمتع بها الصغار.', en: 'Open spaces and things children enjoy.' } },
  { id: 'restaurants', title: { ar: 'مطاعم تستحق الزيارة', en: 'Restaurants worth the trip' }, line: { ar: 'موائد يقصدها أهل المدينة وزوارها.', en: 'Tables locals and visitors go out of their way for.' } },
  { id: 'coffee', title: { ar: 'قهوة وفطور', en: 'Coffee and breakfast' }, line: { ar: 'فطور مديني ومقاهٍ مختصة.', en: 'Madani breakfast and specialty coffee.' } },
  { id: 'shopping', title: { ar: 'تسوق ومنتجات محلية', en: 'Shopping and local products' }, line: { ar: 'تمور المدينة وهداياها، ومراكز حديثة.', en: 'Madinah dates and gifts, and modern malls.' } },
];
export const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<ThemeId, Theme>;

export type Pick = { kind: 'place'; id: string; place: EnrichedPlace } | { kind: 'outing'; id: string; outing: Outing };

const tag = (p: EnrichedPlace, ...t: string[]) => p.tags.some((x) => t.includes(x));
const essentials = new Set(COLLECTIONS.find((c) => c.id === 'essentials')?.items.map((i) => i.id) ?? []);
/** Places shown in Discover: editorial picks plus shopping places kept on the map layer. */
const POOL = [...DISCOVER_PLACES, ...PLACES.filter((p) => p.layer === 'map' && discoverType(p.category) === 'shopping')];

const RULES: Record<ThemeId, (p: EnrichedPlace) => boolean> = {
  'must-see': (p) => p.featured || essentials.has(p.id),
  experiences: (p) => ['experience', 'culture'].includes(p.category),
  restaurants: (p) => p.category === 'restaurant' || tag(p, 'dinner', 'madani-food'),
  coffee: (p) => ['cafe', 'bakery'].includes(p.category) || tag(p, 'breakfast', 'coffee'),
  family: (p) => p.familyFriendly === true && discoverType(p.category) !== 'landmark',
  nature: (p) => ['park', 'trail'].includes(p.category) || tag(p, 'view', 'nature', 'mountain', 'palms', 'farm'),
  shopping: (p) => discoverType(p.category) === 'shopping',
  landmarks: (p) => discoverType(p.category) === 'landmark' && p.category !== 'culture',
};

/** A pick's photo: its own, or (for an experience) the first stop that has one. */
export function pickPhoto(x: Pick): Photo | undefined {
  if (x.kind === 'place') return visualOf(x.id);
  for (const s of x.outing.stops) {
    const ph = visualOf(s.place);
    if (ph && !ph.illustrative) return ph;
  }
  for (const s of x.outing.stops) {
    const ph = visualOf(s.place);
    if (ph) return ph;
  }
  return undefined;
}

const pickRank = (x: Pick) => { const p = pickPhoto(x); return p ? (p.illustrative ? 1 : 2) : 0; };

/** Theme ids a place or experience belongs to (for in-page filtering). */
export function themesOf(x: Pick): ThemeId[] {
  return THEMES.filter((t) => themePicks(t.id).some((y) => y.kind === x.kind && y.id === x.id)).map((t) => t.id);
}

const cache = new Map<ThemeId, Pick[]>();
export function themePicks(id: ThemeId): Pick[] {
  if (!cache.has(id)) cache.set(id, computePicks(id));
  return cache.get(id)!;
}
function computePicks(id: ThemeId): Pick[] {
  const places = POOL.filter(RULES[id]).sort((a, b) => visualRank(b.id) - visualRank(a.id) || Number(b.featured) - Number(a.featured) || a.distanceM - b.distanceM);
  const picks: Pick[] = places.map((p) => ({ kind: 'place', id: p.id, place: p }));
  if (id === 'experiences') {
    const outs: Pick[] = OUTINGS.map((o) => ({ kind: 'outing', id: o.id, outing: o }));
    // Experiences with a photo lead; places follow.
    return [...outs, ...picks].sort((a, b) => pickRank(b) - pickRank(a));
  }
  return picks;
}

/** Everything Discover can show, for search. */
export const allPicks = (): Pick[] => [
  ...OUTINGS.map((o) => ({ kind: 'outing' as const, id: o.id, outing: o })),
  ...POOL.map((p) => ({ kind: 'place' as const, id: p.id, place: p })),
];

export const stopsOf = (o: Outing) => o.stops.map((s) => PLACE_BY_ID.get(s.place)!);

/**
 * Everything search can find, each with its normalised search text: experiences,
 * Discover places, then the rest of the non-service places on the map.
 */
export function searchPicks(): { pick: Pick; q: string }[] {
  const out: { pick: Pick; q: string }[] = [];
  for (const e of entries()) {
    if (e.kind === 'outing') out.push({ pick: { kind: 'outing', id: e.id, outing: e.outing! }, q: e.q });
    else if (e.kind === 'place') out.push({ pick: { kind: 'place', id: e.id, place: e.place! }, q: e.q });
  }
  return out.sort((a, b) => pickRank(b.pick) - pickRank(a.pick));
}
