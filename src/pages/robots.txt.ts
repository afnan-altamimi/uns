import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { withBase } from '../lib/base';
/** Development previews block all crawlers; production allows them and lists the sitemap. */
export const GET: APIRoute = () => {
  const body = SITE.noindex
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL(withBase('sitemap-index.xml'), SITE.url).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
