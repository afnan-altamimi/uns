/**
 * Discover search: typing hides the theme rows and shows one grid of matching
 * cards. The query lives in ?q so a search can be shared. Old ?type= links
 * jump to the matching row.
 */
import { matches } from '../lib/search';
import { iconSvg } from '../config/icons';
import { isSaved } from '../lib/storage';

interface Hit { q: string; id: string; u: string; t: string; k: string; m: string; i: string; map: string }
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const TYPE_TO_ROW: Record<string, string> = { food: 'restaurants', landmark: 'landmarks', nature: 'nature', shopping: 'shopping', outing: 'experiences' };

export function initDiscover(root: HTMLElement) {
  const str = JSON.parse(root.querySelector('[data-strings]')!.textContent!) as { results: string[]; lang: string; save: string; saved: string; onMap: string };
  const all = JSON.parse(root.querySelector('[data-hits]')!.textContent!) as Hit[];
  const grid = root.querySelector<HTMLElement>('[data-grid]')!;
  const input = root.querySelector<HTMLInputElement>('[data-search]')!;
  const form = root.querySelector<HTMLFormElement>('[data-form]')!;
  const rows = root.querySelector<HTMLElement>('[data-rows]')!;
  const results = root.querySelector<HTMLElement>('[data-results]')!;
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const none = root.querySelector<HTMLElement>('[data-none]')!;
  const clear = root.querySelector<HTMLButtonElement>('[data-clear]')!;
  const nf = new Intl.NumberFormat(str.lang === 'ar' ? 'ar-SA' : 'en');
  const label = (n: number) => str.results[n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 10 ? 3 : 4].replace(/[\d٠-٩]+/, nf.format(n));

  // In-page jumps to a row when JS runs; the links still work as theme pages without it.
  root.querySelectorAll<HTMLAnchorElement>('[data-jump-to]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const row = document.getElementById(a.dataset.jumpTo!);
      if (!row || input.value.trim()) return;
      e.preventDefault();
      row.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  });

  function card(h: Hit): string {
    const on = h.id ? isSaved(h.id) : false;
    return `<li class="hit"><a class="hit__link" href="${h.u}">${h.i ? `<img class="hit__img" src="${h.i}" alt="" loading="lazy" decoding="async" width="480" height="600">` : `<span class="hit__blank" aria-hidden="true">${esc(h.t)}</span>`}
      <span class="hit__k">${esc(h.k)}</span><span class="hit__t">${esc(h.t)}</span><span class="hit__m">${esc(h.m)}</span></a>
      <span class="hit__tools">${h.id ? `<button type="button" class="hit__btn" data-save="${h.id}" aria-pressed="${on}" aria-label="${esc(`${on ? str.saved : str.save}: ${h.t}`)}" data-label-on="${esc(`${str.saved}: ${h.t}`)}" data-label-off="${esc(`${str.save}: ${h.t}`)}">${iconSvg('heart', 18)}</button>` : ''}<a class="hit__btn" href="${h.map}" aria-label="${esc(`${str.onMap}: ${h.t}`)}">${iconSvg('pin', 18)}</a></span></li>`;
  }

  function apply(push = true) {
    const q = input.value.trim().slice(0, 80);
    const on = q.length > 0;
    rows.hidden = on;
    results.hidden = !on;
    clear.hidden = !on;
    if (on) {
      const found = all.filter((h) => matches(h.q, q));
      const n = found.length;
      grid.innerHTML = found.slice(0, 60).map(card).join('');
      count.textContent = label(n);
      none.hidden = n > 0;
    }
    if (push) {
      const u = new URL(location.href);
      if (on) u.searchParams.set('q', q); else u.searchParams.delete('q');
      u.searchParams.delete('type');
      history.replaceState(null, '', u);
    }
  }

  const p = new URLSearchParams(location.search);
  input.value = (p.get('q') ?? '').slice(0, 80);
  let timer = 0;
  input.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(apply, 120); });
  form.addEventListener('submit', (e) => { e.preventDefault(); apply(); input.blur(); });
  clear.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
  apply(false);
  const row = TYPE_TO_ROW[p.get('type') ?? ''];
  if (row && !input.value) document.getElementById(row)?.scrollIntoView({ block: 'start' });
}
