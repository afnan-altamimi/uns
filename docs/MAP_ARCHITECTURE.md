# Map architecture

## Engine and basemap
- **MapLibre GL JS 6** (open source, BSD). Arabic is shaped natively; no RTL plugin.
- Loaded lazily (`import('maplibre-gl')`) with the worker URL set explicitly (`?url` import + `setWorkerUrl`). Embedded maps load when scrolled into view.
- **Basemap**: OpenFreeMap "Positron" vector style — free, no API key, OSM data. Override with `PUBLIC_MAP_STYLE_URL`.
  OpenFreeMap has no SLA; for production consider a paid provider (MapTiler, Stadia) — this would be a recurring cost and needs owner approval.
- **Offline fallback**: if the style fails before load, `public/map/fallback-style.json` is used: plain land colour plus
  `public/map/roads.geojson` (9,197 major roads from Overture Maps, ODbL, ~81 KB gzipped). A banner explains the simplified map.
- Labels follow the page language (`name:ar` / `name:en`); the brand style tints the basemap.

## Layers (top to bottom)
`place-label` · `place-icon` (category icons rasterised from our SVG paths) · `place-dot` · `place-halo` (selection) ·
`cluster-count` · `clusters` · `radius-line` · `radius-fill`. The UNS property is an HTML marker.

## Features
Clustering · bilingual search (normalised Arabic/Latin) · group and category filters · distance filters 1/3/5/10 km/all
(straight line, drawn as a circle) · featured / family / saved / indoor-outdoor / price toggles · list ↔ map sync ·
fit to results · reset to UNS · optional geolocation (asks only on tap, never stored) · fullscreen · mobile bottom sheet
with map/list toggle · URL state (`q, g, cat, r, featured, family, saved, place`) · Google Maps directions from UNS.

## Distances
- **Straight line**: haversine at build time from the property coordinates; always labelled.
- **Walking**: Dijkstra over Overture road segments (motorways excluded), 4.5 km/h, plus snap distances.
  Shown as "walking" on cards only when ≤ 1.5 km; the Around page lists the nearest routes as estimates.
  Current result: no place is within 1.5 km by route (nearest ≈ 1.5–1.8 km), so no place is labelled walkable.
- **Driving**: not computed; we link to Google Maps directions instead of inventing times.

## Attribution
OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors (ODbL); roads and places © Overture Maps Foundation (ODbL/CDLA). Shown in the map control and on the About page.
