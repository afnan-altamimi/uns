/**
 * Build-time static map sketches (SVG): a light equirectangular projection of
 * a few points over the major roads, so pages can show "where" without loading
 * MapLibre. Roads come from public/map/roads.geojson (Overture, rank 1 = major).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type LL = { lat: number; lng: number };
let MAJOR: [number, number][][] | null = null;
function majorRoads() {
  if (MAJOR) return MAJOR;
  try {
    const gj = JSON.parse(readFileSync(join(process.cwd(), 'public/map/roads.geojson'), 'utf8')) as {
      features: { properties: { r: number }; geometry: { coordinates: [number, number][] } }[];
    };
    MAJOR = gj.features.filter((f) => f.properties.r === 1).map((f) => f.geometry.coordinates);
  } catch {
    MAJOR = [];
  }
  return MAJOR;
}

export interface Frame {
  w: number;
  h: number;
  x: (p: LL) => number;
  y: (p: LL) => number;
  roads: string;
}

/** Fit points into a w×h box (with padding in px), keeping true proportions. */
export function frame(points: LL[], w: number, h: number, pad = 40, minSpanM = 1200, withRoads = true): Frame {
  const lat0 = points.reduce((s, p) => s + p.lat, 0) / points.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = points.map((p) => p.lng * k);
  const ys = points.map((p) => p.lat);
  const minSpan = minSpanM / 111_320;
  let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const sx = Math.max(x1 - x0, minSpan), sy = Math.max(y1 - y0, minSpan);
  const scale = Math.min((w - 2 * pad) / sx, (h - 2 * pad) / sy);
  const x = (p: LL) => w / 2 + (p.lng * k - cx) * scale;
  const y = (p: LL) => h / 2 - (p.lat - cy) * scale;
  let roads = '';
  if (withRoads) {
    x0 = cx - w / 2 / scale; x1 = cx + w / 2 / scale; y0 = cy - h / 2 / scale; y1 = cy + h / 2 / scale;
    const parts: string[] = [];
    for (const line of majorRoads()) {
      if (!line.some(([lng, lat]) => lng * k >= x0 && lng * k <= x1 && lat >= y0 && lat <= y1)) continue;
      let d = '', last = '';
      for (let i = 0; i < line.length; i++) {
        const pt = { lng: line[i][0], lat: line[i][1] };
        const s = `${Math.round(x(pt))} ${Math.round(y(pt))}`;
        if (s === last) continue;
        d += (d ? 'L' : 'M') + s;
        last = s;
      }
      if (d.includes('L')) parts.push(d);
    }
    roads = parts.join('');
  }
  return { w, h, x, y, roads };
}
