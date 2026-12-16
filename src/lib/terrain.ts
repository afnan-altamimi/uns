/**
 * Shared geometry for the home-page terrain scene. The DEM (public/terrain)
 * covers the Madinah basin; positions are projected with a local
 * equirectangular approximation, accurate to a few metres at this scale.
 */
import dem from '../data/terrain/dem.json';

export const DEM = dem;
const { south: S, north: N, west: W, east: E } = dem.bounds;
/** Scene units are kilometres. */
export const WIDTH_KM = dem.meters.width / 1000;
export const DEPTH_KM = dem.meters.height / 1000;
/** Vertical exaggeration so a 500 m relief reads across a 30 km basin. */
export const EXAGGERATION = 3.2;
export const RELIEF_KM = ((dem.elevation.max - dem.elevation.min) / 1000) * EXAGGERATION;

export function inDem(lat: number, lng: number): boolean {
  return lat >= S && lat <= N && lng >= W && lng <= E;
}

/** Normalised image coordinates (0..1, origin top-left / north-west). */
export function toUV(lat: number, lng: number): [number, number] {
  return [(lng - W) / (E - W), (N - lat) / (N - S)];
}

/** Scene-space x/z in km, origin at the DEM centre, north = -z. */
export function toXZ(lat: number, lng: number): [number, number] {
  const [u, v] = toUV(lat, lng);
  return [(u - 0.5) * WIDTH_KM, (v - 0.5) * DEPTH_KM];
}
