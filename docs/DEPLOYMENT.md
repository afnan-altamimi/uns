# Deployment

## Production (approved by the owner on 2026-12-15)
- `main` is the production branch. Hosting: **Cloudflare Pages** (free plan) connected to the private GitHub repo, so every push to `main` deploys automatically; other branches get private-looking preview URLs.
- Build settings: framework preset *Astro*, build command `npm run build`, output directory `dist`, Node from `.nvmrc` (22).
- Environment variable (Production): `PUBLIC_SITE_URL=https://<project>.pages.dev`. Do **not** set `PUBLIC_ALLOW_INDEXING` until the owner approves indexing.
- Indexing is blocked three ways: `<meta name="robots" content="noindex">`, `robots.txt` Disallow, and the `X-Robots-Tag` header in `public/_headers`.
- No domain purchase, no paid plan.

Earlier note (before approval): public deployment, a custom domain and indexing all require the owner's approval.

## Private preview (now)
### GitHub Codespaces (recommended)
1. On GitHub, open the repo → **Code** → **Codespaces** → **Create codespace on develop**.
2. `.devcontainer/devcontainer.json` installs dependencies, builds, and serves the site on port 4321.
3. The forwarded port is **private** by default (only you, signed in to GitHub). Do not change it to public.

Codespaces includes a monthly free usage quota for personal accounts; usage beyond it is billed. Stop the codespace when done.

### Local
```bash
npm ci && npm run build && npm run preview   # http://localhost:4321
```

### CI artifact
Each CI run uploads the built `dist/` as an artifact (7 days). Download it and open with any static server.

## Production (future, needs approval)
The output in `dist/` is plain static files and can be hosted anywhere:

| Option | Notes |
| --- | --- |
| Cloudflare Pages / Netlify / Vercel | Free tiers suit this site; connect the repo or upload `dist/`; can stay private-repo |
| GitHub Pages | Pages sites are **public** even from a private repo, and private-repo Pages needs a paid plan |

Production checklist:
1. Owner approves host and domain.
2. Set `PUBLIC_SITE_URL=https://<domain>` and `PUBLIC_ALLOW_INDEXING=true` in the host's build settings only.
3. Optionally set `PUBLIC_MAP_STYLE_URL` to a provider with an SLA (recurring cost — approval needed).
4. `npm run build`, deploy `dist/`, then submit `sitemap-index.xml` to search consoles.

## Running costs
Current: **none** (static hosting free tier, OpenFreeMap tiles, no APIs with keys).
Possible future costs: paid map tiles at scale, a custom domain, Codespaces usage beyond the free quota.
