import { z } from 'zod';
import { CATEGORIES } from '../config/categories';

const categoryIds = CATEGORIES.map((c) => c.id) as [string, ...string[]];

/** A bilingual text. English may be empty only where explicitly allowed. */
export const Bilingual = z.object({ ar: z.string().min(1), en: z.string().min(1) });
const OptBilingual = z.object({ ar: z.string(), en: z.string() }).partial();

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');

export const SourceSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  /** What the source supports, e.g. "coordinates", "hours", "editorial". */
  supports: z.array(z.string()).default([]),
  accessed: isoDate,
});

export const PlaceSchema = z
  .object({
    // Identity
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: Bilingual,
    /** Alternative spellings used for search (both languages). */
    aliases: z.array(z.string()).default([]),
    category: z.enum(categoryIds),
    subcategory: z.string().optional(),
    tags: z.array(z.string()).default([]),

    // Geography
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    /** How the coordinates were obtained. */
    coordinateSource: z.enum(['osm', 'overture', 'official', 'google-maps-link', 'wikidata', 'derived']),
    neighborhood: OptBilingual.optional(),
    address: OptBilingual.optional(),
    googleMapsUrl: z.url().optional(),

    // Editorial
    summary: Bilingual,
    description: OptBilingual.optional(),
    why: Bilingual,
    special: OptBilingual.optional(),
    audience: z.array(z.enum(['families', 'couples', 'solo', 'groups', 'pilgrims', 'remote-workers', 'children', 'elderly'])).default([]),
    bestTime: OptBilingual.optional(),
    duration: OptBilingual.optional(),
    featured: z.boolean().default(false),
    curated: z.boolean().default(true),
    /** What kind of statement the editorial text is. */
    editorialBasis: z.enum(['verified-fact', 'editorial', 'visitor-reported', 'unverified']).default('editorial'),

    // Practical
    hours: OptBilingual.optional(),
    priceRange: z.enum(['free', '$', '$$', '$$$', '$$$$']).optional(),
    reservation: z.enum(['not-needed', 'recommended', 'required', 'permit-required']).optional(),
    reservationNote: OptBilingual.optional(),
    phone: z.string().optional(),
    website: z.url().optional(),
    socials: z.array(z.url()).default([]),
    accessibility: OptBilingual.optional(),
    familyFriendly: z.boolean().optional(),
    parking: OptBilingual.optional(),
    setting: z.enum(['indoor', 'outdoor', 'both']).optional(),
    visitorAccess: OptBilingual.optional(),

    // Media
    image: z
      .object({
        src: z.string().min(1),
        attribution: z.string().min(1),
        license: z.string().min(1),
        licenseUrl: z.url().optional(),
        sourcePage: z.url(),
        alt: Bilingual,
      })
      .optional(),

    // Verification
    sources: z.array(SourceSchema).min(1),
    lastVerified: isoDate,
    verificationStatus: z.enum(['verified', 'partially-verified', 'needs-verification']),
    operationalStatus: z.enum(['operating', 'temporarily-closed', 'seasonal', 'unknown']).default('unknown'),
    reviewStatus: z.enum(['published', 'draft']).default('published'),
    notes: z.string().optional(),
  })
  .refine((p) => p.id === p.slug, { message: 'id and slug must match' });

export type Place = z.infer<typeof PlaceSchema>;

export const ItineraryStopSchema = z.object({
  place: z.string(),
  /** Minutes at the stop. */
  minutes: z.number().int().positive(),
  note: OptBilingual.optional(),
  meal: z.enum(['breakfast', 'lunch', 'dinner', 'coffee', 'snack']).optional(),
});

export const ItinerarySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: Bilingual,
  summary: Bilingual,
  audience: z.array(z.string()).default([]),
  days: z
    .array(
      z.object({
        title: Bilingual,
        intro: OptBilingual.optional(),
        segments: z.array(
          z.object({
            period: z.enum(['dawn', 'morning', 'midday', 'afternoon', 'evening', 'night']),
            stops: z.array(ItineraryStopSchema).min(1),
            transport: OptBilingual.optional(),
            rest: OptBilingual.optional(),
          }),
        ),
      }),
    )
    .min(1),
  tips: z.array(Bilingual).default([]),
  order: z.number().int().default(100),
});
export type Itinerary = z.infer<typeof ItinerarySchema>;
