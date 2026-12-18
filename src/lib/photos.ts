/**
 * Licensed photos (see scripts/images/ and src/data/images/selection.json).
 * Each photo is self-hosted as AVIF + WebP at several widths, with a tiny
 * blurred preview, its author, licence and source page.
 */
import manifest from '../data/generated/images.json';
import { withBase } from './base';

export interface Photo {
  base: string;
  widths: number[];
  w: number;
  h: number;
  lqip: string;
  alt: { ar: string; en: string };
  credit: string;
  license: string;
  licenseUrl?: string;
  sourcePage: string;
  provider: string;
  /** CSS object-position, e.g. "50% 40%". */
  focus?: string;
  /** True when the photo illustrates what a place serves or sells, not the place itself. */
  illustrative?: boolean;
  /** For an illustration: what it shows, e.g. "Specialty coffee". */
  caption?: { ar: string; en: string };
}

const PHOTOS = manifest as Record<string, Photo>;
export const photoOf = (id: string): Photo | undefined => PHOTOS[id];
export const hasPhoto = (id: string) => !!PHOTOS[id];
export const srcset = (p: Photo, fmt: 'avif' | 'webp') => p.widths.map((w) => `${withBase(`${p.base}-${w}.${fmt}`)} ${w}w`).join(', ');
export const fallbackSrc = (p: Photo) => withBase(`${p.base}-${p.widths[Math.min(1, p.widths.length - 1)]}.webp`);
export const allPhotos = () => PHOTOS;

/**
 * Illustrations for places that have no licensed photo of their own: a real photo of
 * what they serve or sell (coffee, dates, a dish), always labelled as an illustration.
 * Keys are place ids; values are illustration ids in the manifest (dish-*, farm-*).
 */
const ILLUSTRATION_FOR: Record<string, string> = {
  'soul-specialty-coffee': 'dish-specialty-coffee',
  '44x-specialty-coffee': 'dish-specialty-coffee',
  'kiffa-ring-road': 'dish-specialty-coffee',
  'agate-al-qaswa': 'dish-saudi-coffee',
  'swiss-butter': 'dish-steak',
  'bahrya-seafood': 'dish-seafood',
  'central-dates-market': 'dish-dates',
  'reef-al-bustan': 'dish-ajwa',
  'al-hayy-mughaisilah': 'dish-breakfast',
  'salman-al-farsi-farm-and-faqir-well': 'farm-palms',
};

/** The place's own photo, else a labelled illustration, else nothing. */
export function visualOf(id: string): Photo | undefined {
  const own = PHOTOS[id];
  if (own) return own;
  const ill = ILLUSTRATION_FOR[id] ? PHOTOS[ILLUSTRATION_FOR[id]] : undefined;
  return ill ? { ...ill, illustrative: true } : undefined;
}
/** 2 = own photo, 1 = illustration, 0 = none (for sorting). */
export const visualRank = (id: string) => (PHOTOS[id] ? 2 : visualOf(id) ? 1 : 0);
