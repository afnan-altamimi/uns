// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const site = process.env.PUBLIC_SITE_URL ?? 'https://uns-residence.example';
// Sub-path for GitHub Pages project sites (e.g. '/uns'); '/' everywhere else.
const base = process.env.PUBLIC_BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Fetch the next page when a link is hovered or focused, so page changes feel instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'ar', locales: { ar: 'ar-SA', en: 'en' } },
    }),
  ],
  vite: {
    build: { chunkSizeWarningLimit: 1200 },
  },
});
