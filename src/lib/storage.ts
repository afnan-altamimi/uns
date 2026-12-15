/**
 * Local-only personal data (no accounts, nothing leaves the device).
 * Keys are versioned so the format can evolve safely.
 */
const KEYS = { saved: 'uns:v1:saved', plan: 'uns:v1:plan', prefs: 'uns:v1:prefs' } as const;
export const CHANGE_EVENT = 'uns:storage';

export interface PlanStop { id: string; addedAt: number }
export interface Prefs { distance?: number | null; group?: string | null; view?: 'map' | 'list' }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode / quota: degrade silently */
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
}

export const getSaved = (): string[] => read<string[]>(KEYS.saved, []).filter((x) => typeof x === 'string');
export const isSaved = (id: string) => getSaved().includes(id);
export function toggleSaved(id: string): boolean {
  const s = getSaved();
  const i = s.indexOf(id);
  if (i >= 0) s.splice(i, 1);
  else s.unshift(id);
  write(KEYS.saved, s);
  return i < 0;
}
export function removeSaved(id: string) {
  write(KEYS.saved, getSaved().filter((x) => x !== id));
}

export const getPlan = (): PlanStop[] => read<PlanStop[]>(KEYS.plan, []).filter((x) => x && typeof x.id === 'string');
export const inPlan = (id: string) => getPlan().some((s) => s.id === id);
export function addToPlan(ids: string[]) {
  const plan = getPlan();
  for (const id of ids) if (!plan.some((s) => s.id === id)) plan.push({ id, addedAt: Date.now() });
  write(KEYS.plan, plan);
}
export function removeFromPlan(id: string) {
  write(KEYS.plan, getPlan().filter((s) => s.id !== id));
}
export function movePlanStop(id: string, delta: -1 | 1) {
  const plan = getPlan();
  const i = plan.findIndex((s) => s.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= plan.length) return;
  [plan[i], plan[j]] = [plan[j], plan[i]];
  write(KEYS.plan, plan);
}
export function clearPlan() {
  write(KEYS.plan, []);
}

export const getPrefs = (): Prefs => read<Prefs>(KEYS.prefs, {});
export function setPrefs(p: Partial<Prefs>) {
  write(KEYS.prefs, { ...getPrefs(), ...p });
}

export function onStorageChange(fn: () => void) {
  window.addEventListener(CHANGE_EVENT, fn);
  window.addEventListener('storage', fn);
}
