import { PlaceSchema, ItinerarySchema, type Place, type Itinerary } from './schema';
import { haversine } from './geo';
import { CATEGORY_BY_ID } from '../config/categories';
import { buildHaystack } from './search';

export interface WalkInfo {
  /** Network walking distance in metres. */
  meters: number;
  minutes: number;
  /** Metres from the place / property to the nearest mapped path. */
  snapM: number;
}

export interface EnrichedPlace extends Place {
  /** Straight-line metres from the primary property. */
  distanceM: number;
  walk?: WalkInfo;
  group: string;
  haystack: string;
}

export interface Origin {
  lat: number;
  lng: number;
}

export function parsePlaces(raw: { file: string; data: unknown }[]): { places: Place[]; errors: string[] } {
  const places: Place[] = [];
  const errors: string[] = [];
  for (const { file, data } of raw) {
    const r = PlaceSchema.safeParse(data);
    if (r.success) places.push(r.data);
    else errors.push(`${file}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  }
  return { places, errors };
}

export function parseItineraries(raw: { file: string; data: unknown }[]): { itineraries: Itinerary[]; errors: string[] } {
  const itineraries: Itinerary[] = [];
  const errors: string[] = [];
  for (const { file, data } of raw) {
    const r = ItinerarySchema.safeParse(data);
    if (r.success) itineraries.push(r.data);
    else errors.push(`${file}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  }
  return { itineraries: itineraries.sort((a, b) => a.order - b.order), errors };
}

/** A place is built into the site when it is published and not kept internal. */
export const isBuilt = (p: Place) => p.reviewStatus === 'published' && p.layer !== 'internal';

export function enrich(places: Place[], origin: Origin, walking: Record<string, WalkInfo> = {}): EnrichedPlace[] {
  return places
    .filter(isBuilt)
    .map((p) => ({
      ...p,
      distanceM: haversine(origin.lat, origin.lng, p.lat, p.lng),
      walk: walking[p.id],
      group: CATEGORY_BY_ID[p.category].group,
      haystack: buildHaystack([
        p.name.ar,
        p.name.en,
        ...p.aliases,
        CATEGORY_BY_ID[p.category].label.ar,
        CATEGORY_BY_ID[p.category].label.en,
        p.subcategory,
        ...p.tags,
        p.neighborhood?.ar,
        p.neighborhood?.en,
        ...p.inside.flatMap((x) => [x.ar, x.en]),
      ]),
    }))
    .sort((a, b) => a.distanceM - b.distanceM);
}

/** A place is shown as walkable only with a mapped network route ≤ 1.5 km. */
export const WALKABLE_MAX_M = 1500;
export const isWalkable = (p: EnrichedPlace) => !!p.walk && p.walk.meters <= WALKABLE_MAX_M;

export interface ValidationIssue {
  level: 'error' | 'warning';
  id: string;
  message: string;
}

export function validatePlaces(
  places: Place[],
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number },
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ids = new Map<string, number>();
  for (const p of places) ids.set(p.id, (ids.get(p.id) ?? 0) + 1);
  for (const [id, n] of ids) if (n > 1) issues.push({ level: 'error', id, message: `duplicate id (${n}×)` });

  for (const p of places) {
    if (p.lat < bounds.minLat || p.lat > bounds.maxLat || p.lng < bounds.minLng || p.lng > bounds.maxLng) {
      const far = p.tags.includes('day-trip');
      issues.push({ level: far ? 'warning' : 'error', id: p.id, message: `coordinates ${p.lat},${p.lng} outside Madinah bounds${far ? ' (day trip)' : ''}` });
    }
    if (p.lat === 0 || p.lng === 0) issues.push({ level: 'error', id: p.id, message: 'null-island coordinates' });
    if (p.image && !p.image.license) issues.push({ level: 'error', id: p.id, message: 'image without license' });
    if (p.verificationStatus === 'verified' && p.sources.length < 1) issues.push({ level: 'error', id: p.id, message: 'verified without sources' });
    if (!p.description?.ar !== !p.description?.en) issues.push({ level: 'error', id: p.id, message: 'description missing one language' });
    if (p.featured && p.verificationStatus === 'needs-verification') issues.push({ level: 'warning', id: p.id, message: 'featured place still needs verification' });
    const ageDays = (Date.now() - Date.parse(p.lastVerified)) / 86400000;
    if (ageDays > 180) issues.push({ level: 'warning', id: p.id, message: `last verified ${Math.round(ageDays)} days ago` });
  }

  // Near-duplicates: same category within 40 m, or same normalised name within 300 m.
  for (let i = 0; i < places.length; i++) {
    for (let j = i + 1; j < places.length; j++) {
      const a = places[i];
      const b = places[j];
      const d = haversine(a.lat, a.lng, b.lat, b.lng);
      const sameName = a.name.en.toLowerCase() === b.name.en.toLowerCase() || a.name.ar === b.name.ar;
      if ((sameName && d < 300) || (a.category === b.category && d < 15)) {
        issues.push({ level: 'error', id: `${a.id}|${b.id}`, message: `possible duplicate (${Math.round(d)} m apart)` });
      }
    }
  }
  return issues;
}

export function validateItineraries(itins: Itinerary[], placeIds: Set<string>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const it of itins) {
    for (const day of it.days)
      for (const seg of day.segments)
        for (const s of seg.stops)
          if (!placeIds.has(s.place)) issues.push({ level: 'error', id: it.id, message: `unknown place "${s.place}"` });
  }
  return issues;
}
