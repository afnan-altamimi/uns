/**
 * Scroll-linked progress without scroll hijacking: the page scrolls natively,
 * and every element marked [data-progress] gets a CSS custom property --p
 * (0..1) that scenes use for transforms and opacity.
 *
 *   data-progress="pin"  — tall section with a sticky stage: 0 when its top
 *                          reaches the viewport top, 1 when its bottom
 *                          reaches the viewport bottom.
 *   data-progress="pass" — 0 when it enters at the bottom, 1 when it leaves
 *                          at the top.
 *   data-progress-write="none" — only notify listeners; the element writes --p
 *                          itself (e.g. to a few layers instead of its subtree).
 */
type Listener = (p: number) => void;
interface Tracked { el: HTMLElement; mode: 'pin' | 'pass'; write: boolean; last: number; listeners: Listener[] }

const tracked: Tracked[] = [];
let ticking = false;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function measure(t: Tracked, vh: number): number {
  const r = t.el.getBoundingClientRect();
  if (t.mode === 'pin') {
    const span = r.height - vh;
    return span <= 0 ? (r.top <= 0 ? 1 : 0) : clamp(-r.top / span);
  }
  return clamp((vh - r.top) / (vh + r.height));
}

const next: number[] = [];
function update() {
  ticking = false;
  const vh = window.innerHeight;
  // Read every position first, then write: interleaving reads with --p writes
  // would force a style recalculation per tracked element per frame.
  for (let i = 0; i < tracked.length; i++) next[i] = measure(tracked[i], vh);
  for (let i = 0; i < tracked.length; i++) {
    const t = tracked[i], p = next[i];
    if (Math.abs(p - t.last) < 0.0005) continue;
    t.last = p;
    if (t.write) t.el.style.setProperty('--p', p.toFixed(4));
    for (const fn of t.listeners) fn(p);
  }
}

function request() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

let bound = false;
function bind() {
  if (bound) return;
  bound = true;
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
}

export function track(el: HTMLElement, listener?: Listener): () => number {
  const mode = el.dataset.progress === 'pass' ? 'pass' : 'pin';
  let t = tracked.find((x) => x.el === el);
  if (!t) {
    t = { el, mode, write: el.dataset.progressWrite !== 'none', last: -1, listeners: [] };
    tracked.push(t);
  }
  if (listener) t.listeners.push(listener);
  bind();
  request();
  const ref = t;
  return () => Math.max(0, ref.last);
}

export function initProgress(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-progress]').forEach((el) => track(el));
}

/** Map p from [a, b] to 0..1 (clamped). */
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** Smooth ease in-out. */
export const ease = (x: number) => x * x * (3 - 2 * x);

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
