/**
 * Guide content shared by the build and the validator: outings, tastes,
 * collections and seasons, and the Discover type of every place.
 */
import { OutingSchema, TasteSchema, CollectionSchema, SeasonSchema, type Outing, type Taste, type Collection, type Season } from './schema';
import type { ValidationIssue } from './places-core';

export type DiscoverType = 'outing' | 'food' | 'landmark' | 'nature' | 'shopping' | 'service';

const TYPE_BY_CATEGORY: Record<string, DiscoverType> = {
  restaurant: 'food', bakery: 'food', dessert: 'food', cafe: 'food',
  religious: 'landmark', historical: 'landmark', museum: 'landmark', culture: 'landmark',
  experience: 'nature', family: 'nature', park: 'nature', trail: 'nature',
  mall: 'shopping', market: 'shopping', gifts: 'shopping',
};
export const discoverType = (category: string): DiscoverType => TYPE_BY_CATEGORY[category] ?? 'service';

export const TYPE_LABEL: Record<DiscoverType, { ar: string; en: string }> = {
  outing: { ar: 'تجارب', en: 'Experiences' },
  food: { ar: 'أكل وقهوة', en: 'Food & coffee' },
  landmark: { ar: 'معالم', en: 'Landmarks' },
  nature: { ar: 'طبيعة وعائلة', en: 'Nature & family' },
  shopping: { ar: 'تمور وتسوق', en: 'Dates & shopping' },
  service: { ar: 'خدمات', en: 'Services' },
};

type Raw = { file: string; data: unknown };
function parseAll<T>(raw: Raw[], schema: { safeParse: (d: unknown) => { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } } }) {
  const items: T[] = [];
  const errors: string[] = [];
  for (const { file, data } of raw) {
    const r = schema.safeParse(data);
    if (r.success) items.push(r.data);
    else errors.push(`${file}: ${r.error.issues.map((i) => `${i.path.map(String).join('.')} ${i.message}`).join('; ')}`);
  }
  return { items, errors };
}
const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export function parseGuide(raw: { outings: Raw[]; tastes: Raw[]; collections: Raw[]; seasons: Raw[] }) {
  const o = parseAll<Outing>(raw.outings, OutingSchema);
  const t = parseAll<Taste>(raw.tastes, TasteSchema);
  const c = parseAll<Collection>(raw.collections, CollectionSchema);
  const s = parseAll<Season>(raw.seasons, SeasonSchema);
  return {
    outings: o.items.sort(byOrder),
    tastes: t.items.sort(byOrder),
    collections: c.items.sort(byOrder),
    seasons: s.items,
    errors: [...o.errors, ...t.errors, ...c.errors, ...s.errors],
  };
}

/** Every reference must point at a place the site builds, and ids must be unique across kinds. */
export function validateGuide(g: ReturnType<typeof parseGuide>, built: Set<string>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const err = (id: string, message: string) => issues.push({ level: 'error', id, message });
  const outingIds = new Set(g.outings.map((x) => x.id));
  const tasteIds = new Set(g.tastes.map((x) => x.id));
  for (const id of outingIds) if (built.has(id)) err(id, 'outing id clashes with a place id');
  for (const o of g.outings) {
    const seen = new Set<string>();
    for (const s of o.stops) {
      if (!built.has(s.place)) err(o.id, `unknown or unbuilt place "${s.place}"`);
      if (seen.has(s.place)) err(o.id, `duplicate stop "${s.place}"`);
      seen.add(s.place);
    }
  }
  for (const t of g.tastes) for (const w of t.where) if (!built.has(w.place)) err(t.id, `unknown or unbuilt place "${w.place}"`);
  for (const c of g.collections) {
    for (const it of c.items) {
      const ok = it.kind === 'place' ? built.has(it.id) : it.kind === 'outing' ? outingIds.has(it.id) : tasteIds.has(it.id);
      if (!ok) err(c.id, `unknown ${it.kind} "${it.id}"`);
    }
    if (c.from && c.to && c.from > c.to) err(c.id, 'from is after to');
  }
  for (const s of g.seasons) {
    if (s.from > s.to) err(s.id, 'from is after to');
    for (const h of s.highlights) if (h.place && !built.has(h.place)) err(s.id, `unknown or unbuilt place "${h.place}"`);
  }
  return issues;
}

/** Is an item with an optional [from, to] window live on a given ISO date? */
export { isLive } from './dates';
