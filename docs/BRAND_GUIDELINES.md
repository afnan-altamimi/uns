# Brand guidelines

## Name
- Arabic: **سكن الأنس** — English: **UNS Residence**. Always pair the two in the logo lock-up.
- Tagline: **للمدينة أُنسٌ آخر** (English: *Madinah, with a warmth of its own*). It anchors the home hero and footer.
- "الأنس" = familiarity, companionship, peace. Tone: warm, calm, precise, never salesy.

## Creative direction (v3 "Immersive Madinah", 2026-12-16)
The home page is a scroll-driven film of the city, built on real data, not a hotel or directory site:
01 arrival (tagline reveal over the real terrain) → 02 approaching Madinah (camera flies over SRTM terrain
with Overture roads) → 03 "هنا يبدأ الأُنس" (UNS marker, coordinates, straight-line distance rings) →
04 seven chapters (table, coffee, heritage, culture, nature, market, hidden gems) with data-drawn place
vignettes → 05 an aperture that opens onto the real map → 06 "لكل زيارة حكاية" itineraries → 07 closing
over the Uhud skyline drawn from elevation data.
- Motion is native-scroll driven (a CSS `--p` progress per scene); the page is never hijacked; `prefers-reduced-motion` gets still scenes.
- Artistic views are always labelled as such (vertical exaggeration ×3.2, "not a navigation map").
- Avoid: Islamic ornaments, arches, domes as decoration, bento grids, rounded card grids, dashboards, fake photography, luxury-hotel clichés.
- Dark "ink" (#161913) and "dusk" (#2E2A22) extend the palette for cinematic scenes; each chapter has its own tone.

## Logo
- v3 is a text wordmark with no emblem (`src/components/Logo.astro`): **سكن الأنس** | hairline | **UNS** Residence,
  in Readex Pro. Latin "UNS" uses the HEXP (hyper-expansion) axis and wide tracking; Arabic stays HEXP 0.
- The app icon / favicon (`public/brand/favicon.svg`) is a location mark: ivory point inside sand and brown rings — the "starting point" idea.
- Raster assets (OG image, PWA icons) are rendered by `scripts/brand/render_raster.mjs` (`PW_CHANNEL=chrome`).
- The v2 arch emblem was retired (the brief forbids decorative arches); it remains in Git history on `archive/v2-before-immersive`.

## Colour (`src/styles/tokens.css`)
| Token | Hex | Use |
| --- | --- | --- |
| olive-700 | #424C38 | Primary: buttons, headers, dark sections |
| olive-900 | #2B3224 | Headings on light backgrounds |
| ivory | #F5F0E6 | Page background |
| paper | #FBF8F2 | Cards and raised surfaces |
| sand | #CBB99F | Decorative fills, borders |
| brown | #947455 | Decorative accent only |
| brown-700 | #765A40 | Accent text (AA on ivory) |
| charcoal | #292B26 | Body text |
| muted | #5D5F57 | Secondary text (AA on ivory) |

Map category colours: food #B05A36, coffee #7A5230, heritage #424C38, experiences #4E7F55,
shopping #8E4A5B, essentials #3E6474.

## Type
- Display (Arabic and English): **Readex Pro** variable (OFL, Fontsource) — weights 160–700 plus the HEXP width axis,
  which animates Latin headlines only; HEXP breaks the visual joining of Arabic, so Arabic is forced to HEXP 0 (`tokens.css`).
- Body: IBM Plex Sans Arabic. Data labels (coordinates, counts, distances): IBM Plex Mono.
- All fonts are self-hosted; the display face for the page language is preloaded to avoid layout shift.

## Imagery
- No photos until licensed. The home page uses data as imagery: the SRTM terrain (`public/terrain/`, built by
  `scripts/terrain/build_terrain.py`), Overture roads, and per-place vignettes (real roads within 1.4 km and the bearing to UNS).
- Inner pages keep the generative place artwork (`PlaceArt.astro`).
- Photos only with a clear licence and credit (`image.license`, `image.credit`). No stock photos of the property in Phase One.

## Icons
Original 24 px stroke icons in `src/config/icons.ts`. Keep 1.8 px stroke, round caps and joins.
