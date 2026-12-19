/**
 * Discover groups (owner-approved list, 2026-12-19): six groups over one Discover page.
 */
import { OUTINGS, PLACE_BY_ID } from './data';
import { entries } from './guide';
import { visualOf, type Photo } from './photos';
import curated from '../data/curated.json';
import type { EnrichedPlace } from './places-core';
import type { Outing } from './schema';

export type ThemeId = 'destinations' | 'landmarks' | 'experiences' | 'shopping' | 'restaurants' | 'cafes';

export interface Theme {
  id: ThemeId;
  title: { ar: string; en: string };
  line: { ar: string; en: string };
}

/**
 * The six Discover groups and their places come from the owner-approved list
 * (src/data/curated.json, written by scripts/authoring/curated.py). Order inside a
 * group is the owner's order. A place sits in exactly one group.
 */
export const THEMES: Theme[] = curated.groups.map((g) => ({ id: g.id as ThemeId, title: g.title, line: g.line }));
export const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<ThemeId, Theme>;
/** Old theme ids (?t=) from before the curated list, mapped to the nearest group. */
export const THEME_ALIASES: Record<string, ThemeId> = { 'must-see': 'destinations', coffee: 'cafes', family: 'destinations', nature: 'destinations' };

export type Pick = { kind: 'place'; id: string; place: EnrichedPlace } | { kind: 'outing'; id: string; outing: Outing };

const placePick = (id: string): Pick[] => {
  const place = PLACE_BY_ID.get(id);
  return place ? [{ kind: 'place', id, place }] : [];
};
const GROUP_OF = new Map<string, ThemeId>(curated.groups.flatMap((g) => g.items.map((id) => [id, g.id as ThemeId] as const)));
/** The Discover group a place belongs to, if it is on the approved list. */
export const groupOf = (id: string): ThemeId | undefined => GROUP_OF.get(id);
/** Places shown in Discover: exactly the approved list. */
const POOL = curated.groups.flatMap((g) => g.items.flatMap((id) => (PLACE_BY_ID.has(id) ? [PLACE_BY_ID.get(id)!] : [])));

/** A pick's photo: its own, or (for an experience) the first stop that has one. */
export function pickPhoto(x: Pick): Photo | undefined {
  if (x.kind === 'place') return visualOf(x.id);
  for (const s of x.outing.stops) {
    const ph = visualOf(s.place);
    if (ph) return ph;
  }
  return undefined;
}

const pickRank = (x: Pick) => (pickPhoto(x) ? 1 : 0);

/** Group ids a place belongs to (for in-page filtering): at most one. */
export function themesOf(x: Pick): ThemeId[] {
  const g = x.kind === 'place' ? groupOf(x.id) : undefined;
  return g ? [g] : [];
}

export function themePicks(id: ThemeId): Pick[] {
  return (curated.groups.find((g) => g.id === id)?.items ?? []).flatMap(placePick);
}

/** The home page's "UNS picks", in the owner's order. */
export const unsPicks = (): Pick[] => curated.picks.flatMap(placePick);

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
