import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SendToSelect, sendToName, type CheckPerson } from "@/components/work/SendToSelect";

// The shared "Send to" (owner 2026-11-21: one component for an order's and an entry's Upload & submit) must show the
// same list as the order's had: the Checker first, then the Incharge (no check), then the designers by name.
const team: CheckPerson[] = [
  { id: "k1", name: "Ahmed", role: "checker" },
  { id: "i1", name: "Hunain", role: "incharge" },
  { id: "d2", name: "Zara", role: "designer" },
  { id: "d1", name: "Ali", role: "designer" },
];
const html = (props: Partial<Parameters<typeof SendToSelect>[0]> = {}) =>
  renderToStaticMarkup(createElement(SendToSelect, { id: "x", team, value: "checker", onChange: () => undefined, ...props }));
const options = (h: string) => [...h.matchAll(/<option value="([^"]+)"[^>]*>([^<]*)<\/option>/g)].map((m) => [m[1], m[2]]);

describe("SendToSelect", () => {
  it("lists the Checker, the Incharge, then the designers by name", () => {
    expect(options(html())).toEqual([
      ["checker", "Ahmed · Checker"],
      ["incharge", "Hunain · Incharge (no check)"],
      ["d1", "Ali (to check)"],
      ["d2", "Zara (to check)"],
    ]);
    expect(html()).toContain('<optgroup label="Filing team">');
  });
  it("takes the Incharge's name when the team leaves them out", () => {
    const h = renderToStaticMarkup(createElement(SendToSelect, { id: "x", team: team.filter((x) => x.role !== "incharge"), value: "checker", onChange: () => undefined, inchargeName: "Hunain" }));
    expect(options(h)[1]).toEqual(["incharge", "Hunain · Incharge (no check)"]);
  });
  it("no names known: plain labels", () => expect(options(html({ team: [] }))).toEqual([["checker", "Checker"], ["incharge", "Incharge (no check)"]]));
  it("names the Send button", () => {
    expect(sendToName(team, "checker")).toBe("Checker");
    expect(sendToName(team, "incharge")).toBe("Incharge");
    expect(sendToName(team, "d2")).toBe("Zara");
  });
});
