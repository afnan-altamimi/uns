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
  img: string | null;
}
interface Config {
  lang: L;
  property: { lat: number; lng: number; name: string };
  styleUrl: string;
  attribution: string;
  distances: number[];
  groups: { id: string; color: string; label: string }[];
  categories: { id: string; group: string; icon: string; label: string }[];
  icons: Record<string, string>;
  placeBase: string;
  initial: { group?: string; radius?: number | null; walkable?: boolean };
  mode: 'full' | 'embed';
  strings: Record<string, string>;
}

interface State {
  q: string;
  group: string;
  cat: string;
  radius: number | null;
  featured: boolean;
  family: boolean;
  saved: boolean;
  setting: string;
  price: Set<string>;
  selected: string | null;
}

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
  const catsBar = $('[data-cats]');

  // ---------- state ----------
  const params = new URLSearchParams(location.search);
  const prefs = isFull ? getPrefs() : {};
  const state: State = {
    q: (isFull && params.get('q')) || '',
    group: (isFull && params.get('g')) || cfg.initial.group || '',
    cat: (isFull && params.get('cat')) || '',
    radius: isFull && params.has('r') ? Number(params.get('r')) || null : cfg.initial.radius ?? (isFull ? prefs.distance ?? null : null),
    featured: isFull && params.get('featured') === '1',
    family: isFull && params.get('family') === '1',
    saved: isFull && params.get('saved') === '1',
    setting: '',
    price: new Set(),
    selected: (isFull && params.get('place')) || null,
  };
  if (state.cat && catById[state.cat]) state.group = catById[state.cat].group;

  function filtered(): ClientPlace[] {
    const saved = state.saved ? new Set(getSaved()) : null;
    const q = normalize(state.q);
    let res = places.filter((p) => {
      if (state.group && p.g !== state.group) return false;
      if (state.cat && p.c !== state.cat) return false;
      if (state.radius && p.d > state.radius * 1000) return false;
      if (state.featured && !p.f) return false;
      if (state.family && p.fam !== true) return false;
      if (saved && !saved.has(p.id)) return false;
      if (state.setting && !(p.set === state.setting || p.set === 'both')) return false;
      if (state.price.size && !(p.pr && state.price.has(p.pr))) return false;
      if (cfg.initial.walkable && !(p.w && p.w[0] <= WALKABLE_MAX)) return false;
      return true;
    });
    if (q) {
      res = res
        .map((p) => ({ p, sc: Math.max(score(p.n.ar, p.h, state.q), score(p.n.en, p.h, state.q)) }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc || a.p.d - b.p.d)
        .map((x) => x.p);
    }
    return res;
  }

  // ---------- rendering ----------
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const icon = (name: string, size = 18) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cfg.icons[name] ?? cfg.icons.pin}</svg>`;

  function distanceLabel(p: ClientPlace): string {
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
            <span class="item__icon">${icon(cat?.icon ?? 'pin', 18)}</span>
            <span class="item__text">
              <span class="item__name">${esc(p.n[lang])}${p.f ? ` <span class="badge">${esc(S.featured)}</span>` : ''}</span>
              <span class="item__meta">${esc(cat?.label ?? '')} · ${distanceLabel(p)}</span>
            </span>
          </button>
          <button type="button" class="item__save" data-save-item="${p.id}" aria-pressed="${isSaved(p.id)}" aria-label="${esc(isSaved(p.id) ? S.saved : S.save)}">${icon('heart', 18)}</button>
        </li>`;
      })
      .join('');
    empty.hidden = res.length > 0;
    count.textContent = countLabel(res.length);
    const active = !!(state.q || state.group || state.cat || state.radius || state.featured || state.family || state.saved || state.setting || state.price.size);
    clearBtn.hidden = !active;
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
        ${p.img ? `<img class="detail__img" src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<div class="detail__band" aria-hidden="true"></div>'}
        <p class="detail__cat"><span class="dot"></span>${esc(cat?.label ?? '')}${p.f ? ` · ${esc(S.featured)}` : ''}</p>
        <h2 class="detail__name">${esc(p.n[lang])}</h2>
        ${lang === 'en' ? `<p class="detail__alt" lang="ar">${esc(p.n.ar)}</p>` : ''}
        <p class="detail__summary">${esc(p.s[lang])}</p>
        <p class="detail__dist" title="${esc(walkable ? S.walkRouteNote : S.straightLineNote)}">${icon('pin', 16)} ${distanceLabel(p)} ${esc(S.fromUns)}</p>
        <div class="detail__actions">
          <a class="btn" href="${url}">${esc(S.details)}</a>
          <a class="btn btn--ghost" href="${directionsUrl(p, { mode: 'walking' })}" target="_blank" rel="noopener">${icon('walk', 18)} ${esc(S.walk)}</a>
          <a class="btn btn--ghost" href="${directionsUrl(p, { mode: 'driving' })}" target="_blank" rel="noopener">${icon('directions', 18)} ${esc(S.drive)}</a>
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
      el.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 58V29a18 18 0 0 1 36 0v29" fill="none" stroke="#F5F0E6" stroke-width="5" stroke-linejoin="round"/><path d="M24 58V36a8 8 0 0 1 16 0v22z" fill="#CBB99F"/><circle cx="32" cy="23.5" r="3.4" fill="#CBB99F"/></svg><span>${esc(cfg.property.name)}</span>`;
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
    if (state.group) p.set('g', state.group);
    if (state.cat) p.set('cat', state.cat);
    if (state.radius) p.set('r', String(state.radius));
    if (state.featured) p.set('featured', '1');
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
    setPressed('[data-group]', 'data-group', state.group);
    setPressed('[data-radius]', 'data-radius', state.radius ? String(state.radius) : '');
    catsBar.hidden = !state.group;
    $$('[data-cat]').forEach((b) => {
      b.hidden = b.dataset.catGroup !== state.group;
      b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat));
    });
    $$('[data-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(state[b.dataset.toggle as 'featured' | 'family' | 'saved'])));
    $$('[data-setting]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setting === state.setting)));
    $$('[data-price]').forEach((b) => b.setAttribute('aria-pressed', String(state.price.has(b.dataset.price!))));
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
    const g = t.closest<HTMLElement>('[data-group]');
    if (g) {
      state.group = g.dataset.group ?? '';
      state.cat = '';
      return refresh(true);
    }
    const c = t.closest<HTMLElement>('[data-cat]');
    if (c) {
      state.cat = state.cat === c.dataset.cat ? '' : c.dataset.cat!;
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
      const k = tg.dataset.toggle as 'featured' | 'family' | 'saved';
      state[k] = !state[k];
      return refresh(true);
    }
    const st = t.closest<HTMLElement>('[data-setting]');
    if (st) {
      state.setting = state.setting === st.dataset.setting ? '' : st.dataset.setting!;
      return refresh(true);
    }
    const pr = t.closest<HTMLElement>('[data-price]');
    if (pr) {
      const v = pr.dataset.price!;
      if (state.price.has(v)) state.price.delete(v);
      else state.price.add(v);
      return refresh(true);
    }
    if (t.closest('[data-clear]')) {
      Object.assign(state, { q: '', group: '', cat: '', radius: null, featured: false, family: false, saved: false, setting: '' });
      state.price.clear();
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
        const ml = await import('maplibre-gl');
        userMarker?.remove();
        const el = document.createElement('div');
        el.className = 'user-marker';
        el.setAttribute('aria-label', S.you);
        if (map) {
          userMarker = new ml.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
          const far = haversine(lat, lng, cfg.property.lat, cfg.property.lng) > 60000;
          if (!far) map.flyTo({ center: [lng, lat], zoom: 15 });
        }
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
