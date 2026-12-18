# Content guidelines

1. **Never fabricate.** No invented places, hours, prices, phone numbers, ratings, reviews or photos. Unknown → leave empty; the UI shows "Not available yet".
2. **Cite.** Every place has ≥1 source with an access date. Changeable facts in guides (Rawdah, buses, emergency numbers) carry a source and a "last checked" date.
3. **No first-hand claims.** Never say UNS or its owner visited, tasted or tested a place. Use "known for", "listed as", "sources describe".
4. **Write originally.** Do not copy descriptions from other sites; summarise in our own words in both languages.
5. **Separate history from tradition.** Use "it is reported/narrated" for traditions; cite the source on the place page.
6. **Distances.** Straight-line distances are always labelled "خط مستقيم / straight line". "Walking" appears only with a network route from `walking.json`, labelled as an estimate. Nothing is called "walking distance" above 1.5 km by route.
7. **Verification status** must be honest: `verified` (official/primary source confirms identity + location), `partially-verified`, `needs-verification`.
8. **Arabic first.** Write Arabic naturally (not translated word for word); English mirrors meaning. Use Western digits in data, locale digits in UI.
9. **Respect.** Religious sites described with care; etiquette advice is practical, not preachy.
10. **No booking language.** The property is "in preparation"; never "book now", prices or availability.

## Guide content (2026-12 rebuild)
- **Outings** (`src/data/outings/*.json`): 2–5 stops in one area, each a built place; promise (one line), why,
  duration, best time, `when` tags, family, booking note only if needed, tips, sources. Keep sources pointing at what
  supports each stop. Never claim UNS visited.
- **Tastes** (`src/data/tastes/`): a dish or product and where to try it (built places), with at least one source.
- **Collections** (`src/data/collections/`): 2+ items (outing / place / taste); optional `from`/`to` dates hide them
  outside a season.
- **Season** (`src/data/seasons/`): dated highlights that link to the official calendar; the site hides past ones.
- **Place fields**: `layer`, `inside`, `social` (link and credit the creator; set `paid` for ads; never copy text or
  invent engagement), `pinPrecision: area` when the pin marks a district, `when` tags. Edit them in
  `scripts/authoring/destinations.py` (new places) or `curation.py` (existing places), then run `run_all.py`.
- Verify a new place's pin against a Google-derived listing (e.g. Wanderlog place pages) or OSM, and check it is not
  closed before publishing.

## Photos
- Only real photos of the same place, with a free licence (CC0, public domain, CC BY, CC BY-SA). No AI images, no
  stock, no photo of a different restaurant or café, no copies of social-media posts.
- Pipeline: `scripts/images/candidates.py` (Actions, `image-jobs` branch, manual run) searches Commons and Openverse
  and publishes contact sheets to `image-candidates`. A person (or Claude) looks at every candidate and writes the
  chosen file into `src/data/images/selection.json` with Arabic and English alt text. `scripts/images/build.py`
  (Actions, on push of the selection to `image-jobs`) refuses non-free licences, makes AVIF/WebP at 480/720/960/1600 and
  a blurred preview, and publishes `images/` + `images.json` to `image-assets`; copy them into `public/images/` and
  `src/data/generated/images.json` and look at each result before committing.
- Wider search: `scripts/images/candidates2.py` (push-triggered) adds Commons text search and cuts four flat views out
  of each 360° panorama near the place; a chosen view is built from the original with `"equirect": {yaw, fov, pitch}`
  (pitch positive looks up).
- Illustrations: where a venue has no photo of its own, a free photo of what it serves (ids `dish-*`, `farm-*`,
  mapped in `ILLUSTRATION_FOR`, `src/lib/photos.ts`) may be shown, marked `illustrative` with a caption, and always
  labelled "صورة توضيحية" on screen. Never for landmarks, never presented as the venue.
- Videos: creators' TikTok posts already listed in a place's `social` show on its page through TikTok's official
  Embed Player, loaded only when the visitor taps. Never download or re-host them.
- Credit (author, licence, source page) is shown on the place page under "Details and sources" and in `images.json`.
