/** Grouped navigation. Keys map to UI.nav labels and to page paths. */
export type NavKey =
  | 'home' | 'map' | 'around' | 'discover' | 'restaurants' | 'cafes' | 'heritage'
  | 'experiences' | 'shopping' | 'plan' | 'essentials' | 'saved' | 'about';

export const NAV_PATH: Record<NavKey, string> = {
  home: '',
  map: 'map',
  around: 'around',
  discover: 'discover',
  restaurants: 'restaurants',
  cafes: 'cafes',
  heritage: 'heritage',
  experiences: 'experiences',
  shopping: 'shopping',
  plan: 'plan',
  essentials: 'essentials',
  saved: 'saved',
  about: 'about',
};

/** Top bar shows these; the rest live in the grouped menu. */
export const PRIMARY_NAV: NavKey[] = ['map', 'around', 'discover', 'plan', 'essentials'];

export const NAV_GROUPS: { key: 'explore' | 'plan' | 'uns'; items: NavKey[] }[] = [
  { key: 'explore', items: ['map', 'discover', 'restaurants', 'cafes', 'heritage', 'experiences', 'shopping'] },
  { key: 'plan', items: ['around', 'plan', 'essentials', 'saved'] },
  { key: 'uns', items: ['home', 'about'] },
];

/** Mobile bottom tab bar. */
export const TAB_NAV: { key: NavKey; icon: string }[] = [
  { key: 'home', icon: 'home' },
  { key: 'map', icon: 'map' },
  { key: 'discover', icon: 'pin' },
  { key: 'plan', icon: 'clock' },
  { key: 'saved', icon: 'heart' },
];
