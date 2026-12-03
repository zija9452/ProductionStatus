import { describe, expect, it } from "vitest";
import { historyKind, kindOf, withKind } from "@/lib/domain/history-kind";

// Every action text the app writes (owner 2026-11-17: typed history), with the kind it must get.
const CASES: [string, string, Record<string, unknown>?][] = [
  ["Submitted", "submitted"], ["Forwarded", "forwarded"], ["Assigned to Hifza", "assigned", { name: "Hifza" }],
  ["Submitted Rev", "rev_submitted"], ["Submitted Rev 3", "rev_submitted", { rev: 3 }], ["Checked", "checked"],
  ["Approved by Incharge", "approved_by_incharge"], ["Approved by Incharge · sent to production", "to_production"],
  ["Released to production", "to_production"], ["Add-on · reused print files from OR-1001-1", "to_production"],
  ["Sent back", "sent_back"], ["Sent back to Printing", "sent_back"], ["Article added", "article_added"],
  ["Old design ordered in OR-1004", "old_design_ordered"], ["Added 2 office pictures", "office_pictures_added"],
  ["Machine changed · Epson → Mimaki", "machine_changed"],
  ["Already done (offline)", "offline_already_done"], ["Not applied (offline)", "offline_not_applied"],
  ["Sent to customer", "sent_to_customer"], ["Question to customer", "question_to_customer"], ["Customer replied", "customer_replied"],
  ["Approved", "customer_approved"], ["Approved (recorded by Admin)", "customer_approved", { byAdmin: true }],
  ["Approved by Admin for the customer", "admin_approved_for_customer"],
  ["Customer requested changes", "customer_changes"], ["Customer requested changes (recorded by Admin)", "customer_changes", { byAdmin: true }],
  ["Reopened for changes", "reopened"], ["Reopened for customer", "reopened"],
  ["Change requested", "change_requested"], ["Change accepted", "change_accepted"], ["Change accepted (approved)", "change_accepted"],
  ["Change declined", "change_declined"],
  ["Test print sent to Printing", "tp_sent", { name: "Printing" }], ["Test print sent to Cutting", "tp_sent"],
  ["Test print sent to customer", "tp_sent_to_customer"], ["Test print with Camera for photos", "tp_at_camera"],
  ["Test print photos to Filing Incharge", "tp_photos_incharge"], ["Test print photos to Admin", "tp_photos_admin"],
  ["Test print approved", "tp_approved"], ["Test print approved · Rev 2", "tp_approved", { rev: 2 }],
  ["Test print approved by Admin for the customer", "tp_approved", { byAdmin: true }],
  ["Test print change requested · Rev 2 · approve", "tp_change_requested", { rev: 2, approve: true }],
  ["Test print change requested", "tp_change_requested"], ["Change accepted · test print", "tp_change_accepted"],
  ["Test print done", "tp_done"],
  ["Printing completed", "stage_completed", { stage: "printing" }], ["Receiving completed", "stage_completed", { stage: "received" }],
  ["Packed completed", "stage_completed", { stage: "packing" }], ["Shipment completed", "stage_completed", { stage: "shipment" }],
  ["Packed", "packed"], ["Packed · waiting for the other parts", "packed_waiting"], ["Sent to Shipment early by Admin", "sent_to_shipment_early"],
  ["Dispatched", "dispatched"], ["Partially dispatched", "partially_dispatched"], ["Created at Shipment (made before)", "created_at_shipment"],
  ["On hold · waiting for design approval", "on_hold"], ["Design approved · ready to start", "released"], ["Cancelled by Admin", "cancelled"],
  ["Merged with OR-1001-1", "merged"],
  ["Shortfall reported", "shortfall_reported"], ["Shortfall OR-1001-1-S1", "shortfall_reported"],
  ["Shortfall OR-1001-1-S1 merged", "shortfall_merged"], ["Shortfall OR-1-S2 merged into OR-1-S1", "shortfall_merged"],
  ["Shortfall OR-1001-1-S1 cancelled", "shortfall_cancelled"],
  ["Deadline changed · 2026-11-19 → 2026-11-17", "deadline_changed", { from: "2026-11-19", to: "2026-11-17" }],
  ["Deadline changed ·  → 2026-11-17", "deadline_changed", { from: null, to: "2026-11-17" }],
  ["Priority changed · Normal → Rush", "priority_changed"],
  ["Customer message", "customer_message"], ["Replied to customer", "replied_to_customer"], ["Message marked as handled", "chat_handled"],
  ["Message from Incharge", "message_from_incharge"], ["Message from Admin", "message_from_admin"], ["Message from Designer", "message_from_designer"],
];

describe("historyKind (owner 2026-11-17: typed history)", () => {
  it.each(CASES)("%s → %s", (action, kind, data) => {
    const k = historyKind(action);
    expect(k.kind).toBe(kind);
    if (data) expect(k.data).toMatchObject(data);
  });
  it("an unknown text is 'other', never a wrong kind", () => {
    expect(historyKind("Something new").kind).toBe("other");
  });
  it("withKind keeps a given kind and adds the data; kindOf reads the stored kind first", () => {
    expect(withKind({ action: "Printing completed" })).toMatchObject({ kind: "stage_completed", data: { stage: "printing" } });
    expect(withKind({ action: "x", kind: "packed" }).kind).toBe("packed");
    expect(kindOf({ action: "Printing completed", kind: "other" })).toBe("other");
    expect(kindOf({ action: "Printing completed" })).toBe("stage_completed");
  });
});
