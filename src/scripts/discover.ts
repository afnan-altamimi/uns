/**
 * Discover, one page: theme chips and the search box filter one grid of cards in place.
 * With no theme and no query the photo rows show. State lives in ?t= and ?q= so a view
 * can be shared; old ?type= links map to a theme.
 */
import { matches } from '../lib/search';
import { iconSvg } from '../config/icons';
import { isSaved } from '../lib/storage';

interface Hit { q: string; id: string; u: string; t: string; k: string; m: string; i: string; a: string; w: string; v: 0 | 1; th: string[]; map: string }
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const TYPE_TO_THEME: Record<string, string> = { food: 'restaurants', landmark: 'landmarks', nature: 'destinations', shopping: 'shopping', outing: 'experiences' };
/** Old theme ids from before the owner's curated list (2026-12-19). */
const OLD_THEME: Record<string, string> = { 'must-see': 'destinations', coffee: 'cafes', family: 'destinations', nature: 'destinations' };

export function initDiscover(root: HTMLElement) {
  const str = JSON.parse(root.querySelector('[data-strings]')!.textContent!) as { results: string[]; lang: string; save: string; saved: string; onMap: string; video: string; themes: Record<string, string> };
  const all = JSON.parse(root.querySelector('[data-hits]')!.textContent!) as Hit[];
  const grid = root.querySelector<HTMLElement>('[data-grid]')!;
  const input = root.querySelector<HTMLInputElement>('[data-search]')!;
  const form = root.querySelector<HTMLFormElement>('[data-form]')!;
  const rows = root.querySelector<HTMLElement>('[data-rows]')!;
  const results = root.querySelector<HTMLElement>('[data-results]')!;
  const title = root.querySelector<HTMLElement>('[data-res-title]')!;
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const none = root.querySelector<HTMLElement>('[data-none]')!;
  const clear = root.querySelector<HTMLButtonElement>('[data-clear]')!;
  const chips = [...root.querySelectorAll<HTMLAnchorElement>('[data-theme]')];
  const nf = new Intl.NumberFormat(str.lang === 'ar' ? 'ar-SA' : 'en');
  const label = (n: number) => str.results[n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 10 ? 3 : 4].replace(/[\d٠-٩]+/, nf.format(n));
  const sizes = '(min-width: 1100px) 25vw, (min-width: 700px) 33vw, 50vw';

  const p = new URLSearchParams(location.search);
  let theme = p.get('t') ?? TYPE_TO_THEME[p.get('type') ?? ''] ?? '';
  theme = OLD_THEME[theme] ?? theme;
  if (!(theme in str.themes)) theme = '';
  input.value = (p.get('q') ?? '').slice(0, 80);

  function card(h: Hit): string {
    const on = h.id ? isSaved(h.id) : false;
    const img = h.i
      ? `<picture><source type="image/avif" srcset="${h.a}" sizes="${sizes}"><source type="image/webp" srcset="${h.w}" sizes="${sizes}"><img class="hit__img" src="${h.i}" alt="" loading="lazy" decoding="async" width="480" height="600"></picture>`
      : `<span class="hit__blank" aria-hidden="true">${esc(h.t)}</span>${h.v ? `<span class="hit__ill">▶ ${esc(str.video)}</span>` : ''}`;
    return `<li class="hit"><a class="hit__link" href="${h.u}"><span class="hit__media">${img}</span>
      <span class="hit__k">${esc(h.k)}</span><span class="hit__t">${esc(h.t)}</span><span class="hit__m">${esc(h.m)}</span></a>
      <span class="hit__tools">${h.id ? `<button type="button" class="hit__btn" data-save="${h.id}" aria-pressed="${on}" aria-label="${esc(`${on ? str.saved : str.save}: ${h.t}`)}" data-label-on="${esc(`${str.saved}: ${h.t}`)}" data-label-off="${esc(`${str.save}: ${h.t}`)}">${iconSvg('heart', 18)}</button>` : ''}<a class="hit__btn" href="${h.map}" aria-label="${esc(`${str.onMap}: ${h.t}`)}">${iconSvg('pin', 18)}</a></span></li>`;
  }

  function apply(push = true) {
    const q = input.value.trim().slice(0, 80);
    const on = !!(q || theme);
    rows.hidden = on;
    results.hidden = !on;
    clear.hidden = !q;
    for (const c of chips) { if ((c.dataset.theme ?? '') === theme) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }
    if (on) {
      const found = all.filter((h) => (!theme || h.th.includes(theme)) && (!q || matches(h.q, q)));
      grid.innerHTML = found.slice(0, 80).map(card).join('');
      title.textContent = theme ? str.themes[theme] : '';
      title.hidden = !theme;
      count.textContent = q ? label(found.length) : '';
      count.hidden = !q;
      none.hidden = found.length > 0;
    }
    if (push) {
      const u = new URL(location.href);
      u.searchParams.delete('type');
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      if (theme) u.searchParams.set('t', theme); else u.searchParams.delete('t');
      history.replaceState(null, '', u);
    }
  }

  const pick = (t: string) => {
    theme = t;
    apply();
    const top = root.querySelector<HTMLElement>('[data-chips]')!.getBoundingClientRect().top + scrollY - 90;
    if (scrollY > top) scrollTo({ top, behavior: 'auto' });
  };
  for (const c of chips) c.addEventListener('click', (e) => { e.preventDefault(); pick(c.dataset.theme ?? ''); });
  root.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-show-theme]');
    if (a && a.dataset.showTheme! in str.themes) { e.preventDefault(); pick(a.dataset.showTheme!); }
  });
  let timer = 0;
  input.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(apply, 120); });
  form.addEventListener('submit', (e) => { e.preventDefault(); apply(); input.blur(); });
  clear.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
  apply(false);
}
