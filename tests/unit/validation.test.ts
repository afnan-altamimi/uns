import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { parsePlaces, parseItineraries, validatePlaces, validateItineraries, enrich, isBuilt } from '../../src/lib/places-core';
import { MAP, PRIMARY_PROPERTY } from '../../src/config/site';

const dir = (d: string) => new URL(`../../src/data/${d}/`, import.meta.url);
const load = (d: string) => readdirSync(dir(d)).filter((f) => f.endsWith('.json')).map((f) => ({ file: f, data: JSON.parse(readFileSync(new URL(f, dir(d)), 'utf8')) }));

const base = {
  id: 'test-place', slug: 'test-place', name: { ar: 'مكان', en: 'Place' }, category: 'cafe', lat: 24.45, lng: 39.6,
  coordinateSource: 'overture', summary: { ar: 'ملخص', en: 'Summary' }, why: { ar: 'سبب', en: 'Why' },
  sources: [{ title: 'Source', url: 'https://example.org/', accessed: '2026-12-15' }], lastVerified: '2026-12-15', verificationStatus: 'verified',
};

describe('place data', () => {
  const { places, errors } = parsePlaces(load('places'));
  it('every place file parses against the schema', () => expect(errors).toEqual([]));
  it('has no validation errors among built places (duplicates, bounds, licences)', () => {
    expect(validatePlaces(places.filter(isBuilt), MAP.cityBounds).filter((i) => i.level === 'error')).toEqual([]);
  });
  it('every itinerary references known places', () => {
    const its = parseItineraries(load('itineraries'));
    expect(its.errors).toEqual([]);
    expect(its.itineraries.length).toBeGreaterThanOrEqual(3);
    expect(validateItineraries(its.itineraries, new Set(places.map((p) => p.id)))).toEqual([]);
  });
  it('enrich drops drafts and sorts by distance from UNS', () => {
    const e = enrich(places, PRIMARY_PROPERTY);
    expect(e.every((p) => p.reviewStatus === 'published')).toBe(true);
    for (let i = 1; i < e.length; i++) expect(e[i].distanceM).toBeGreaterThanOrEqual(e[i - 1].distanceM);
  });
});

describe('validation rules', () => {
  const parse = (o: object) => parsePlaces([{ file: 'x.json', data: o }]);
  it('rejects a slug that differs from the id', () => expect(parse({ ...base, slug: 'other' }).errors.length).toBe(1));
  it('rejects a place without sources', () => expect(parse({ ...base, sources: [] }).errors.length).toBe(1));
  it('rejects an unknown category', () => expect(parse({ ...base, category: 'nightclub' }).errors.length).toBe(1));
  it('flags duplicates, out-of-bounds and null-island coordinates', () => {
    const { places } = parse(base);
    const p = places[0];
    const issues = validatePlaces([p, { ...p }, { ...p, id: 'far', lat: 21.4, lng: 39.8 }, { ...p, id: 'zero', lat: 0, lng: 0 }], MAP.cityBounds);
    const msgs = issues.map((i) => i.message).join('\n');
    expect(msgs).toMatch(/duplicate id/);
    expect(msgs).toMatch(/outside Madinah bounds/);
    expect(msgs).toMatch(/null-island/);
  });
  it('treats far-away day trips as warnings, not errors', () => {
    const { places } = parse({ ...base, lat: 24.9, tags: ['day-trip'] });
    const issues = validatePlaces(places, MAP.cityBounds);
    expect(issues.every((i) => i.level === 'warning')).toBe(true);
  });
});
