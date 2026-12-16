/**
 * Discover filters: search, type, refinements, time of day and collections.
 * State lives in the URL (?q, type, f, when, c) so a filtered view can be shared.
 */
import { matches } from '../lib/search';
import { isLive, today } from '../lib/dates';

const NEAR_UNS_M = 5000;
const NEAR_HARAM_M = 1500;
const TYPES = new Set(['outing', 'food', 'landmark', 'nature', 'shopping']);
const FLAGS = new Set(['family', 'near-uns', 'near-haram', 'free']);
const WHENS = new Set(['morning', 'afternoon', 'evening', 'night']);


interface State { q: string; type: string; f: Set<string>; when: string; c: string }

export function initDiscover(root: HTMLElement) {
  const str = JSON.parse(root.querySelector('[data-strings]')!.textContent!) as { results: string[]; lang: string };
  const input = root.querySelector<HTMLInputElement>('[data-search]')!;
  const whenSel = root.querySelector<HTMLSelectElement>('[data-when-sel]')!;
  const items = [...root.querySelectorAll<HTMLElement>('[data-entry]')];
  const groups = [...root.querySelectorAll<HTMLElement>('[data-group]')];
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const none = root.querySelector<HTMLElement>('[data-none]')!;
  const clear = root.querySelector<HTMLButtonElement>('[data-clear]')!;
  const cols = [...root.querySelectorAll<HTMLButtonElement>('[data-col]')];
  const nf = new Intl.NumberFormat(str.lang === 'ar' ? 'ar-SA' : 'en');

  // Date-limited collections (e.g. this winter) appear only in their window.
  const day = today();
  for (const b of cols) b.hidden = !isLive({ from: b.dataset.from || undefined, to: b.dataset.to || undefined }, day);
  const liveCols = new Set(cols.filter((b) => !b.hidden).map((b) => b.dataset.col!));

  const p = new URLSearchParams(location.search);
  const st: State = {
    q: (p.get('q') ?? '').slice(0, 80),
    type: TYPES.has(p.get('type') ?? '') ? p.get('type')! : '',
    f: new Set((p.get('f') ?? '').split(',').filter((x) => FLAGS.has(x))),
    when: WHENS.has(p.get('when') ?? '') ? p.get('when')! : '',
    c: liveCols.has(p.get('c') ?? '') ? p.get('c')! : '',
  };
  input.value = st.q;
  whenSel.value = st.when;

  const label = (n: number) => str.results[n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 10 ? 3 : 4].replace(/[\d٠-٩]+/, nf.format(n));

  function visible(el: HTMLElement): boolean {
    const d = el.dataset;
    if (d.searchOnly && !st.q) return false;
    if (st.q && !matches(d.q ?? '', st.q)) return false;
    if (st.type && d.type !== st.type) return false;
    if (st.c && !(d.cols ?? '').split(' ').includes(st.c)) return false;
    if (st.when && !(d.when ?? '').split(' ').includes(st.when)) return false;
    if (st.f.has('family') && d.fam !== '1') return false;
    if (st.f.has('free') && d.free !== '1') return false;
    if (st.f.has('near-uns') && Number(d.dist) > NEAR_UNS_M) return false;
    if (st.f.has('near-haram') && Number(d.haram) > NEAR_HARAM_M) return false;
    return true;
  }

  function apply(push = false) {
    let total = 0;
    for (const el of items) {
      const v = visible(el);
      el.hidden = !v;
      if (v) total++;
    }
    for (const g of groups) {
      const n = g.querySelectorAll('[data-entry]:not([hidden])').length;
      g.hidden = n === 0;
      g.querySelector<HTMLElement>('[data-group-n]')!.textContent = nf.format(n);
    }
    count.textContent = label(total);
    none.hidden = total > 0;
    const active = !!(st.q || st.type || st.f.size || st.when || st.c);
    clear.hidden = !active;
    root.querySelectorAll<HTMLButtonElement>('[data-type-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.typeBtn === st.type)));
    root.querySelectorAll<HTMLButtonElement>('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(st.f.has(b.dataset.f!))));
    cols.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.col === st.c)));
    const u = new URL(location.href);
    u.search = '';
    if (st.q) u.searchParams.set('q', st.q);
    if (st.type) u.searchParams.set('type', st.type);
    if (st.f.size) u.searchParams.set('f', [...st.f].join(','));
    if (st.when) u.searchParams.set('when', st.when);
    if (st.c) u.searchParams.set('c', st.c);
    history[push ? 'pushState' : 'replaceState'](null, '', u);
  }

  let timer = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => { st.q = input.value.trim().slice(0, 80); apply(); }, 120);
  });
  root.querySelector('[data-form]')!.addEventListener('submit', (e) => {
    e.preventDefault();
    st.q = input.value.trim().slice(0, 80);
    apply();
    input.blur();
  });
  whenSel.addEventListener('change', () => { st.when = whenSel.value; apply(); });
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || !root.contains(b)) return;
    if (b.dataset.typeBtn !== undefined) { st.type = b.dataset.typeBtn; apply(); }
    else if (b.dataset.f) { if (st.f.has(b.dataset.f)) st.f.delete(b.dataset.f); else st.f.add(b.dataset.f); apply(); }
    else if (b.dataset.col) {
      st.c = st.c === b.dataset.col ? '' : b.dataset.col;
      apply();
      root.querySelector('[data-count]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (b.hasAttribute('data-clear')) {
      Object.assign(st, { q: '', type: '', when: '', c: '' });
      st.f.clear();
      input.value = '';
      whenSel.value = '';
      apply();
    }
  });
  apply();
}
