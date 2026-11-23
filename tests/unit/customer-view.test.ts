import { describe, expect, it } from "vitest";
import { forCustomer } from "@/lib/requests/customer-view";

const h = (fromLabel: string, toLabel: string, note: string) => ({ fromLabel, toLabel, note, actorId: "staff-1" });
const f = (id: string, scope: string, rev: number | null = null, messageId: string | null = null) => ({ id, scope, rev, messageId });

describe("forCustomer", () => {
  const r = {
    sentRev: 2,
    messages: [{ id: "m-customer" }],
    history: [
      h("Customer", "Admin", "Please use red"),
      h("Admin", "Mockup Incharge", "Internal: logo is blurry"),
      h("Mockup Incharge", "Mockup Designer · Ali", "Collar round"),
      h("Admin", "Customer", "Here is your mockup"),
      h("Packing", "Dispatched", "Box 3 damaged"),
    ],
    files: [
      f("design", "design"), f("item", "item"),
      f("reply-own", "reply", null, "m-customer"), f("reply-staff", "reply", null, "m-staff"),
      f("rev1", "mockup_rev", 1), f("rev2", "mockup_rev", 2), f("rev3", "mockup_rev", 3), f("print", "print_rev", 1),
    ],
  };
  const v = forCustomer(r);

  it("keeps notes to and from the customer only, and drops staff ids", () => {
    expect(v.history.map((x) => x.note)).toEqual(["Please use red", "", "", "Here is your mockup", ""]);
    expect(v.history.every((x) => x.actorId === null)).toBe(true);
  });
  it("keeps their files, chat files of their chat and sent revisions only", () => {
    expect(v.files.map((x) => x.id)).toEqual(["design", "item", "reply-own", "rev1", "rev2"]);
  });
  it("nothing sent yet: no revisions", () => {
    expect(forCustomer({ ...r, sentRev: null }).files.some((x) => x.id.startsWith("rev"))).toBe(false);
  });
});
