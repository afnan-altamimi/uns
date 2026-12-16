# 09 — Visitor journeys (Deliverable 9)

Designed around intents, not around the database. Each row shows the shortest path to a useful answer.

| Persona | Their question | Entry | Path (taps) | What they get |
|---|---|---|---|---|
| First-time visitor | "What must I not miss?" | Home → *Top picks* | 1 | 6 outings ordered by importance, landmarks first |
| One day only | "How do I spend one full day?" | Home → *Plan my day* → One day | 2 | Morning Haram + As-Safiyyah → Quba evening, with times between prayers |
| Family with kids | "Where can the kids enjoy it too?" | Discover → filter *With: family* | 2 | Al-Mirbad, Al-Tilal (outside food allowed), As-Safiyyah, King Fahd Park, Hadaeq Munawwara in season |
| Food & coffee seeker | "What should I eat here that I can't eat at home?" | Discover → *Taste of Madinah* | 1 | Madani breakfast, dates, heritage sweets, a short specialty-coffee list |
| Something different | "What do locals do that tourists don't?" | Discover → *Locals' quiet favourites* / *New this winter* | 1 | Jabal Ayr sunrise, Uhud hike, Al-Hay Friday Market, harrat trips |
| UNS guest | "What's good near where I'm staying?" | Home → *Near UNS* or Map `?near=uns` | 1 | Al-Mirbad (same district), Quba, King Fahd Park/Social Farm, essentials |
| Already out, "where now?" | "It's 8 pm, I'm in Quba, what now?" | Map → *Now* | 1 (+ location permission) | 3 options within 15 min, open-hours confidence shown |

## Intent → feature map

| Intent | Feature |
|---|---|
| What to do today | Home "Today in Madinah" strip: season events today + 3 outings suited to the time |
| Where now | Map "Now" mode |
| What's worth it | Top picks + reasons |
| What's near me | Map with location or UNS |
| What's new | *New this winter* collection, dated |
| How to spend a full day | Plans (1 day / 3 days / family) built from outings |

## Rules for every journey

- Location is requested **only** when the visitor taps "near me" (brief requirement).
- Every answer has an obvious next action: *Directions*, *Save*, *Add to my day*.
- No page in a journey needs more than one scroll on a phone to reach the first answer.
