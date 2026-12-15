import { describe, it, expect } from 'vitest';
import { normalize, buildHaystack, matches, score } from '../../src/lib/search';

describe('search normalisation', () => {
  it('unifies Arabic letter variants and strips diacritics and the article', () => {
    expect(normalize('مَسْجِد قُبَاء')).toBe(normalize('مسجد قباء'));
    expect(normalize('المدينة')).toBe(normalize('مدينه'));
    expect(normalize('إحرام')).toBe(normalize('احرام'));
  });
  it('matches Latin spelling variants', () => {
    const h = buildHaystack(['Quba Mosque', 'Masjid Quba']);
    expect(matches(h, 'qubaa')).toBe(true);
    expect(matches(h, "Quba'")).toBe(true);
    expect(matches(h, 'al-masjid quba')).toBe(true);
    expect(matches(h, 'uhud')).toBe(false);
  });
  it('requires every token to match', () => {
    const h = buildHaystack(['Hejaz Railway Museum', 'متحف سكة حديد الحجاز']);
    expect(matches(h, 'railway museum')).toBe(true);
    expect(matches(h, 'railway mall')).toBe(false);
    expect(matches(h, 'سكة الحجاز')).toBe(true);
  });
  it('ranks name-prefix hits above substring and haystack hits', () => {
    const h = buildHaystack(['Quba Mosque', 'religious']);
    expect(score('Quba Mosque', h, 'quba')).toBe(3);
    expect(score('Quba Mosque', h, 'mosque')).toBe(2);
    expect(score('Quba Mosque', h, 'religious')).toBe(1);
    expect(score('Quba Mosque', h, '')).toBe(0);
  });
});
