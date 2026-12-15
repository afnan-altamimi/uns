# Deployment

**Nothing is publicly deployed.** Public deployment, a custom domain and indexing all require the owner's approval.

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
