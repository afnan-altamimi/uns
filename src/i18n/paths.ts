import type { Lang } from './ui';
/** getStaticPaths helper for src/pages/[...lang]/ routes: "/" (ar) and "/en/". */
export function langPaths() {
  return [
    { params: { lang: undefined }, props: { lang: 'ar' as Lang } },
    { params: { lang: 'en' }, props: { lang: 'en' as Lang } },
  ];
}
