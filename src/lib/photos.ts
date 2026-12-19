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
}

const PHOTOS = manifest as Record<string, Photo>;
export const photoOf = (id: string): Photo | undefined => PHOTOS[id];
export const hasPhoto = (id: string) => !!PHOTOS[id];
export const srcset = (p: Photo, fmt: 'avif' | 'webp') => p.widths.map((w) => `${withBase(`${p.base}-${w}.${fmt}`)} ${w}w`).join(', ');
export const fallbackSrc = (p: Photo) => withBase(`${p.base}-${p.widths[Math.min(1, p.widths.length - 1)]}.webp`);
export const allPhotos = () => PHOTOS;
/** Extra photos of the same place (keys "<id>--g2" … "<id>--g6"), shown as a small gallery on its page. */
export const galleryOf = (id: string): Photo[] => [2, 3, 4, 5, 6].map((n) => PHOTOS[`${id}--g${n}`]).filter((x): x is Photo => !!x);

/**
 * The place's own licensed photo, or nothing. Illustrations (a photo of a dish or a
 * palm grove standing in for a venue) were removed on 2026-12-19 at the owner's request:
 * every image shown is of the place itself. Venues without one show their tap-to-load
 * official videos instead.
 */
export function visualOf(id: string): Photo | undefined {
  return PHOTOS[id];
}
/** 1 = own photo, 0 = none (for sorting). */
export const visualRank = (id: string) => (PHOTOS[id] ? 1 : 0);
