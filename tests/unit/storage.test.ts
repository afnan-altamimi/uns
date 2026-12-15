import { describe, it, expect, beforeEach } from 'vitest';

const mem = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
  window: new EventTarget(),
});
const s = await import('../../src/lib/storage');

describe('local storage (saved places and plan)', () => {
  beforeEach(() => mem.clear());
  it('toggles saved places, newest first', () => {
    expect(s.toggleSaved('a')).toBe(true);
    s.toggleSaved('b');
    expect(s.getSaved()).toEqual(['b', 'a']);
    expect(s.toggleSaved('a')).toBe(false);
    expect(s.getSaved()).toEqual(['b']);
  });
  it('adds plan stops without duplicates and keeps order', () => {
    s.addToPlan(['a', 'b']);
    s.addToPlan(['b', 'c']);
    expect(s.getPlan().map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
  it('reorders and removes plan stops, ignoring moves past the ends', () => {
    s.addToPlan(['a', 'b', 'c']);
    s.movePlanStop('c', -1);
    expect(s.getPlan().map((x) => x.id)).toEqual(['a', 'c', 'b']);
    s.movePlanStop('a', -1);
    expect(s.getPlan().map((x) => x.id)).toEqual(['a', 'c', 'b']);
    s.removeFromPlan('c');
    expect(s.getPlan().map((x) => x.id)).toEqual(['a', 'b']);
    s.clearPlan();
    expect(s.getPlan()).toEqual([]);
  });
  it('survives corrupted storage', () => {
    mem.set('uns:v1:saved', '{not json');
    expect(s.getSaved()).toEqual([]);
  });
  it('notifies listeners on change', () => {
    let n = 0;
    s.onStorageChange(() => n++);
    s.toggleSaved('x');
    expect(n).toBeGreaterThan(0);
  });
});
