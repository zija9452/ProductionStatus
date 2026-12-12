/**
 * Search boxes (owner 2026-12-11, "like European Sports"): one rule for every search box. Pure; used by the server
 * (lib/search-where.ts) and in the browser (lists already loaded, the offline copy).
 *
 * - Order / mockup / invoice / shortfall / shipment numbers are exact: "OR-12", "or12", "12" or "00012" find OR-00012
 *   (and its parts OR-00012-1), never OR-00120 or OR-01234. A bare number tries every prefix the box knows.
 * - Everything else is words in any order: every word must be somewhere in the row ("lions jersey" finds
 *   "Jersey · Lions FC").
 */

/** Code prefixes and how many digits each is padded to. */
export const CODE_DIGITS: Record<string, number> = { MR: 5, OR: 5, INV: 5, SH: 5, SF: 3 };
export const REQUEST_PREFIXES = ["MR", "OR", "SR"] as const;

/** The words typed: split on spaces and commas, lower case; at most 8 words of 60 letters. */
export function searchWords(q?: string | null): string[] {
  return (q ?? "").toLowerCase().split(/[\s,;]+/).map((w) => w.trim().slice(0, 60)).filter(Boolean).slice(0, 8);
}

/**
 * The exact codes a word stands for, or null when it is not a code. "or-12" → ["OR-00012"]; "12" with MR and OR →
 * ["MR-00012", "OR-00012"]; "OR-1691-1" → ["OR-01691-1"]. Without a prefix only plain digits count (so a date such as
 * "11-12" stays a word).
 */
export function codeCandidates(word: string, prefixes: readonly string[]): string[] | null {
  const m = /^([a-z]+)?-?0*(\d+)((?:-\d+)*)$/i.exec(word.trim());
  if (!m) return null;
  const pre = m[1]?.toUpperCase();
  if (pre ? !prefixes.includes(pre) : m[3] !== "") return null;
  return (pre ? [pre] : [...prefixes]).map((p) => `${p}-${m[2].padStart(CODE_DIGITS[p] ?? 5, "0")}${m[3]}`);
}

/** Every word is a code: the box searches numbers only, exactly. Null otherwise (or nothing typed). */
export function exactCodes(q: string | null | undefined, prefixes: readonly string[]): string[] | null {
  const words = searchWords(q);
  if (!words.length || !prefixes.length) return null;
  const all: string[] = [];
  for (const w of words) {
    const c = codeCandidates(w, prefixes);
    if (!c) return null;
    all.push(...c);
  }
  return all;
}

/** A code equal to one of `wanted`, or a part of one (OR-00012-1 for OR-00012). */
export const codeHit = (code: string, wanted: string[]) => {
  const c = code.toUpperCase();
  return wanted.some((w) => c === w || c.startsWith(`${w}-`));
};

/** Same rule for a row already in the browser: `codes` are its numbers, `text` the rest (names, titles …). */
export function matchesSearch(q: string | null | undefined, codes: (string | null | undefined)[], text: (string | null | undefined)[], prefixes: readonly string[] = REQUEST_PREFIXES): boolean {
  const words = searchWords(q);
  if (!words.length) return true;
  const own = codes.filter((c): c is string => !!c);
  const exact = own.length ? exactCodes(q, prefixes) : null;
  if (exact) return own.some((c) => codeHit(c, exact));
  const hay = [...own, ...text].filter(Boolean).join(" ").toLowerCase();
  return words.every((w) => hay.includes(w));
}

/** Words in any order only (lists with no numbers: customers, fabrics, users …). */
export const matchesWords = (q: string | null | undefined, ...text: (string | null | undefined)[]) => matchesSearch(q, [], text);

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** A word that may be part of a date ("11", "dec", "2026", "11/12"): only then is a date column searched. */
export const mayBeDate = (w: string) => /\d/.test(w) || (w.length >= 3 && MONTHS.includes(w.slice(0, 3)));

/** A word for LIKE: % _ and \ taken literally. */
export const escapeLike = (w: string) => w.replace(/[\\%_]/g, (c) => `\\${c}`);
