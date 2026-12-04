import { describe, expect, it } from "vitest";
import { pickAudience, type AudienceFact, type StaffUser } from "@/lib/domain/audience";

/** Owner 2026-12-04: a change rings only the staff accounts it shows to (one account per stage). */
const users: StaffUser[] = [
  { id: "admin", roles: ["admin"], dept: null },
  { id: "printing", roles: ["printing"], dept: null },
  { id: "transfer", roles: ["transfer"], dept: null },
  { id: "cutting", roles: ["cutting"], dept: null },
  { id: "packing", roles: ["packing"], dept: null },
  { id: "shipment", roles: ["shipment"], dept: null },
  { id: "photos", roles: ["shipment_photos"], dept: null },
  { id: "f-inch", roles: ["incharge"], dept: "filing" },
  { id: "m-inch", roles: ["incharge"], dept: "mockup" },
  { id: "f-des-1", roles: ["designer"], dept: "filing" },
  { id: "f-des-2", roles: ["designer"], dept: "filing" },
  { id: "both", roles: ["incharge", "designer"], dept: "mockup" },
  { id: "checker", roles: ["checker"], dept: "filing" },
  { id: "camera", roles: ["camera"], dept: null },
];
const pick = (facts: AudienceFact[]) => pickAudience(facts, users).sort();

describe("pickAudience", () => {
  it("Admin always, even with nothing else known", () => {
    expect(pick([])).toEqual(["admin"]);
  });

  it("an order moving Printing → Transfer rings Admin, both stages and the people on it; not Cutting or the others", () => {
    expect(pick([
      { k: "role", v: "transfer" },
      { k: "label", v: "Printing" }, { k: "label", v: "Transfer" },
      { k: "role", v: "incharge", d: "filing" },
      { k: "user", v: "f-des-1" },
    ])).toEqual(["admin", "f-des-1", "f-inch", "printing", "transfer"]);
  });

  it("a stage's name in history (Packed → packing, Receiving…) finds that stage", () => {
    expect(pick([{ k: "label", v: "Packed" }])).toEqual(["admin", "packing"]);
  });

  it("a designer is rung by id only: another designer of the department is not", () => {
    expect(pick([{ k: "role", v: "designer" }, { k: "user", v: "f-des-2" }])).toEqual(["admin", "f-des-2"]);
  });

  it("an Incharge is rung for their own department only", () => {
    expect(pick([{ k: "role", v: "incharge", d: "mockup" }])).toEqual(["admin", "both", "m-inch"]);
    expect(pick([{ k: "label", v: "Filing Incharge" }])).toEqual(["admin", "f-inch"]);
  });

  it("the single desks by their labels: Filing Checker, Camera, Shipment Pictures", () => {
    expect(pick([{ k: "label", v: "Filing Checker" }, { k: "label", v: "Camera" }, { k: "label", v: "Shipment Pictures" }]))
      .toEqual(["admin", "camera", "checker", "photos"]);
  });

  it("names no one for the customer's side, Done or an unknown label", () => {
    expect(pick([{ k: "role", v: "client" }, { k: "role", v: "done" }, { k: "label", v: "Customer" }, { k: "label", v: "Something else" }, { k: "user", v: null }]))
      .toEqual(["admin"]);
  });

  it("a user id that is not an active staff account is skipped", () => {
    expect(pick([{ k: "user", v: "someone-gone" }])).toEqual(["admin"]);
  });
});
