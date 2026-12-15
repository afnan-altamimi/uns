/**
 * Bilingual search helpers. Arabic text is normalised so that common spelling
 * variants match: alef forms, taa marbuta / haa, alef maqsura / yaa, diacritics
 * and tatweel. Latin text is lower-cased and stripped of accents and punctuation
 * so "Qubaa", "Quba'" and "quba" all match.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // latin accents
    .replace(/[ً-ٰٟۖ-ۭ]/g, '') // arabic diacritics
    .replace(/ـ/g, '') // tatweel
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/^ال(?=\S{2,})/g, '')
    .replace(/\sال(?=\S{2,})/g, ' ')
    .replace(/['’`ʿʾ\-_.,()]/g, ' ')
    .replace(/\b(al|el|an|ar|as|ash|at|ad|az)\s/g, '')
    .replace(/(.)\1+/g, '$1') // collapse doubled letters: "masjid"/"masjjid", "quba"/"qubba"
    .replace(/\s+/g, ' ')
    .trim();
}

export interface Searchable {
  haystack: string;
}

export function buildHaystack(parts: (string | undefined | null)[]): string {
  return normalize(parts.filter(Boolean).join(' '));
}

/** Every token in the query must appear somewhere in the haystack. */
export function matches(haystack: string, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  return q.split(' ').every((tok) => haystack.includes(tok));
}

/** Simple relevance: name-prefix hits beat substring hits. */
export function score(name: string, haystack: string, query: string): number {
  const q = normalize(query);
  if (!q) return 0;
  const n = normalize(name);
  if (n.startsWith(q)) return 3;
  if (n.includes(q)) return 2;
  return matches(haystack, query) ? 1 : 0;
}
