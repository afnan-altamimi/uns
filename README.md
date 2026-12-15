# UNS Residence | سكن الأنس

A bilingual (Arabic first, English) visitor guide to Madinah built around an interactive map,
centred on the first UNS Residence property in Al Ihn district. **Phase One**: brand, guide
and map only. No booking, pricing or apartment pages.

> Private repository. Work happens on `develop`. Nothing is merged to `main` or deployed
> publicly without the owner's approval. Builds are `noindex` by default.

## Quick start

```bash
npm ci
npm run dev          # http://localhost:4321  (Arabic at /, English at /en/)
npm run build        # validates data, then builds static site into dist/
npm run preview      # serve dist/
```

Private preview: open the repo in **GitHub Codespaces** (`.devcontainer/` builds and serves the
site on a private forwarded port). See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Checks

| Command | What it does |
| --- | --- |
| `npm run validate` | Schema + data rules for every place and itinerary |
| `npm run check` | Astro/TypeScript type check |
| `npm run lint` | ESLint (TypeScript + Astro) |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright on desktop, iPhone and Android profiles, incl. axe accessibility |

CI runs all of these on every push to `develop` (`.github/workflows/ci.yml`).

## Where things live

```
src/config/       site, property, categories, navigation, icons
src/data/places/  one JSON file per place (the central database)
src/data/itineraries/  suggested plans
src/data/guides/  editorial copy (home, visitor essentials)
src/data/generated/walking.json  computed walking routes
src/lib/          schema, geo, search, validation, local storage
src/scripts/      client code (map explorer, saved places, my plan)
src/pages/[...lang]/  all routes for ar (/) and en (/en/)
scripts/          data validation, authoring, routing and brand tooling
docs/             project documentation (start with PROJECT_STATUS.md)
```

## Docs

[Vision](docs/PROJECT_VISION.md) · [Brand](docs/BRAND_GUIDELINES.md) · [Architecture](docs/ARCHITECTURE.md) ·
[Content](docs/CONTENT_GUIDELINES.md) · [Data schema](docs/DATA_SCHEMA.md) · [Map](docs/MAP_ARCHITECTURE.md) ·
[Sources](docs/RESEARCH_SOURCES.md) · [Decisions](docs/DECISIONS.md) · [Roadmap](docs/ROADMAP.md) ·
[Status](docs/PROJECT_STATUS.md) · [Tests](docs/TEST_REPORT.md) · [Deployment](docs/DEPLOYMENT.md)
