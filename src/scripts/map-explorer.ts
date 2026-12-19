/**
 * Client-side interactive map + list explorer.
 * - The list and filters work even if the map library or tiles fail to load.
 * - MapLibre is loaded lazily so the first paint is fast on mobile.
 */
import { withBase } from '../lib/base';
import type { Map as MLMap, GeoJSONSource, MapLayerMouseEvent, LngLatBoundsLike } from 'maplibre-gl';
import { normalize, score } from '../lib/search';
import { formatDistance, formatMinutes, directionsUrl, circleRing, haversine } from '../lib/geo';
import { getSaved, isSaved, toggleSaved, inPlan, addToPlan, onStorageChange, getPrefs, setPrefs } from '../lib/storage';
import { toast } from './saved-ui';

type L = 'ar' | 'en';
interface ClientPlace {
  id: string;
  n: { ar: string; en: string };
  c: string;
  g: string;
  lat: number;
  lng: number;
  d: number;
  w: [number, number] | null;
  s: { ar: string; en: string };
  h: string;
  f: 0 | 1;
  fam: boolean | null;
  pr: string | null;
  set: string | null;
  /** [thumbnail 480w, card 960w] licensed photo URLs. */
  img: [string, string, number] | null;
  t: string;
  wh: string[];
  cl: 0 | 1;
  pa: 0 | 1;
}
interface Config {
  lang: L;
  property: { lat: number; lng: number; name: string };
  styleUrl: string;
  attribution: string;
  distances: number[];
  groups: { id: string; color: string; label: string }[];
  types: string[];
  categories: { id: string; group: string; icon: string; label: string }[];
  icons: Record<string, string>;
  placeBase: string;
  initial: { type?: string; radius?: number | null; walkable?: boolean };
  mode: 'full' | 'embed';
  strings: Record<string, string>;
}

interface State {
  q: string;
  /** Discover type; '' = everything except services. */
  type: string;
  radius: number | null;
  now: boolean;
  family: boolean;
  saved: boolean;
  selected: string | null;
}

/** Old group ids (?g=) from before the 2026-12 rebuild. */
const GROUP_TO_TYPE: Record<string, string> = { food: 'restaurants', coffee: 'cafes', heritage: 'landmarks', experiences: 'destinations', shopping: 'shopping', essentials: 'service' };
/** Old ?type= values (before the owner's six groups, 2026-12-19). */
const OLD_TYPE: Record<string, string> = { food: 'restaurants', landmark: 'landmarks', nature: 'destinations' };
export const periodNow = (h = new Date().getHours()) => (h >= 4 && h < 12 ? 'morning' : h < 16 ? 'afternoon' : h < 21 ? 'evening' : 'night');

const WALKABLE_MAX = 1500;
const FALLBACK_STYLE = withBase('map/fallback-style.json');
const FALLBACK_ROADS = withBase('map/roads.geojson');

export function initExplorer(root: HTMLElement) {
  const cfg = JSON.parse(root.querySelector('[data-config]')!.textContent!) as Config;
  const places = JSON.parse(root.querySelector('[data-places]')!.textContent!) as ClientPlace[];
  const S = cfg.strings;
  const lang = cfg.lang;
  const byId = new Map(places.map((p) => [p.id, p]));
  const groupColor = Object.fromEntries(cfg.groups.map((g) => [g.id, g.color]));
  const catById = Object.fromEntries(cfg.categories.map((c) => [c.id, c]));
  const nf = new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en');
  const isFull = cfg.mode === 'full';

  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const $$ = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
  const qInput = $<HTMLInputElement>('[data-q]');
  const list = $('[data-list]');
  const empty = $('[data-empty]');
  const count = $('[data-count]');
  const detail = $('[data-detail]');
  const clearBtn = $('[data-clear]');
  const nowNote = $('[data-now-note]');
  let userPos: { lat: number; lng: number } | null = null;
  const dist = (p: ClientPlace) => (userPos ? haversine(userPos.lat, userPos.lng, p.lat, p.lng) : p.d);

  // ---------- state ----------
  const params = new URLSearchParams(location.search);
  const prefs = isFull ? getPrefs() : {};
  const near = isFull ? params.get('near') : null;
  const rawType = (isFull && (params.get('type') || GROUP_TO_TYPE[params.get('g') ?? ''])) || cfg.initial.type || '';
  const askType = OLD_TYPE[rawType] ?? rawType;
  const state: State = {
    q: (isFull && params.get('q')) || '',
    type: cfg.types.includes(askType) ? askType : '',
    radius: near === 'uns' ? 5 : isFull && params.has('r') ? Number(params.get('r')) || null : cfg.initial.radius ?? (isFull ? prefs.distance ?? null : null),
    now: isFull && params.get('now') === '1',
    family: isFull && params.get('family') === '1',
    saved: isFull && params.get('saved') === '1',
    selected: (isFull && params.get('place')) || null,
  };
  if (state.radius && !cfg.distances.includes(state.radius)) state.radius = null;

  function filtered(): ClientPlace[] {
    const saved = state.saved ? new Set(getSaved()) : null;
    const q = normalize(state.q);
    const period = periodNow();
    let res = places.filter((p) => {
      // 'All' = the six approved groups; services and supporting places are their own optional layers.
      if (state.type ? p.t !== state.type : (p.t === 'service' || p.t === 'other') && !q && !saved) return false;
      if (state.radius && p.d > state.radius * 1000) return false;
      if (state.now && !p.wh.includes(period)) return false;
      if (state.family && p.fam !== true) return false;
      if (saved && !saved.has(p.id)) return false;
      if (cfg.initial.walkable && !(p.w && p.w[0] <= WALKABLE_MAX)) return false;
      return true;
    });
    if (q) {
      res = res
        .map((p) => ({ p, sc: Math.max(score(p.n.ar, p.h, state.q), score(p.n.en, p.h, state.q)) }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc || dist(a.p) - dist(b.p))
        .map((x) => x.p);
    } else if (userPos) res.sort((a, b) => dist(a) - dist(b));
    return res;
  }

  // ---------- rendering ----------
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const icon = (name: string, size = 18) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cfg.icons[name] ?? cfg.icons.pin}</svg>`;

  function distanceLabel(p: ClientPlace): string {
    if (userPos) return `${formatDistance(dist(p), lang)} ${esc(S.fromYou)} <span class="muted">· ${esc(S.straightLine)}</span>`;
    if (p.w && p.w[0] <= WALKABLE_MAX)
      return `${formatMinutes(p.w[1], lang)} ${esc(S.walk)} <span class="muted">· ${esc(S.walkRoute)} (${formatDistance(p.w[0], lang)})</span>`;
    return `${formatDistance(p.d, lang)} <span class="muted">· ${esc(S.straightLine)}</span>`;
  }

  function countLabel(n: number) {
    if (lang === 'ar') return n === 0 ? 'لا نتائج' : n === 1 ? 'مكان واحد' : n === 2 ? 'مكانان' : `${nf.format(n)} ${n <= 10 ? 'أماكن' : 'مكانًا'}`;
    return n === 0 ? 'No places' : n === 1 ? '1 place' : `${n} places`;
  }

  function renderList(res: ClientPlace[]) {
    list.innerHTML = res
      .map((p) => {
        const cat = catById[p.c];
        return `<li data-id="${p.id}" class="item${p.id === state.selected ? ' is-selected' : ''}" style="--c:${groupColor[p.g]}">
          <button type="button" class="item__main" data-select="${p.id}" aria-label="${esc(p.n[lang])}">
            ${p.img ? `<img class="item__ph" src="${esc(p.img[0])}" alt="" loading="lazy" decoding="async" width="56" height="56">` : `<span class="item__icon">${icon(cat?.icon ?? 'pin', 18)}</span>`}
            <span class="item__text">
              <span class="item__name">${esc(p.n[lang])}${p.cl ? ` <span class="badge">${esc(S.closedTemp)}</span>` : ''}</span>
              <span class="item__meta">${esc(cat?.label ?? '')} · ${distanceLabel(p)}</span>
            </span>
          </button>
          <button type="button" class="item__save" data-save-item="${p.id}" aria-pressed="${isSaved(p.id)}" aria-label="${esc(isSaved(p.id) ? S.saved : S.save)}">${icon('heart', 18)}</button>
        </li>`;
      })
      .join('');
    empty.hidden = res.length > 0;
    count.textContent = countLabel(res.length);
    const active = !!(state.q || state.type || state.radius || state.now || state.family || state.saved);
    clearBtn.hidden = !active;
    nowNote.hidden = !state.now;
  }

  function renderDetail() {
    const p = state.selected ? byId.get(state.selected) : null;
    if (!p) {
      detail.hidden = true;
      detail.innerHTML = '';
      return;
    }
    const cat = catById[p.c];
    const url = `${cfg.placeBase}${p.id}/`;
    const walkable = !!(p.w && p.w[0] <= WALKABLE_MAX);
    detail.innerHTML = `
      <div class="detail" style="--c:${groupColor[p.g]}">
        <button type="button" class="detail__close" data-close aria-label="${esc(S.close)}">${icon('close', 18)}</button>
        ${p.img ? `<a href="${url}" class="detail__imgl" tabindex="-1" aria-hidden="true"><img class="detail__img" src="${esc(p.img[1])}" srcset="${esc(p.img[0])} 480w, ${esc(p.img[1])} 960w" sizes="(min-width: 900px) 400px, 100vw" alt="" decoding="async" width="960" height="480"></a>` : '<div class="detail__band" aria-hidden="true"></div>'}
        <p class="detail__cat"><span class="dot"></span>${esc(cat?.label ?? '')}${p.cl ? ` <span class="badge">${esc(S.closedTemp)}</span>` : ''}</p>
        <h2 class="detail__name">${esc(p.n[lang])}</h2>
        ${lang === 'en' ? `<p class="detail__alt" lang="ar">${esc(p.n.ar)}</p>` : ''}
        <p class="detail__summary">${esc(p.s[lang])}</p>
        <p class="detail__dist" title="${esc(walkable ? S.walkRouteNote : S.straightLineNote)}">${icon('pin', 16)} ${distanceLabel(p)}${userPos ? '' : ` ${esc(S.fromUns)}`}</p>
        ${p.pa ? `<p class="detail__pin small muted">${esc(S.pinArea)}</p>` : ''}
        <div class="detail__actions">
          <a class="btn" href="${directionsUrl(p, { mode: walkable ? 'walking' : 'driving' })}" target="_blank" rel="noopener">${icon('directions', 18)} ${esc(S.directions)}</a>
          <a class="btn btn--ghost" href="${url}">${esc(S.details)}</a>
          <button type="button" class="btn btn--ghost" data-detail-save aria-pressed="${isSaved(p.id)}">${icon('heart', 18)} <span>${esc(isSaved(p.id) ? S.saved : S.save)}</span></button>
          <button type="button" class="btn btn--ghost" data-detail-plan aria-pressed="${inPlan(p.id)}">${icon('plus', 18)} <span>${esc(inPlan(p.id) ? S.inPlan : S.addToPlan)}</span></button>
          <button type="button" class="btn btn--ghost btn--icon" data-share="${url}" data-title="${esc(p.n[lang])}" data-copied="${esc(S.copied)}" aria-label="${esc(S.share)}">${icon('share', 18)}</button>
        </div>
      </div>`;
    detail.hidden = false;
  }

  // ---------- map ----------
  let map: MLMap | null = null;
  let mapReady = false;
  let userMarker: { remove(): void } | null = null;

  function toGeoJSON(res: ClientPlace[]) {
    return {
      type: 'FeatureCollection' as const,
      features: res.map((p) => ({
        type: 'Feature' as const,
        id: p.id,
        properties: { id: p.id, g: p.g, c: p.c, name: p.n[lang], color: groupColor[p.g], icon: `cat-${p.c}` },
        geometry: { type: 'Point' as const, coordinates: [p.lng, p.lat] },
      })),
    };
  }

  function radiusGeoJSON() {
    const r = state.radius;
    return {
      type: 'FeatureCollection' as const,
      features: r
        ? [{ type: 'Feature' as const, properties: {}, geometry: { type: 'Polygon' as const, coordinates: [circleRing(cfg.property.lat, cfg.property.lng, r * 1000)] } }]
        : [],
    };
  }

  function iconImage(name: string, size = 48): ImageData {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d')!;
    const path = cfg.icons[name] ?? cfg.icons.pin;
    // Draw SVG path data by parsing simple elements through Path2D.
    ctx.scale(size / 24, size / 24);
    ctx.translate(4.8, 4.8);
    ctx.scale(0.6, 0.6);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${path}</svg>`, 'image/svg+xml');
    doc.documentElement.querySelectorAll('*').forEach((el) => {
      const tag = el.tagName.toLowerCase();
      let p2: Path2D | null = null;
      const n = (a: string) => Number(el.getAttribute(a) ?? 0);
      if (tag === 'path') p2 = new Path2D(el.getAttribute('d') ?? '');
      else if (tag === 'circle') {
        p2 = new Path2D();
        p2.arc(n('cx'), n('cy'), n('r'), 0, Math.PI * 2);
      } else if (tag === 'rect') {
        p2 = new Path2D();
        const r = n('rx');
        if (r && 'roundRect' in p2) (p2 as Path2D & { roundRect: (...a: number[]) => void }).roundRect(n('x'), n('y'), n('width'), n('height'), r);
        else p2.rect(n('x'), n('y'), n('width'), n('height'));
      }
      if (p2) {
        ctx.save();
        const tr = el.getAttribute('transform');
        const m = tr && /rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)/.exec(tr);
        if (m) {
          ctx.translate(+m[2], +m[3]);
          ctx.rotate((+m[1] * Math.PI) / 180);
          ctx.translate(-m[2], -m[3]);
        }
        ctx.stroke(p2);
        ctx.restore();
      }
    });
    return ctx.getImageData(0, 0, size, size);
  }

  function brandStyle(m: MLMap) {
    const style = m.getStyle();
    for (const layer of style.layers ?? []) {
      const id = layer.id.toLowerCase();
      try {
        if (layer.type === 'background') m.setPaintProperty(layer.id, 'background-color', '#efe9dd');
        else if (layer.type === 'fill' && /water/.test(id)) m.setPaintProperty(layer.id, 'fill-color', '#d3dbd5');
        else if (layer.type === 'fill' && /park|wood|grass|green|forest|landcover/.test(id)) m.setPaintProperty(layer.id, 'fill-color', '#e2e3d2');
        else if (layer.type === 'fill' && /building/.test(id)) m.setPaintProperty(layer.id, 'fill-color', '#e8e0d2');
        else if (layer.type === 'fill' && /residential|landuse/.test(id)) m.setPaintProperty(layer.id, 'fill-color', '#efe9de');
        if (layer.type === 'symbol') {
          const tf = m.getLayoutProperty(layer.id, 'text-field');
          if (tf) {
            const local = lang === 'ar' ? ['coalesce', ['get', 'name:ar'], ['get', 'name']] : ['coalesce', ['get', 'name:en'], ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];
            m.setLayoutProperty(layer.id, 'text-field', local as never);
          }
        }
      } catch {
        /* layer without that property: ignore */
      }
    }
  }

  async function initMap() {
    const wrap = $('[data-map]');
    const status = $('[data-map-status]');
    try {
      const [ml, worker] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl-worker.mjs?url')]);
      ml.setWorkerUrl(worker.default);
      map = new ml.Map({
        container: wrap,
        style: cfg.styleUrl,
        center: [cfg.property.lng, cfg.property.lat],
        zoom: cfg.mode === 'embed' ? 13.5 : 12.5,
        attributionControl: { compact: true, customAttribution: '' },
        cooperativeGestures: cfg.mode === 'embed',
        maxBounds: [
          [38.9, 23.9],
          [40.5, 25.1],
        ],
        locale: lang === 'ar' ? { 'NavigationControl.ZoomIn': 'تكبير', 'NavigationControl.ZoomOut': 'تصغير', 'NavigationControl.ResetBearing': 'إعادة الاتجاه' } : {},
      });
      map.addControl(new ml.NavigationControl({ showCompass: false }), lang === 'ar' ? 'bottom-left' : 'bottom-right');
      map.addControl(new ml.ScaleControl({ unit: 'metric' }), lang === 'ar' ? 'bottom-right' : 'bottom-left');

      // UNS marker
      const el = document.createElement('div');
      el.className = 'uns-marker';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', cfg.property.name);
      el.innerHTML = `<span>${esc(cfg.property.name)}</span>`;
      new ml.Marker({ element: el, anchor: 'bottom' }).setLngLat([cfg.property.lng, cfg.property.lat]).addTo(map);

      let usedFallback = false;
      map.on('error', (e) => {
        console.warn('[map]', e.error?.message ?? e);
        // If the tile provider is unreachable before the first load, switch to the
        // bundled offline basemap (major roads only) so markers still have context.
        if (!mapReady && !usedFallback && map) {
          usedFallback = true;
          root.dataset.basemap = 'fallback';
          const m = map;
          fetch(FALLBACK_STYLE)
            .then((r) => r.json())
            .then((style) => {
              // GeoJSON URLs resolve against the page, so point the roads at the base path.
              style.sources.roads.data = FALLBACK_ROADS;
              m.setStyle(style);
            })
            .catch((err) => console.warn('[map] fallback style', err));
          status.textContent = S.basemapFallback;
          status.classList.add('is-banner');
        }
      });

      map.on('load', () => {
        if (!map) return;
        mapReady = true;
        if (!usedFallback) status.hidden = true;
        brandStyle(map);
        for (const c of cfg.categories) {
          if (!map.hasImage(`cat-${c.id}`)) map.addImage(`cat-${c.id}`, iconImage(c.icon), { pixelRatio: 2 });
        }
        map.addSource('radius', { type: 'geojson', data: radiusGeoJSON() });
        map.addLayer({ id: 'radius-fill', type: 'fill', source: 'radius', paint: { 'fill-color': '#947455', 'fill-opacity': 0.05 } });
        map.addLayer({ id: 'radius-line', type: 'line', source: 'radius', paint: { 'line-color': '#765A40', 'line-width': 1.2, 'line-dasharray': [1, 2.5] } });

        map.addSource('places', { type: 'geojson', data: toGeoJSON(filtered()), cluster: true, clusterRadius: 44, clusterMaxZoom: 14, promoteId: 'id' });
        map.addLayer({
          id: 'cluster-halo',
          type: 'circle',
          source: 'places',
          filter: ['has', 'point_count'],
          paint: { 'circle-color': '#CBB99F', 'circle-opacity': 0.18, 'circle-radius': ['step', ['get', 'point_count'], 24, 10, 29, 30, 35] },
        });
        map.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'places',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#20251B',
            'circle-opacity': 0.94,
            'circle-radius': ['step', ['get', 'point_count'], 15, 10, 19, 30, 24],
            'circle-stroke-color': '#CBB99F',
            'circle-stroke-width': 1.5,
            'circle-stroke-opacity': 0.9,
          },
        });
        map.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'places',
          filter: ['has', 'point_count'],
          layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 13, 'text-font': ['Noto Sans Bold'], 'text-allow-overlap': true },
          paint: { 'text-color': '#F5F0E6' },
        });
        map.addLayer({
          id: 'place-halo',
          type: 'circle',
          source: 'places',
          filter: ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], '']],
          paint: { 'circle-radius': 24, 'circle-color': '#CBB99F', 'circle-opacity': 0.35, 'circle-stroke-color': '#20251B', 'circle-stroke-width': 1.5 },
        });
        map.addLayer({
          id: 'place-dot',
          type: 'circle',
          source: 'places',
          filter: ['!', ['has', 'point_count']],
          paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 8, 14, 12, 17, 15], 'circle-color': ['get', 'color'], 'circle-stroke-color': '#FAF6EE', 'circle-stroke-width': 2 },
        });
        map.addLayer({
          id: 'place-icon',
          type: 'symbol',
          source: 'places',
          filter: ['!', ['has', 'point_count']],
          layout: { 'icon-image': ['get', 'icon'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 10, 0.36, 14, 0.52, 17, 0.64], 'icon-allow-overlap': true },
        });
        map.addLayer({
          id: 'place-label',
          type: 'symbol',
          source: 'places',
          minzoom: 14,
          filter: ['!', ['has', 'point_count']],
          layout: { 'text-field': ['get', 'name'], 'text-size': 12, 'text-offset': [0, 1.6], 'text-anchor': 'top', 'text-font': ['Noto Sans Regular'], 'text-max-width': 9, 'text-optional': true },
          paint: { 'text-color': '#20251B', 'text-halo-color': '#FAF6EE', 'text-halo-width': 1.8 },
        });

        map.on('click', 'clusters', async (e: MapLayerMouseEvent) => {
          const f = e.features?.[0];
          if (!f || !map) return;
          const src = map.getSource('places') as GeoJSONSource;
          const z = await src.getClusterExpansionZoom(f.properties.cluster_id);
          map.easeTo({ center: (f.geometry as { coordinates: number[] }).coordinates as [number, number], zoom: z + 0.3 });
        });
        for (const layer of ['place-dot', 'place-icon']) {
          map.on('click', layer, (e: MapLayerMouseEvent) => {
            const id = e.features?.[0]?.properties?.id as string | undefined;
            if (id) select(id, { fly: false, scroll: true });
          });
          map.on('mouseenter', layer, () => (map!.getCanvas().style.cursor = 'pointer'));
          map.on('mouseleave', layer, () => (map!.getCanvas().style.cursor = ''));
        }
        map.on('mouseenter', 'clusters', () => (map!.getCanvas().style.cursor = 'pointer'));
        map.on('mouseleave', 'clusters', () => (map!.getCanvas().style.cursor = ''));

        updateMap(true);
        if (state.selected) select(state.selected, { fly: true, scroll: true });
      });
    } catch (err) {
      console.warn('[map] failed to initialise', err);
      status.textContent = S.mapError;
    }
  }

  function updateMap(fit = false) {
    if (!map || !mapReady) return;
    const res = filtered();
    (map.getSource('places') as GeoJSONSource).setData(toGeoJSON(res));
    (map.getSource('radius') as GeoJSONSource).setData(radiusGeoJSON());
    map.setFilter('place-halo', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], state.selected ?? '']]);
    if (fit) fitResults(res);
  }

  function fitResults(res = filtered()) {
    if (!map) return;
    const pts = res.map((p) => [p.lng, p.lat] as [number, number]);
    pts.push([cfg.property.lng, cfg.property.lat]);
    if (state.radius) {
      const r = circleRing(cfg.property.lat, cfg.property.lng, state.radius * 1000, 8);
      pts.push(...r);
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [x, y] of pts) {
      minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
    }
    const desktop = matchMedia('(min-width: 960px)').matches;
    const bounds: LngLatBoundsLike = [[minX, minY], [maxX, maxY]];
    map.fitBounds(bounds, { padding: desktop ? 60 : { top: 70, bottom: root.querySelector<HTMLElement>('[data-panel]')!.offsetHeight + 20, left: 30, right: 70 }, maxZoom: 15.5, duration: 600 });
  }

  // ---------- interactions ----------
  function select(id: string | null, opts: { fly?: boolean; scroll?: boolean } = {}) {
    state.selected = id;
    renderDetail();
    $$('[data-list] li').forEach((li) => li.classList.toggle('is-selected', li.dataset.id === id));
    if (id && opts.scroll) {
      root.querySelector<HTMLElement>('[data-panel]')!.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const p = id ? byId.get(id) : null;
    if (map && mapReady) {
      map.setFilter('place-halo', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], id ?? '']]);
      if (p && opts.fly !== false) map.flyTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 15.2), duration: 700, offset: matchMedia('(min-width: 960px)').matches ? [0, 0] : [0, -120] });
    }
    if (isFull) syncUrl();
  }

  function syncUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.type) p.set('type', state.type);
    if (state.radius) p.set('r', String(state.radius));
    if (state.now) p.set('now', '1');
    if (state.family) p.set('family', '1');
    if (state.saved) p.set('saved', '1');
    if (state.selected) p.set('place', state.selected);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  function setPressed(sel: string, attr: string, value: string) {
    $$(sel).forEach((b) => b.setAttribute('aria-pressed', String((b.getAttribute(attr) ?? '') === value)));
  }

  function syncControls() {
    qInput.value = state.q;
    setPressed('[data-type]', 'data-type', state.type);
    setPressed('[data-radius]', 'data-radius', state.radius ? String(state.radius) : '');
    $$('[data-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(state[b.dataset.toggle as 'now' | 'family' | 'saved'])));
  }

  function refresh(fit = false) {
    syncControls();
    const res = filtered();
    renderList(res);
    if (state.selected && !res.some((p) => p.id === state.selected)) select(null);
    updateMap(fit);
    if (isFull) syncUrl();
  }

  let qTimer = 0;
  qInput.addEventListener('input', () => {
    clearTimeout(qTimer);
    qTimer = window.setTimeout(() => {
      state.q = qInput.value.trim();
      refresh(!!state.q);
    }, 140);
  });

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const ty = t.closest<HTMLElement>('[data-type]');
    if (ty) {
      state.type = ty.dataset.type ?? '';
      return refresh(true);
    }
    const r = t.closest<HTMLElement>('[data-radius]');
    if (r) {
      state.radius = r.dataset.radius ? Number(r.dataset.radius) : null;
      if (isFull) setPrefs({ distance: state.radius });
      return refresh(true);
    }
    const tg = t.closest<HTMLElement>('[data-toggle]');
    if (tg) {
      const k = tg.dataset.toggle as 'now' | 'family' | 'saved';
      state[k] = !state[k];
      return refresh(true);
    }
    if (t.closest('[data-clear]')) {
      Object.assign(state, { q: '', type: '', radius: null, now: false, family: false, saved: false });
      if (isFull) setPrefs({ distance: null });
      return refresh(true);
    }
    const sel = t.closest<HTMLElement>('[data-select]');
    if (sel) {
      select(sel.dataset.select!, { fly: true, scroll: true });
      if (root.dataset.view === 'list' && !matchMedia('(min-width: 960px)').matches) setView('map');
      return;
    }
    const si = t.closest<HTMLElement>('[data-save-item]');
    if (si) {
      toggleSaved(si.dataset.saveItem!);
      return;
    }
    if (t.closest('[data-close]')) return select(null);
    if (t.closest('[data-detail-save]') && state.selected) {
      toggleSaved(state.selected);
      return;
    }
    if (t.closest('[data-detail-plan]') && state.selected) {
      if (!inPlan(state.selected)) {
        addToPlan([state.selected]);
        toast(S.inPlan);
        renderDetail();
      }
      return;
    }
    const tool = t.closest<HTMLElement>('[data-tool]');
    if (tool) return runTool(tool.dataset.tool!, tool);
    if (t.closest('[data-view-toggle]')) setView(root.dataset.view === 'list' ? 'map' : 'list');
  });

  // Hover sync (desktop): highlight marker for hovered list item.
  list.addEventListener('pointerover', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('li[data-id]');
    if (li && map && mapReady) map.setFilter('place-halo', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], li.dataset.id!]]);
  });
  list.addEventListener('pointerleave', () => {
    if (map && mapReady) map.setFilter('place-halo', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], state.selected ?? '']]);
  });

  function setView(v: 'map' | 'list') {
    root.dataset.view = v;
    const btn = $('[data-view-toggle]');
    const label = $('[data-view-label]');
    label.textContent = v === 'list' ? label.dataset.map! : label.dataset.list!;
    btn.setAttribute('aria-pressed', String(v === 'list'));
    if (isFull) setPrefs({ view: v });
    if (v === 'map') setTimeout(() => map?.resize(), 260);
  }

  function runTool(name: string, btn: HTMLElement) {
    if (name === 'reset') {
      select(null);
      map?.flyTo({ center: [cfg.property.lng, cfg.property.lat], zoom: 15, duration: 700 });
    } else if (name === 'fit') fitResults();
    else if (name === 'fullscreen') {
      const on = !root.classList.contains('is-fullscreen');
      root.classList.toggle('is-fullscreen', on);
      btn.setAttribute('aria-pressed', String(on));
      document.body.style.overflow = on ? 'hidden' : '';
      setTimeout(() => map?.resize(), 50);
    } else if (name === 'locate') locate();
  }

  async function locate() {
    if (!('geolocation' in navigator)) return toast(S.locationDenied);
    toast(S.locationAsk);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const far = haversine(lat, lng, cfg.property.lat, cfg.property.lng) > 60000;
        // Distances "from you" only make sense inside Madinah.
        userPos = far ? null : { lat, lng };
        if (far) toast(S.farAway);
        refresh();
        const ml = await import('maplibre-gl');
        userMarker?.remove();
        const el = document.createElement('div');
        el.className = 'user-marker';
        el.setAttribute('aria-label', S.you);
        const show = (tries = 0) => {
          if (!map || !mapReady) return void (tries < 40 && setTimeout(() => show(tries + 1), 250));
          userMarker = new ml.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
          if (!far) map.flyTo({ center: [lng, lat], zoom: 14.5 });
        };
        show();
      },
      () => toast(S.locationDenied),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }

  onStorageChange(() => {
    $$<HTMLButtonElement>('[data-save-item]').forEach((b) => {
      const on = isSaved(b.dataset.saveItem!);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? S.saved : S.save);
    });
    renderDetail();
    if (state.saved) refresh();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('is-fullscreen')) runTool('fullscreen', $('[data-tool="fullscreen"]'));
  });

  // ---------- boot ----------
  if (isFull && prefs.view === 'list' && !matchMedia('(min-width: 960px)').matches) setView('list');
  refresh();
  renderDetail();
  // ?near=me comes from a tap on "Near me now": ask for the location once.
  if (near === 'me') locate();

  // Load the map when it is (nearly) visible; immediately on the map page.
  const mapEl = $('[data-map-wrap]');
  if (isFull) initMap();
  else {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          io.disconnect();
          initMap();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(mapEl);
  }
}
