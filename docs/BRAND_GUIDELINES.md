# Brand guidelines

## Name
- Arabic: **سكن الأنس** — English: **UNS Residence**. Always pair the two in the logo lock-up.
- "الأنس" = familiarity, companionship, peace. Tone: warm, calm, precise, never salesy.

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
- Arabic display: Reem Kufi (variable). Arabic/Latin body: IBM Plex Sans Arabic. English display: Fraunces (variable).
- All fonts are self-hosted via Fontsource (OFL); no third-party font requests.

## Imagery
- Original SVG illustrations (`ArchArt.astro`) and category-coloured placeholders.
- Photos only with a clear licence and credit (`image.license`, `image.credit`). No stock photos of the property in Phase One.

## Icons
Original 24 px stroke icons in `src/config/icons.ts`. Keep 1.8 px stroke, round caps and joins.
