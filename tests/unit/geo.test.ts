import { describe, it, expect } from 'vitest';
import { haversine, formatDistance, directionsUrl, multiStopUrl, circleRing } from '../../src/lib/geo';

const UNS = { lat: 24.42998, lng: 39.642516 };
const QUBA = { lat: 24.43917, lng: 39.61722 };

describe('geo', () => {
  it('computes straight-line distance UNS → Quba ≈ 2.8 km', () => {
    const d = haversine(UNS.lat, UNS.lng, QUBA.lat, QUBA.lng);
    expect(d).toBeGreaterThan(2700);
    expect(d).toBeLessThan(2900);
  });
  it('is zero for the same point and symmetric', () => {
    expect(haversine(1, 2, 1, 2)).toBe(0);
    expect(haversine(UNS.lat, UNS.lng, QUBA.lat, QUBA.lng)).toBeCloseTo(haversine(QUBA.lat, QUBA.lng, UNS.lat, UNS.lng), 6);
  });
  it('formats metres and kilometres in both languages', () => {
    expect(formatDistance(784, 'en')).toBe('780 m');
    expect(formatDistance(2834, 'en')).toBe('2.8 km');
    expect(formatDistance(14000, 'en')).toBe('14 km');
    expect(formatDistance(2834, 'ar')).toContain('كم');
    expect(formatDistance(500, 'ar')).toContain('م');
  });
  it('builds Google Maps directions URLs with origin and mode', () => {
    const u = new URL(directionsUrl(QUBA, { origin: UNS, mode: 'walking' }));
    expect(u.hostname).toBe('www.google.com');
    expect(u.searchParams.get('destination')).toBe('24.43917,39.61722');
    expect(u.searchParams.get('origin')).toBe('24.42998,39.642516');
    expect(u.searchParams.get('travelmode')).toBe('walking');
  });
  it('builds multi-stop routes with waypoints, capped at 11 points', () => {
    const pts = Array.from({ length: 15 }, (_, i) => ({ lat: 24.4 + i / 100, lng: 39.6 }));
    const u = new URL(multiStopUrl(pts));
    expect(u.searchParams.get('waypoints')!.split('|')).toHaveLength(9);
    expect(multiStopUrl([])).toBe('https://www.google.com/maps');
  });
  it('draws a closed radius ring at the requested distance', () => {
    const ring = circleRing(UNS.lat, UNS.lng, 1000, 32);
    expect(ring[0]).toEqual(ring[ring.length - 1]);
    for (const [lng, lat] of ring) expect(Math.abs(haversine(UNS.lat, UNS.lng, lat, lng) - 1000)).toBeLessThan(5);
  });
});
