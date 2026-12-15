# Deployment

## Production (approved by the owner on 2026-12-15)
- `main` is the production branch. Hosting: **GitHub Pages** (free), the same way as the owner's personal site (public repo, branch deploy). The owner chose to make this repo public for it, because Pages on a private repo needs a paid plan. Cloudflare and Vercel were rejected.
- Live URL: **https://afnan-altamimi.github.io/uns/** (project site, no custom domain, no purchase).
- Automatic deploy: the `deploy` job in `.github/workflows/ci.yml` runs on every push to `main` after the checks and Playwright pass. It builds with `PUBLIC_BASE_PATH=/uns` and `PUBLIC_SITE_URL=https://afnan-altamimi.github.io`, runs `scripts/deploy/check-base-links.mjs /uns`, and force-pushes `dist/` (plus `.nojekyll`) to the `gh-pages` branch.
- Repo setting (one time): Settings → Pages → Source *Deploy from a branch*, branch `gh-pages`, folder `/ (root)`.
- Sub-path: Astro `base` comes from `PUBLIC_BASE_PATH` (default `/`). Every internal URL goes through `src/lib/base.ts` (`withBase`, `stripBase`) or `href()`/`altPath()`; the manifest uses relative paths; the map fallback rewrites its roads URL at runtime.
- Indexing is blocked by `<meta name="robots" content="noindex">` on every page. `robots.txt` is at `/uns/robots.txt`, which crawlers do not read for a project site, and GitHub Pages cannot send custom headers, so the meta tag is the active control. Do **not** set `PUBLIC_ALLOW_INDEXING` until the owner approves indexing.
- No domain purchase, no paid plan. A custom subdomain later would need a CNAME file, a DNS record by the owner, and `PUBLIC_BASE_PATH=/`.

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
| Cloudflare Pages / Netlify / Vercel | Free tiers suit this site; rejected by the owner (2026-12-15) in favour of GitHub Pages |
| GitHub Pages | Pages sites are **public** even from a private repo, and private-repo Pages needs a paid plan |

Production checklist:
1. Owner approves host and domain.
2. Set `PUBLIC_SITE_URL=https://<domain>` and `PUBLIC_ALLOW_INDEXING=true` in the host's build settings only.
3. Optionally set `PUBLIC_MAP_STYLE_URL` to a provider with an SLA (recurring cost — approval needed).
4. `npm run build`, deploy `dist/`, then submit `sitemap-index.xml` to search consoles.

## Running costs
Current: **none** (static hosting free tier, OpenFreeMap tiles, no APIs with keys).
Possible future costs: paid map tiles at scale, a custom domain, Codespaces usage beyond the free quota.
