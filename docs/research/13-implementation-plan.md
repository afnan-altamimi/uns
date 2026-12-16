# 13 — Implementation plan, after approval (Deliverable 14)

Nothing here starts before the owner approves the study. Work happens on `develop`; `main` only after the owner
approves the result. Each phase is reversible and ships on its own.

## Phase 0 — Owner decisions (before any code)

1. Approve the 3-section IA (Discover / Map / Your visit) or pick an alternative from 08.
2. Approve the outing-first approach and the initial list of 7 outings (04-A).
3. Approve the DB decisions (06), in particular removing 15 places from the public guide (kept internally).
4. Decide the corrections channel and the photo approach (still open).
5. Optional: allow `www.tiktok.com`, `www.instagram.com`, `www.snapchat.com`, `story.snapchat.com`, `www.google.com`
   in the environment, so verification can be done directly.

## Phase 1 — Verify the top content (data only)

- Get Google-link coordinates and current hours for the 7 outings' stops (Al-Hay, Maqsad Quba, Al-Mirbad, Jabal Ayr
  summit, Social Farm, Hadaeq Munawwara, dates market).
- Resolve: is "Madinah Heritage Quarter" = Al-Hay? Is `central-dates-market` the new market?
- Add the new places through `scripts/authoring/` (not by hand-editing JSON).
- Output: data PR to `develop`, no UI change. Live site unchanged.

## Phase 2 — Data model & schema

- Add `collections`, `outings`, `seasons`, and place fields (`layer`, `assessment`, `inside`, `social`, `hours.checked`,
  `status`) with schema validation and unit tests.
- Migrate the 73 places' `layer` from `docs/research/data/db-evaluation.json`.

## Phase 3 — Discover

- Single Discover page with search, chips and collections; three card types.
- Redirects from the five category pages and `/around/`.
- Tests: search normalisation (Arabic), filters, redirects, RTL/LTR.

## Phase 4 — Map

- UNS/near-me start, clusters, services toggle, place sheet, build-an-outing, Now mode.
- Keep lazy MapLibre and the offline fallback; Playwright still blocks the tile host.

## Phase 5 — Your visit

- Three plans built from outings; saved; practical pages (arrival, transport routes 400/130/390, health, Prophet's
  Mosque practicalities).

## Phase 6 — Home after the hero

- Replace chapters/journeys/closing with the 4 blocks of 10. Hero code untouched.
- Re-run `docs/perf/bench.cjs` before/after; the hero numbers must not regress.

## Phase 7 — Content operations

- Build-time freshness rules (12), a short editor guide in `docs/CONTENT_GUIDELINES.md`, and the first weekly
  update in season.

## Definition of done (each phase)

`npm run validate && npm run check && npm run lint && npm test && npx astro build && npx playwright test --trace off`
all pass; screenshots in Arabic and English, mobile and desktop, shared with the owner before merging to `main`.

## Rough size

| Phase | Size |
|---|---|
| 1 | Data work; depends on access to Google links |
| 2 | Small |
| 3 | Medium |
| 4 | Medium–large |
| 5 | Small–medium |
| 6 | Medium |
| 7 | Small |
