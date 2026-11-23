/**
 * The band under every mockup picture a customer gets (owner 2026-11-10), so a picture forwarded to another app still
 * says which revision it is: "J&S · MR-1003 · A1 · Rev 1" (Revs from 0). No reference code (owner 2026-11-12): mockups count only
 * the customer's rounds, so MR + article + Rev finds the picture.
 */

/** The band's text. `article` is the article's number in its MR (null on a mockup without articles). */
export function stampLabel(code: string, article: number | null, rev: string | null): string {
  return ["J&S", code, article ? `A${article}` : null, rev ? `Rev ${rev}` : null].filter(Boolean).join(" · ");
}
