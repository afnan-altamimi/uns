import { getSaved, removeSaved, getPlan, inPlan, addToPlan, removeFromPlan, movePlanStop, clearPlan, onStorageChange } from '../lib/storage';
import { multiStopUrl, formatDistance } from '../lib/geo';
import { PRIMARY_PROPERTY } from '../config/site';
import { toast } from './saved-ui';

interface P { n: string; c: string; col: string; lat: number; lng: number; d: number; u: string; i?: string }
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ID = /^[a-z0-9-]+$/;

/** Renders the saved list or "my plan" from localStorage; plans can be shared as ?stops=a,b,c. */
export function initPersonal(root: HTMLElement) {
  const mode = root.dataset.personal as 'saved' | 'plan';
  const lang = root.dataset.lang as 'ar' | 'en';
  const places = JSON.parse(root.querySelector('[data-places]')!.textContent!) as Record<string, P>;
  const str = JSON.parse(root.querySelector('[data-strings]')!.textContent!) as Record<string, string>;
  const list = root.querySelector<HTMLOListElement>('[data-list]')!;
  const empty = root.querySelector<HTMLElement>('[data-empty]')!;
  const actions = root.querySelector<HTMLElement>('[data-actions]');
  const note = root.querySelector<HTMLElement>('[data-actions-note]');

  const ids = () => (mode === 'saved' ? getSaved() : getPlan().map((s) => s.id)).filter((id) => places[id]);

  function render() {
    const cur = ids();
    empty.hidden = cur.length > 0;
    if (actions) actions.hidden = cur.length === 0;
    if (note) note.hidden = cur.length === 0;
    list.innerHTML = cur
      .map((id, i) => {
        const p = places[id];
        const move = mode === 'plan'
          ? `<button type="button" class="btn btn--ghost btn--icon" data-move="-1" data-id="${id}" aria-label="${esc(str.moveUp)}: ${esc(p.n)}" ${i === 0 ? 'disabled' : ''}>↑</button>
             <button type="button" class="btn btn--ghost btn--icon" data-move="1" data-id="${id}" aria-label="${esc(str.moveDown)}: ${esc(p.n)}" ${i === cur.length - 1 ? 'disabled' : ''}>↓</button>`
          : '';
        return `<li class="pl-item" style="--c:${p.col}">
          ${mode === 'plan' ? `<span class="pl-item__n" aria-hidden="true">${i + 1}</span>` : p.i ? `<img class="pl-item__ph" src="${p.i}" alt="" loading="lazy" decoding="async" width="56" height="56">` : '<span class="pl-item__dot" aria-hidden="true"></span>'}
          <div class="pl-item__body"><a href="${p.u}">${esc(p.n)}</a>
            <span class="pl-item__meta">${esc(p.c)} · ${formatDistance(p.d, lang)} <span class="muted">(${esc(str.straight)})</span></span></div>
          <div class="pl-item__tools">${move}${mode === 'saved' ? `<button type="button" class="btn btn--ghost btn--icon" data-plan-add="${id}" aria-pressed="${inPlan(id)}" aria-label="${esc(inPlan(id) ? str.inPlan : str.addToPlan)}: ${esc(p.n)}" data-toast="${esc(str.inPlan)}">+</button>` : ''}
            <button type="button" class="btn btn--ghost btn--icon" data-remove="${id}" aria-label="${esc(str.remove)}: ${esc(p.n)}">×</button></div>
        </li>`;
      })
      .join('');
    const route = root.querySelector<HTMLAnchorElement>('[data-route]');
    if (route) route.href = multiStopUrl([PRIMARY_PROPERTY, ...cur.map((id) => places[id])]);
  }

  root.addEventListener('click', async (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!el) return;
    if (el.dataset.remove) {
      if (mode === 'saved') removeSaved(el.dataset.remove);
      else removeFromPlan(el.dataset.remove);
    } else if (el.dataset.move) {
      movePlanStop(el.dataset.id!, Number(el.dataset.move) as -1 | 1);
      root.querySelector<HTMLButtonElement>(`[data-move="${el.dataset.move}"][data-id="${el.dataset.id}"]`)?.focus();
    } else if (el.hasAttribute('data-clear')) {
      if (el.dataset.armed) {
        clearPlan();
        delete el.dataset.armed;
        toast(str.cleared);
      } else {
        el.dataset.armed = '1';
        toast(str.confirmClear);
        setTimeout(() => delete el.dataset.armed, 4000);
      }
    } else if (el.hasAttribute('data-share-plan')) {
      const url = new URL(location.pathname, location.origin);
      url.searchParams.set('stops', ids().join(','));
      try {
        if (navigator.share) await navigator.share({ url: url.href, title: document.title });
        else { await navigator.clipboard.writeText(url.href); toast(str.copied); }
      } catch { /* cancelled */ }
    } else if (el.hasAttribute('data-import-btn')) {
      const shared = sharedStops();
      addToPlan(shared);
      root.querySelector<HTMLElement>('[data-import]')!.hidden = true;
      history.replaceState(null, '', location.pathname);
    }
  });

  function sharedStops() {
    const raw = new URLSearchParams(location.search).get('stops') ?? '';
    return raw.split(',').filter((id) => ID.test(id) && places[id]).slice(0, 30);
  }
  if (mode === 'plan' && sharedStops().length) root.querySelector<HTMLElement>('[data-import]')!.hidden = false;

  onStorageChange(render);
  render();
}
