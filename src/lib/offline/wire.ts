/**
 * JSON that keeps dates (spec 019, 2026-12-03). Background saving now reads through a plain GET instead of Server
 * Actions; Server Actions kept `Date`, `Map`, `Set` and `bigint` values, plain JSON turns a date into a string and the
 * saved detail panels then break offline (a date shown with `.toLocaleString()`). These are tagged on the server and
 * turned back on the device. Used on both sides: no server or browser imports here.
 */
type Tagged = { $d: string } | { $m: [unknown, unknown][] } | { $s: unknown[] } | { $b: string };

export function toWire(value: unknown): string {
  return JSON.stringify(value, function (this: Record<string, unknown>, key, v: unknown) {
    // `v` is already a string for a Date (its toJSON ran first); the holder still has the Date itself.
    const raw = key === "" ? value : this[key];
    if (raw instanceof Date) return { $d: Number.isNaN(raw.getTime()) ? "" : raw.toISOString() };
    if (raw instanceof Map) return { $m: [...raw.entries()] };
    if (raw instanceof Set) return { $s: [...raw.values()] };
    if (typeof raw === "bigint") return { $b: raw.toString() };
    return v;
  });
}

const only = (o: Record<string, unknown>, k: string) => Object.keys(o).length === 1 && k in o;

export function fromWire<T>(text: string): T {
  return JSON.parse(text, (_key, v: unknown) => {
    if (!v || typeof v !== "object" || Array.isArray(v)) return v;
    const o = v as Record<string, unknown> & Partial<Tagged>;
    if (only(o, "$d") && typeof o.$d === "string") return o.$d ? new Date(o.$d) : new Date(NaN);
    if (only(o, "$m") && Array.isArray(o.$m)) return new Map(o.$m as [unknown, unknown][]);
    if (only(o, "$s") && Array.isArray(o.$s)) return new Set(o.$s);
    if (only(o, "$b") && typeof o.$b === "string") return BigInt(o.$b);
    return v;
  }) as T;
}
