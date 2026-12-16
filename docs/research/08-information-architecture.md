# 08 — New information architecture (Deliverable 8)

## Today

13 navigation keys (`src/config/navigation.ts`): home, map, around, discover, restaurants, cafes, heritage,
experiences, shopping, plan, essentials, saved, about. Five in the top bar, seven in an "explore" group, four in "plan".
Restaurants, cafés, heritage, experiences and shopping are separate pages built on overlapping categories.
"Around UNS" duplicates the map. Ten fixed itineraries overlap (first-time, one-day, two-day, three-day, five-day,
relaxed, family, food, heritage, religious).

## Proposal: three sections

| # | Arabic | English | Job | Replaces |
|---|---|---|---|---|
| 1 | **اكتشف** | **Discover** | "What is worth it?" Curated outings, collections and one search over everything | discover, restaurants, cafes, heritage, experiences, shopping |
| 2 | **الخريطة** | **Map** | "What is near me / near UNS, now?" | map, around |
| 3 | **زيارتك** | **Your visit** | "How do I spend my days and get around?" Plans, saved, practical info | plan, essentials, saved |

Home and settings (language, about) are outside the count. "About" moves to the footer. Saved is reached from
Your visit and the heart icon; it is not its own section.

### Why not alternatives

- **"Today / Explore / Plan"** — "Today" is attractive but becomes empty or stale when hours are not verified. It is
  better as a *mode* inside the Map ("now" filter) and on the home page.
- **"Eat / See / Do"** — brings back overlapping categories (is Al-Mirbad "eat" or "do"?). Rejected.
- **Two sections (Discover + Map) with plans inside Discover** — hides practical info that pilgrims need fast.

## Inside each section (no deep menus)

### Discover
- One search field (Arabic and English, aliases, dishes: "كبدة", "عجوة", "قهوة").
- 4 filters in one row: **When** (now / morning / evening / Friday), **With** (family / friends / alone),
  **Distance** (walk from Haram / near UNS / drive), **Type** (outing, food, landmark, nature, shopping).
- Collections (editorial, data-driven), for example: *Your first evening* · *Between two prayers* · *Taste of Madinah* ·
  *New this winter* · *Locals' quiet favourites* · *With children* · *Day trips*.
- Place sheet (see 05).

### Map
- Starts on the visitor's location (after permission) or on UNS.
- Area clusters: Haram · Quba · Uhud · Al-Mughaisilah/Al-Hay · King Fahd Park/Al-Ihn · Al-Aziziyah · Jabal Ayr.
- Same 4 filters as Discover, plus a **"services"** toggle (pharmacy, supermarket, ATM, hospital, fuel, mosque).
- "Build an outing": pick 2–4 stops → ordered route → open in Google/Apple Maps.

### Your visit
- **Plans:** 3 instead of 10 — *One day*, *Three days*, *With family*. Each is made of outings, editable.
- **Saved** (local to the device, as today).
- **Practical:** arriving & getting around (airport, train, buses 400/130/390), Prophet's Mosque practicalities, health
  and emergency, prayer times, dress and etiquette, weather by month.

## URL proposal (keeps both languages and existing place pages)

| New | Notes |
|---|---|
| `/` , `/en/` | Home (hero kept) |
| `/discover/` | With query/filter state in the URL (`?when=evening&with=family`) |
| `/discover/c/<collection>/` | Static collection pages, shareable |
| `/places/<slug>/` | Unchanged |
| `/map/` | `?near=uns` replaces `/around/` |
| `/visit/` , `/visit/plan/<id>/`, `/visit/saved/` | Replaces `/plan/`, `/essentials/`, `/saved/` |

Old URLs (`/restaurants/`, `/cafes/`, `/heritage/`, `/experiences/`, `/shopping/`, `/around/`, `/essentials/`) redirect
to the matching filter, so shared links keep working.
