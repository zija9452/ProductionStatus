import { and, ilike, like, or, sql, type AnyColumn, type SQL } from "drizzle-orm";
import { escapeLike, exactCodes, mayBeDate, searchWords } from "@/lib/domain/search";

type Col = AnyColumn | SQL;

/**
 * The database side of a search box (owner 2026-12-11, lib/domain/search.ts): numbers exact, the rest words in any
 * order. Fast on big tables through the trigram indexes (drizzle/0133_search_trgm.sql).
 *
 * - `codes`: columns holding numbers (OR-00012 …), `prefixes`: which kinds; `codeSql`: more exact matches (another table).
 * - `text`: name / title columns, each word must be in one of them (or in a code column).
 * - `dates`: date text columns, searched only for words that may be dates ("11", "dec").
 * - `wordSql`: more per-word matches (another table).
 */
export function searchWhere(q: string | null | undefined, o: {
  codes?: Col[]; prefixes?: readonly string[]; codeSql?: (codes: string[]) => SQL;
  text?: Col[]; dates?: Col[]; wordSql?: (like: string) => SQL;
}): SQL | undefined {
  const words = searchWords(q);
  if (!words.length) return undefined;
  const exact = o.codes?.length || o.codeSql ? exactCodes(q, o.prefixes ?? []) : null;
  if (exact) {
    return or(
      ...(o.codes ?? []).flatMap((c) => [sql`${c} in ${exact}`, ...exact.map((x) => like(c, `${x}-%`))]),
      o.codeSql?.(exact),
    );
  }
  return and(...words.map((w) => {
    const l = `%${escapeLike(w)}%`;
    return or(
      ...[...(o.codes ?? []), ...(o.text ?? [])].map((c) => ilike(c, l)),
      ...(mayBeDate(w) ? (o.dates ?? []).map((c) => ilike(c, l)) : []),
      o.wordSql?.(l),
    );
  }));
}
