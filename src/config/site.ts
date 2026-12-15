/**
 * Central site configuration. Everything that describes the brand, the
 * property and external services lives here so UI components never hardcode it.
 */
export const SITE = {
  /** Production origin. Set PUBLIC_SITE_URL when a public domain is approved. */
  url: import.meta.env.PUBLIC_SITE_URL ?? 'https://uns-residence.example',
  /** While true, every page is served with noindex (non-public preview). */
  noindex: (import.meta.env.PUBLIC_ALLOW_INDEXING ?? 'false') !== 'true',
  brand: {
    name: { ar: 'سكن الأنس', en: 'UNS Residence' },
    tagline: { ar: 'المدينة كما يعرفها أهلها', en: 'Discover Madinah like a local' },
    city: { ar: 'المدينة المنورة', en: 'Madinah' },
  },
} as const;

/**
 * The first UNS property. Coordinates were resolved from the owner-supplied
 * Google Maps link https://maps.app.goo.gl/43eEYwXBfxNkcTw76 which redirects to
 * https://www.google.com/maps/search/24.429980,+39.642516 (verified 2026-12-15).
 * The neighbourhood was confirmed against Overture Maps division boundaries.
 *
 * Phase One shows only the location and neighbourhood. Apartment details,
 * pricing and booking are future phases (see docs/ROADMAP.md).
 */
export interface Property {
  id: string;
  name: { ar: string; en: string };
  lat: number;
  lng: number;
  neighborhood: { ar: string; en: string };
  googleMapsUrl: string;
  sourceUrl: string;
  verifiedOn: string;
  /** Future phases: accommodation pages, booking, etc. Not used in Phase One. */
  status: 'in-preparation' | 'open';
}

export const PROPERTIES: Property[] = [
  {
    id: 'uns-madinah-1',
    name: { ar: 'سكن الأنس', en: 'UNS Residence' },
    lat: 24.42998,
    lng: 39.642516,
    neighborhood: { ar: 'حي العهن', en: 'Al Ihn district' },
    googleMapsUrl: 'https://maps.app.goo.gl/43eEYwXBfxNkcTw76',
    sourceUrl: 'https://www.google.com/maps/search/24.429980,+39.642516',
    verifiedOn: '2026-12-15',
    status: 'in-preparation',
  },
];

export const PRIMARY_PROPERTY = PROPERTIES[0];

/** Map provider configuration. See docs/MAP_ARCHITECTURE.md. */
export const MAP = {
  styleUrl: import.meta.env.PUBLIC_MAP_STYLE_URL ?? 'https://tiles.openfreemap.org/styles/positron',
  attribution:
    '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  rtlPluginUrl: '/vendor/mapbox-gl-rtl-text.js',
  /** Rough bounding box of the Madinah urban area, used for data validation. */
  cityBounds: { minLat: 24.2, maxLat: 24.75, minLng: 39.3, maxLng: 39.95 },
  defaultZoom: 13,
  distanceFilters: [1, 3, 5, 10] as const,
} as const;

/** External links shared across pages. */
export const EXTERNAL = {
  googleDirections: 'https://www.google.com/maps/dir/?api=1',
  nusuk: 'https://www.nusuk.sa/',
  wmn: 'https://wmn.gov.sa/',
  haramainRail: 'https://sar.hhr.sa/',
  visitSaudi: 'https://www.visitsaudi.com/en/madinah',
} as const;
