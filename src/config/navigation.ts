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
  discover: { ar: 'وجهات ومعالم وموائد وقهوة، اخترناها لك.', en: 'Places, landmarks, tables and coffee, chosen for you.' },
  map: { ar: 'المدينة كلها، من باب سكن الأنس.', en: 'The whole city, from the door of UNS.' },
  visit: { ar: 'خطط جاهزة، ومحفوظاتك، وما تحتاجه قبل أن تخرج.', en: 'Ready plans, your saved places, and what to know before you go.' },
};
