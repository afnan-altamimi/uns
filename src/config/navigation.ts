/**
 * Three sections, nothing more (owner-approved IA, 2026-12-16):
 * Discover (what is worth it), Map (what is near me), Your visit (plans, saved, practical).
 * Home and About sit outside the count.
 */
export type NavKey = 'home' | 'discover' | 'map' | 'visit' | 'about';

export const NAV_PATH: Record<NavKey, string> = {
  home: '',
  discover: 'discover',
  map: 'map',
  visit: 'visit',
  about: 'about',
};

/** The three main sections, in order. */
export const PRIMARY_NAV: NavKey[] = ['discover', 'map', 'visit'];

/** Mobile bottom tab bar. */
export const TAB_NAV: { key: NavKey; icon: string }[] = [
  { key: 'home', icon: 'home' },
  { key: 'discover', icon: 'pin' },
  { key: 'map', icon: 'map' },
  { key: 'visit', icon: 'clock' },
];

/** One-line promise of each section, for the menu. */
export const NAV_PROMISE: Record<'discover' | 'map' | 'visit', { ar: string; en: string }> = {
  discover: { ar: 'ما يستحق: مشاوير ومختارات وبحث واحد لكل شيء.', en: 'What is worth it: outings, collections and one search for everything.' },
  map: { ar: 'ما حولك أو حول الأنس الآن، وكوّن مشوارك.', en: 'What is around you or UNS right now, and build your own outing.' },
  visit: { ar: 'خطط جاهزة، ومحفوظاتك، والمعلومات العملية.', en: 'Ready plans, your saved places, and the practical information.' },
};
