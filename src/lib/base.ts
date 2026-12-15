/**
 * Base-path helpers. The site can be served from a sub-path (GitHub Pages
 * project site: /uns/) via Astro's `base` option; every internal URL goes
 * through these so the same code works at "/" and at "/uns/".
 */
const RAW = import.meta.env.BASE_URL ?? '/';
export const BASE = RAW.endsWith('/') ? RAW : `${RAW}/`;

/** Prefix a site-root path ("/brand/x.png" or "brand/x.png") with the base. Absolute URLs pass through. */
export function withBase(path: string): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) return path;
  return BASE + path.replace(/^\/+/, '');
}

/** Remove the base from a pathname, returning a site-root path that starts with "/". */
export function stripBase(pathname: string): string {
  if (BASE !== '/' && (pathname + '/').startsWith(BASE)) return '/' + pathname.slice(BASE.length);
  return pathname;
}
