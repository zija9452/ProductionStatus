/**
 * What a user sees when something fails (owner 2026-11-25: "so the user does not panic"). Pure: used by the server
 * (`safe()` around actions) and the browser (`friendlyError` in catch blocks).
 *
 * 1. A mistake the user can fix: the action returns its own clear message (unchanged).
 * 2. A database rule that stopped the save: a plain message for that rule (`dbMessage`).
 * 3. Anything else: a calm message with a short Ref; the full error is only in the server log.
 * SQL, table names, ids and stack traces never reach the screen.
 */
import { NET_ERROR } from "./request";

export const ERR = {
  duplicate: "This already exists. Change the name (or GSM) and save again.",
  inUse: "This is in use somewhere else, so it can't be removed or changed.",
  invalid: "Some information is missing or too long. Check the form and try again.",
  connection: NET_ERROR,
} as const;

/** The calm message for an unexpected error; `ref` matches the server log line. */
export const unexpected = (ref?: string) =>
  `Something went wrong and it was not saved. Please try again. If it keeps happening, tell the admin.${ref ? ` (Ref: ${ref})` : ""}`;

/** A network failure, not a bug: an Event thrown as an error (a socket or image), or the browser's failed fetch. */
export function isConnectionError(reason: unknown): boolean {
  if (typeof Event !== "undefined" && reason instanceof Event) return true;
  const msg = reason instanceof Error ? reason.message : typeof reason === "string" ? reason : "";
  return /failed to fetch|networkerror|\bload failed|fetch failed|network request failed|connection (closed|lost|refused|terminated)|websocket|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/i.test(msg);
}

/** The Postgres error code (e.g. "23505") of an error or of one of its causes (Drizzle wraps the driver's error). */
export function pgCodeOf(e: unknown): string | null {
  for (let x: unknown = e, i = 0; x && typeof x === "object" && i < 5; x = (x as { cause?: unknown }).cause, i++) {
    const code = (x as { code?: unknown }).code;
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) return code;
  }
  return null;
}

/** A database or connection error as a plain message; null when it is neither (then it is unexpected). */
export function dbMessage(e: unknown): string | null {
  const code = pgCodeOf(e);
  if (code === "23505") return ERR.duplicate;
  if (code === "23503") return ERR.inUse;
  if (code === "23502" || code === "23514" || code === "22001" || code === "22P02" || code === "22003") return ERR.invalid;
  // 08: connection; 57P01-03: server shut down; 53300: too many connections.
  if (code && (code.startsWith("08") || /^57P0[1-3]$/.test(code) || code === "53300")) return ERR.connection;
  for (let x: unknown = e, i = 0; x && i < 5; x = (x as { cause?: unknown }).cause, i++) if (isConnectionError(x)) return ERR.connection;
  return null;
}

/** Text that is for developers, not users: SQL, driver and JS errors, stack lines, Next's hidden production error. */
export function isTechnical(msg: string): boolean {
  return msg.length > 300 || /failed query|insert into|select .* from|update ".*" set|delete from|violates|constraint|duplicate key|relation "|column "|syntax error|null value|invalid input syntax|TypeError|ReferenceError|SyntaxError|RangeError|cannot read propert|is not a function|is not defined|undefined|\bNaN\b|Server Components render|digest|ECONN|ETIMEDOUT|ENOTFOUND|\bat .+:\d+:\d+/i.test(msg);
}

/** For a catch block in the browser: the error's own message when it is meant for users, else a calm one. */
export function friendlyError(e: unknown): string {
  if (isConnectionError(e)) return ERR.connection;
  const msg = e instanceof Error ? e.message : typeof e === "string" ? e : "";
  const digest = e && typeof e === "object" && typeof (e as { digest?: unknown }).digest === "string" ? (e as { digest: string }).digest : undefined;
  if (digest || !msg.trim() || isTechnical(msg)) return dbMessage(e) ?? unexpected(digest);
  return msg;
}
