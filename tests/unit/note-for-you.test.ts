import { describe, expect, it } from "vitest";
import { noteForYou } from "@/lib/domain/note-for-you";

const h = (fromLabel: string, toLabel: string, note: string, at: string, peerId: string | null = null) => ({ fromLabel, toLabel, note, at, peerId });

describe("noteForYou (owner 2026-11-12)", () => {
  const history = [
    h("Customer", "Admin", "Hoodie sizing", "2026-11-12T08:00:00Z"),
    h("Admin", "Filing Incharge", "Logo chhota", "2026-11-12T09:00:00Z"),
    h("Filing Incharge", "Filing Designer · Hira", "Sleeve check karo", "2026-11-12T10:00:00Z", "hira"),
    h("Admin", "Filing Incharge", "", "2026-11-12T11:00:00Z"),
  ];
  it("Incharge sees Admin's latest note, not the customer's", () => {
    expect(noteForYou(history, { role: "incharge", meId: "x" })?.note).toBe("Logo chhota");
  });
  it("designer sees only notes sent to them", () => {
    expect(noteForYou(history, { role: "designer", meId: "hira" })?.note).toBe("Sleeve check karo");
    expect(noteForYou(history, { role: "designer", meId: "samra", myName: "Samra" })).toBeNull();
  });
  it("Admin gets no customer note here", () => {
    expect(noteForYou(history, { role: "admin", meId: "a" })).toBeNull();
  });
  it("leaves out the customer's notes quoted by Assign (they show as Customer notes)", () => {
    const rows = [h("Admin", "Filing Incharge", "Customer: Hoodie sizing\n\nUse the jersey colors", "2026-11-12T09:00:00Z")];
    expect(noteForYou(rows, { role: "incharge", meId: "x" }, "Hoodie sizing")?.note).toBe("Use the jersey colors");
    expect(noteForYou([h("Admin", "Filing Incharge", "Customer: Hoodie sizing", "2026-11-12T09:00:00Z")], { role: "incharge", meId: "x" }, "Hoodie sizing")).toBeNull();
  });
  it("leaves out a quote of a quote (Incharge forwarding Admin's forward)", () => {
    const rows = [h("Filing Incharge", "Filing Designer · Hira", "Customer: Hoodie sizing\n\nAdmin: Customer: Hoodie sizing\n\nAdmin: Jersey colors", "2026-11-12T10:00:00Z", "hira")];
    expect(noteForYou(rows, { role: "designer", meId: "hira" }, "Hoodie sizing")?.note).toBe("Admin: Jersey colors");
  });
});
