/**
 * Spec 019 (research R8, R9): which staff pages an account keeps on its device. Every menu page of the account except
 * Administration and Reports (prices, users, reports stay online only). Pure.
 */
export const ONLINE_ONLY = /^\/app\/(administration|reports|billing)(\/|$|\?)/;

export function offlinePages(hrefs: string[]): string[] {
  const out = new Set<string>();
  for (const h of hrefs) {
    if (!h.startsWith("/app/") || ONLINE_ONLY.test(h)) continue;
    out.add(h.split("#")[0]);
  }
  return [...out];
}
