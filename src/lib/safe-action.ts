import { unstable_rethrow } from "next/navigation";
import { dbMessage, unexpected } from "@/lib/domain/errors";

type Failed = { ok: false; error: string };

/** A short code the user can read out ("7F3K2"); the server log line carries the same one. */
const newRef = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[b % 32]).join("");

/**
 * Wraps a server action that returns `{ ok, error }` (owner 2026-11-25): an error it throws (a database rule, a lost
 * connection, a bug) comes back as `{ ok: false, error }` with a plain message and a Ref, never as SQL on the screen.
 * The full error is logged with the Ref. Next's redirect / notFound pass through.
 */
export function safe<A extends unknown[], R extends { ok: boolean }>(fn: (...args: A) => Promise<R>) {
  return async (...args: A): Promise<R | Failed> => {
    try {
      return await fn(...args);
    } catch (e) {
      unstable_rethrow(e);
      const ref = newRef();
      console.error(`[action ${fn.name || "anonymous"}] Ref ${ref}`, e);
      return { ok: false, error: dbMessage(e) ?? unexpected(ref) };
    }
  };
}
