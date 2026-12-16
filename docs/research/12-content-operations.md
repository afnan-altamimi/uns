# 12 — Keeping the guide current without code changes (Deliverable 12)

## Goal

New places, trends, season events, hours, closures and collections can be updated by editing data files (or a simple
form later), reviewed, and published by the existing CI on push to `main`. No component or page code changes.

## Data model additions (proposed)

| File / field | Purpose |
|---|---|
| `src/data/collections/<id>.json` | A collection = title (ar/en), promise line, rule or list of slugs, season window, order |
| `src/data/outings/<id>.json` | An outing = ordered stops (slugs), duration, best time, family, booking, notes |
| `src/data/seasons/<id>.json` | Season window + official calendar link (e.g. Winter 2026–27, MDA) |
| place `layer` | `discover` / `map` / `visit` / `internal` (replaces hiding by hand) |
| place `assessment` | The 9 scores from 03 + reviewer + date |
| place `inside` | Experiences inside a destination (café, breakfast, kids' area…) |
| place `social` | Links to original posts: url, platform, creator, date, `paid` flag |
| place `hours.checked` | Date the hours were last confirmed; drives "open now" confidence |
| place `status` | `open` / `temporarily-closed` / `closed` / `seasonal` |

All new fields go through `src/lib/schema.ts` so CI rejects broken data, as today.

## Cadence

| Every | What | How |
|---|---|---|
| Week (in season) | New-this-week check | Search the local discovery accounts and MDA calendar; add candidates to `docs/research/data/sources.jsonl` |
| 2 weeks | Collections | Re-score candidates; rotate *New this winter* |
| Month | Hours and closures for Top picks | Check Google link / latest post; update `hours.checked` |
| Season start | Season file + seasonal collections | Nov (winter), Ramadan, Eid, summer |
| Quarter | Full review of `discover` layer | Anything with `lastVerified` > 120 days drops to `map` automatically until re-checked |

## Automatic safety rules (build time)

1. A place in `discover` with `lastVerified` older than 120 days is **not** featured (build warns, does not fail).
2. "Open now" only if `hours.checked` ≤ 90 days.
3. A *Trending* badge needs ≥ 3 independent `social` links dated in the last 14 days.
4. A `social` link marked `paid` never counts towards trending or Top picks.
5. `status: closed` removes the place from every list and shows a short note on its page.

## Inputs we accept

- Links sent by the owner (TikTok, Instagram, Google Maps). Google links are the preferred way to fix coordinates.
- Visitor "report a mistake" (once the owner decides the channel).
- The research log (`sources.jsonl`) and its renderer (`scripts/research/sources_md.py`).

## Later, optional

A tiny admin page (static, local only) or a GitHub issue form that writes the JSON, so that the owner can add a place
from her phone. No paid CMS.
