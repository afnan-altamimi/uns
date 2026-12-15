/** Great-circle (straight-line) distance in metres. */
export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371008.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function formatDistance(m: number, lang: 'ar' | 'en'): string {
  const nf = new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en', { maximumFractionDigits: m < 10000 ? 1 : 0 });
  if (m < 1000) {
    const r = Math.round(m / 10) * 10;
    return lang === 'ar' ? `${new Intl.NumberFormat('ar-SA').format(r)} م` : `${r} m`;
  }
  return lang === 'ar' ? `${nf.format(m / 1000)} كم` : `${nf.format(m / 1000)} km`;
}

export function formatMinutes(min: number, lang: 'ar' | 'en'): string {
  const n = Math.max(1, Math.round(min));
  if (lang === 'ar') return `${new Intl.NumberFormat('ar-SA').format(n)} د`;
  return `${n} min`;
}

export type TravelMode = 'walking' | 'driving';

export function directionsUrl(
  dest: { lat: number; lng: number },
  opts: { origin?: { lat: number; lng: number }; mode?: TravelMode } = {},
): string {
  const p = new URLSearchParams({ api: '1', destination: `${dest.lat},${dest.lng}` });
  if (opts.origin) p.set('origin', `${opts.origin.lat},${opts.origin.lng}`);
  if (opts.mode) p.set('travelmode', opts.mode);
  return `https://www.google.com/maps/dir/?${p.toString()}`;
}

/** Multi-stop Google Maps link (origin, waypoints, destination). Max 9 waypoints. */
export function multiStopUrl(stops: { lat: number; lng: number }[], mode: TravelMode = 'driving'): string {
  if (stops.length === 0) return 'https://www.google.com/maps';
  if (stops.length === 1) return directionsUrl(stops[0], { mode });
  const s = stops.slice(0, 11);
  const p = new URLSearchParams({
    api: '1',
    origin: `${s[0].lat},${s[0].lng}`,
    destination: `${s[s.length - 1].lat},${s[s.length - 1].lng}`,
    travelmode: mode,
  });
  const mid = s.slice(1, -1);
  if (mid.length) p.set('waypoints', mid.map((x) => `${x.lat},${x.lng}`).join('|'));
  return `https://www.google.com/maps/dir/?${p.toString()}`;
}

export function placeSearchUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

/** Polygon ring approximating a circle, for drawing distance radii. */
export function circleRing(lat: number, lng: number, radiusM: number, steps = 96): [number, number][] {
  const ring: [number, number][] = [];
  const dLat = radiusM / 111320;
  const dLng = radiusM / (111320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 * Math.PI;
    ring.push([lng + dLng * Math.cos(t), lat + dLat * Math.sin(t)]);
  }
  return ring;
}
