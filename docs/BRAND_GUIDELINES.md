# Brand guidelines

## Name
- Arabic: **سكن الأنس** — English: **UNS Residence**. Always pair the two in the logo lock-up.
- Tagline: **للمدينة أُنسٌ آخر** (English: *Madinah, with a warmth of its own*). It anchors the home hero and footer.
- "الأنس" = familiarity, companionship, peace. Tone: warm, calm, precise, never salesy.

## Creative direction (v2, 2026-12-15)
Editorial and cinematic rather than hotel or directory: oversized type, minimal copy, long-scroll narrative,
large calm sections, few cards, thin rules instead of boxes, dark "night" sections (#20251B) for rhythm,
refined motion (reveal on scroll, drawn rings, pulsing UNS marker) that respects reduced-motion.
Avoid heritage ornament, crowded grids and booking-style UI.

## Logo (`public/brand/`)
- `emblem.svg`: an arch (Madinah's mosques and doorways) with a sand door and a brown lamp dot (welcome, light).
- `logo-horizontal(-reverse).svg`, `logo-stacked(-reverse).svg`: emblem + wordmark. The Arabic wordmark is
  Reem Kufi, shaped with HarfBuzz and outlined to paths (`scripts/brand/build_logo.py`) so it renders identically everywhere.
- Raster assets (OG image, PWA icons) are rendered by `scripts/brand/render_raster.mjs`.
- Clear space: at least the lamp-dot diameter × 4 around the logo. Do not recolour outside the palette, stretch or add effects.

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
- Display (Arabic and English): **Alexandria** variable — light/regular weights at very large sizes (`--t-hero`, `--t-xxl`, `--t-xl`).
- Body: IBM Plex Sans Arabic. Logo wordmark: Reem Kufi (logo only).
- All fonts are self-hosted via Fontsource (OFL); no third-party font requests.

## Imagery
- Until photos are licensed: generative brand artwork (`PlaceArt.astro`) — soft light, distance-ring arcs and the category glyph, unique per place — and the data-driven hero field (`HeroField.astro`) that plots every place at its true bearing and distance from UNS.
- Photos only with a clear licence and credit (`image.license`, `image.credit`). No stock photos of the property in Phase One.

## Icons
Original 24 px stroke icons in `src/config/icons.ts`. Keep 1.8 px stroke, round caps and joins.
