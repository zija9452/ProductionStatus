import { describe, expect, it } from "vitest";
import { dbMessage, ERR, friendlyError, isTechnical, pgCodeOf, unexpected } from "@/lib/domain/errors";

/** Drizzle wraps the driver's error: "Failed query: …" with the Postgres error (and its code) as the cause. */
const drizzle = (code: string) => Object.assign(new Error('Failed query: insert into "fabric" ("id", "name") values (default, $1) returning "id" params: Polyzone,7eb1b7e4-5ec3'), {
  cause: Object.assign(new Error('duplicate key value violates unique constraint "fabric_owner_name_gsm_unique"'), { code }),
});

describe("owner 2026-11-25: errors users can read", () => {
  it("finds the Postgres code under Drizzle's wrapper", () => {
    expect(pgCodeOf(drizzle("23505"))).toBe("23505");
    expect(pgCodeOf(new Error("x"))).toBeNull();
  });
  it("turns database rules into plain messages", () => {
    expect(dbMessage(drizzle("23505"))).toBe(ERR.duplicate);
    expect(dbMessage(drizzle("23503"))).toBe(ERR.inUse);
    for (const c of ["23502", "23514", "22001", "22P02"]) expect(dbMessage(drizzle(c))).toBe(ERR.invalid);
    expect(dbMessage(drizzle("08006"))).toBe(ERR.connection);
    expect(dbMessage(new Error("fetch failed"))).toBe(ERR.connection);
    expect(dbMessage(new Error("boom"))).toBeNull();
  });
  it("never shows SQL, ids or JS errors in the browser", () => {
    const m = friendlyError(drizzle("23505"));
    expect(m).toBe(ERR.duplicate);
    expect(m).not.toMatch(/insert|fabric_owner|7eb1b7e4/);
    expect(friendlyError(new TypeError("Cannot read properties of undefined (reading 'id')"))).toBe(unexpected());
    expect(friendlyError(new Error("relation \"x\" does not exist"))).toBe(unexpected());
  });
  it("shows Next's hidden production error as a calm message with its Ref", () => {
    const e = Object.assign(new Error("An error occurred in the Server Components render. The specific message is omitted in production builds"), { digest: "123456" });
    expect(friendlyError(e)).toBe(unexpected("123456"));
  });
  it("keeps a message meant for users", () => {
    expect(friendlyError(new Error("Polyzone 160 GSM already exists."))).toBe("Polyzone 160 GSM already exists.");
    expect(friendlyError(new Error("Upload failed (413): File size too large."))).toBe("Upload failed (413): File size too large.");
    expect(friendlyError(new Error("Failed to fetch"))).toBe(ERR.connection);
    expect(friendlyError(undefined)).toBe(unexpected());
  });
  it("tells technical text apart", () => {
    expect(isTechnical("Failed query: select 1")).toBe(true);
    expect(isTechnical("Choose a fabric.")).toBe(false);
  });
});

describe("connection errors", () => {
  it("knows the browser's failed loads, not an upload message", () => {
    expect(friendlyError(new Error("Load failed"))).toBe(ERR.connection);
    expect(friendlyError(new Error("Upload failed (500)."))).toBe("Upload failed (500).");
  });
});
