# 03 — Scoring method: separating fame from quality

Each candidate place gets nine scores from 0 to 3. They are written in the place file (proposed `assessment` block,
see 12) so the reason a place is featured is visible and can be reviewed.

| # | Criterion | 0 | 3 | Source of evidence |
|---|---|---|---|---|
| Q | **Experience quality** | No evidence on food/experience | Two or more independent sources describe a specific good thing (dish, view, activity) | Creator captions, reviewer posts, owner/editor visit notes |
| P | **Social popularity** | Not found | Repeated across several accounts in 12 months | 02-sources.md mentions |
| I | **Independent repeat recommendations** | Only paid or the business itself | 3+ independent creators | `kind` column in sources |
| R | **Recency** | Last mention >24 months | Mentioned in last 90 days, or a season event now | Video id date, news date |
| U | **Uniqueness to Madinah** | Chain available everywhere | Only exists here (Ajwa haraj, Uhud, Madani breakfast) | Editorial |
| V | **Value for money** | Reports of poor value | Free or clearly good value | Sources only; no invented prices |
| F | **Visitor fit** | Hard to reach, needs local knowledge, unclear rules | Easy for a first-time visitor, family, or UNS guest | Distance, booking, opening clarity |
| T | **Reliability of information** | Location or opening unconfirmed | Google-link coordinates + hours from an official or recent source | `verificationStatus`, `coordinateSource`, `lastVerified` |
| L | **Local importance** | None | Religious, historic or civic landmark | Wikidata, MDA, history |

## Two separate numbers

- **Fame** = P + I + R (max 9). How much people are talking about it.
- **Merit** = Q + U + V + F + L (max 15). How good and right it is for our visitor.
- **T (reliability)** is a gate, not a score: if T < 2 the place cannot be published, whatever its fame.

## How the numbers decide placement

| Merit | Fame | Placement |
|---|---|---|
| ≥ 10 | any | Eligible for **Top picks** and collections |
| ≥ 10 | ≤ 2 | Also eligible for the "Locals' quiet favourites" collection |
| 7–9 | ≥ 6 | "Trending now" only, with date of the trend |
| < 7 | ≥ 6 | Not featured. Hype without merit. |
| any landmark (L = 3) | any | Always in Discover, even with zero social presence |
| services | any | Map utility layer only |

Rules that override the numbers:

1. A place backed only by paid posts gets I = 0 and cannot enter Top picks.
2. Nothing is called "best" in copy. The guide says *why* (the evidence), not a superlative.
3. A score never appears to visitors as a rating. Visitors see reasons, not numbers.

## Example scoring

| Place | Q | P | I | R | U | V | F | T | L | Fame | Merit | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Al-Hay, Al-Mughaisilah | 2 | 3 | 3 | 3 | 3 | 2 | 2 | 1→verify | 2 | 9 | 11 | Top pick once location is verified |
| Maqsad Quba | 2 | 3 | 2 | 2 | 2 | 2 | 3 | 1→verify | 1 | 7 | 10 | Top pick in the Quba outing |
| Al-Mirbad Farm | 2 | 2 | 2 | 2 | 2 | 2 | 3 | 1→verify | 1 | 6 | 10 | Top pick for UNS guests (same district) |
| As-Safiyyah Museum | 2 | 2 | 2 | 1 | 3 | 3 | 3 | 3 | 1 | 5 | 12 | Top pick near the Haram |
| Glitter Farm | 0 | 1 | 0 | 2 | 1 | 0 | 1 | 0 | 0 | 3 | 2 | Not featured (ad-only) |
| Generic chain café | 0 | 0 | 0 | 0 | 0 | 1 | 2 | 1 | 0 | 0 | 3 | Internal |
| Masjid al-Qiblatayn | 3 | 1 | 1 | 1 | 3 | 3 | 3 | 3 | 3 | 3 | 15 | Always in Discover |

Scores are initial editorial judgements from this study; they must be reviewed by the owner before publishing.
