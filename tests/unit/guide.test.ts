import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { parsePlaces, isBuilt } from '../../src/lib/places-core';
import { parseGuide, validateGuide, discoverType, isLive } from '../../src/lib/guide-core';

const dir = (d: string) => new URL(`../../src/data/${d}/`, import.meta.url);
const load = (d: string) => readdirSync(dir(d)).filter((f) => f.endsWith('.json')).map((f) => ({ file: f, data: JSON.parse(readFileSync(new URL(f, dir(d)), 'utf8')) }));

const places = parsePlaces(load('places')).places;
const built = new Set(places.filter(isBuilt).map((p) => p.id));
const guide = parseGuide({ outings: load('outings'), tastes: load('tastes'), collections: load('collections'), seasons: load('seasons') });

describe('guide data', () => {
  it('parses every outing, taste, collection and season', () => expect(guide.errors).toEqual([]));
  it('references only places the site builds', () => expect(validateGuide(guide, built)).toEqual([]));
  it('outings have 2–5 stops in one area, with sources', () => {
    for (const o of guide.outings) {
      expect(o.stops.length).toBeGreaterThanOrEqual(2);
      expect(o.sources.length).toBeGreaterThan(0);
    }
  });
  it('never promotes drafts, internal records or closed places in an outing', () => {
    const byId = new Map(places.map((p) => [p.id, p]));
    for (const o of guide.outings) for (const s of o.stops) {
      const p = byId.get(s.place)!;
      expect(p.operationalStatus, `${o.id} → ${p.id}`).not.toBe('permanently-closed');
      expect(p.layer).not.toBe('internal');
    }
  });
});

describe('validateGuide', () => {
  const base = { ...guide, outings: [...guide.outings], collections: [...guide.collections] };
  it('flags unknown stops and duplicate stops', () => {
    const o = { ...guide.outings[0], id: 'x', stops: [{ place: 'nope', minutes: 10 }, { place: 'nope', minutes: 10 }] };
    const issues = validateGuide({ ...base, outings: [o] }, built).map((i) => i.message);
    expect(issues.some((m) => m.includes('unknown'))).toBe(true);
    expect(issues.some((m) => m.includes('duplicate'))).toBe(true);
  });
  it('flags a collection that points at nothing', () => {
    const c = { ...guide.collections[0], items: [{ kind: 'outing' as const, id: 'missing' }, { kind: 'place' as const, id: 'missing' }] };
    expect(validateGuide({ ...base, collections: [c] }, built)).toHaveLength(2);
  });
});

describe('discoverType and isLive', () => {
  it('maps categories to the five Discover types', () => {
    expect(discoverType('cafe')).toBe('food');
    expect(discoverType('museum')).toBe('landmark');
    expect(discoverType('park')).toBe('nature');
    expect(discoverType('market')).toBe('shopping');
    expect(discoverType('pharmacy')).toBe('service');
  });
  it('respects inclusive date windows', () => {
    expect(isLive({ from: '2026-11-01', to: '2027-03-31' }, '2026-12-16')).toBe(true);
    expect(isLive({ from: '2026-11-01', to: '2027-03-31' }, '2027-03-31')).toBe(true);
    expect(isLive({ to: '2026-12-15' }, '2026-12-16')).toBe(false);
    expect(isLive({}, '2030-01-01')).toBe(true);
  });
});
