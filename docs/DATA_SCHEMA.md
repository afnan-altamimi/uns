# Data schema

Source of truth: `src/lib/schema.ts` (zod). One JSON file per place in `src/data/places/<id>.json`,
one per itinerary in `src/data/itineraries/<id>.json`. Bilingual fields are `{ "ar": "...", "en": "..." }`.

## Place
| Group | Field | Notes |
| --- | --- | --- |
| Identity | `id`, `slug` | kebab-case, must be equal |
| | `name` | required, both languages |
| | `aliases` | alternative spellings for search |
| | `category` | one of `src/config/categories.ts` (25 categories in 6 groups) |
| | `subcategory`, `tags` | free text; tag `day-trip` allows coordinates outside city bounds (warning) |
| Geography | `lat`, `lng` | WGS84 decimal degrees |
| | `coordinateSource` | `osm`, `overture`, `official`, `google-maps-link`, `wikidata`, `derived` (computed, explained in `description`) |
| | `neighborhood`, `address`, `googleMapsUrl` | optional |
| Editorial | `summary`, `why` | required, both languages |
| | `description`, `special`, `bestTime`, `duration` | optional |
| | `audience`, `featured`, `curated`, `editorialBasis` | |
| Practical | `hours`, `priceRange`, `reservation`, `reservationNote`, `phone`, `website`, `socials`, `accessibility`, `familyFriendly`, `parking`, `setting`, `visitorAccess` | all optional; empty = "not available yet" |
| Media | `image` | `src`, `attribution`, `license`, `licenseUrl`, `sourcePage`, `alt` — licence mandatory |
| Verification | `sources[]` | ≥1, each `{title, url, supports[], accessed}` |
| | `lastVerified` | YYYY-MM-DD |
| | `verificationStatus` | `verified` · `partially-verified` · `needs-verification` |
| | `operationalStatus` | `operating` · `temporarily-closed` · `seasonal` · `unknown` |
| | `reviewStatus` | `published` · `draft` (drafts never ship) |
| | `notes` | internal |

## Validation (`validatePlaces`, run by `npm run validate`, the build and unit tests)
Errors: schema failure, duplicate id, coordinates outside Madinah bounds (unless `day-trip`), null island,
image without licence, `description` in only one language, near-duplicates (same name < 300 m, or same
category < 15 m). Warnings: featured place still needing verification, `lastVerified` older than 180 days.

## Itinerary
`id`, `title`, `summary`, `audience[]`, `order`, `tips[]`, `days[] → {title, intro?, segments[] → {period (dawn…night), transport?, rest?, stops[] → {place, minutes, meal?, note?}}}`.
Every `place` must exist (checked).

## Generated
`src/data/generated/walking.json`: `{generated, method, speedKmh, originSnapM, routes: {placeId: {meters, minutes, snapM}}}`
from `scripts/routing/walking_routes.py`.

## Client payload
`clientPayload()` in `src/lib/data.ts` sends compact keys to the browser: `id, n, c, g, lat, lng, d, w, s, h, f, fam, pr, set, img`, plus `t` (Discover type), `wh` (`when` tags), `cl` (temporarily closed) and `pa` (area pin).

## Guide content (2026-12)
Place fields `layer`, `inside`, `social`, `pinPrecision`, `when`, `hoursChecked`, and the `Outing`, `Taste`, `Collection` and `Season` schemas are defined in `src/lib/schema.ts`; see CONTENT_GUIDELINES.md.
