# Architecture

Static site, no server, no database, no accounts.

```
src/data/*.json ──► src/lib/schema.ts (zod) ──► src/lib/data.ts (parse, validate, enrich)
                                                   │ distance from UNS, walking routes, search haystack
                                                   ▼
                          Astro pages (build time, ar + en) ──► dist/ (HTML, CSS, JS)
                                                   │
                       embedded compact JSON payload per page
                                                   ▼
             Client: map-explorer.ts (MapLibre, lazy) · saved-ui.ts · personal.ts (localStorage)
```

- **Framework**: Astro 7 (static output), TypeScript strict, zod 4 for schemas.
- **Routing**: `src/pages/[...lang]/` with `langPaths()` → `/` (ar) and `/en/`. Place pages `places/[slug]`, itineraries `plan/[id]`.
- **i18n**: `src/i18n/ui.ts` holds all UI strings; content is bilingual in data. `dir`/`lang` set per page; hreflang alternates.
- **Data loading**: `import.meta.glob` (eager) over JSON; invalid data fails the build. `scripts/validate-data.ts` runs the same checks standalone.
- **Map**: see [MAP_ARCHITECTURE.md](MAP_ARCHITECTURE.md). MapLibre is dynamically imported only when a map is on screen.
- **Personal data**: `src/lib/storage.ts` → `localStorage` keys `uns:v1:saved`, `uns:v1:plan`, `uns:v1:prefs`; a `uns:storage` event keeps every widget in sync. Plans are shared as `?stops=a,b,c`.
- **SEO**: canonical, hreflang, Open Graph, JSON-LD (WebSite, Place types, BreadcrumbList, ItemList, TouristTrip, FAQPage), sitemap via `@astrojs/sitemap`. `robots.txt` and `<meta robots>` block indexing unless `PUBLIC_ALLOW_INDEXING=true`.
- **No JS fallback**: lists, place pages, itineraries and essentials are plain HTML; the map and personal lists enhance progressively.

## Configuration
| Env var | Default | Purpose |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | `https://uns-residence.example` | canonical/OG/sitemap base |
| `PUBLIC_ALLOW_INDEXING` | unset (noindex) | allow search engines in production |
| `PUBLIC_MAP_STYLE_URL` | OpenFreeMap Positron | swap basemap provider |

No secret keys are used anywhere.
