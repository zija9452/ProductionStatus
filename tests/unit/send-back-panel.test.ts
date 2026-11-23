import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// The side panel opens in a portal on the page; here it is drawn in place so the shared panel's own parts can be read.
vi.mock("@/components/work/StageTop", () => ({
  SidePanel: ({ title, actions, children }: { title: ReactNode; actions: ReactNode; children: ReactNode }) =>
    createElement("section", null, createElement("h2", null, title), createElement("header", null, actions), children),
}));
const { SendBackPanel } = await import("@/components/work/SendBackPanel");

const base = {
  heading: "Send to production", code: "OR-1-1", sendLabel: "Send to Printing", backLabel: "↩ Back to Designer", canBack: true,
  backing: false, setBacking: () => undefined, note: "", setNote: () => undefined, error: "", setError: () => undefined, busy: false,
  onClose: () => undefined, onSend: () => undefined, onBack: () => undefined,
};
const html = (p: Partial<typeof base> & { children?: ReactNode; backExtra?: ReactNode } = {}) => renderToStaticMarkup(createElement(SendBackPanel, { ...base, ...p }));
const buttons = (h: string) => [...h.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());

// Owner 2026-11-21: one component for an order's and an entry's "Send to production"; it must look as the order's did.
describe("SendBackPanel", () => {
  it("sending on: title, Cancel and Send in the head, the form, the red back link at the bottom", () => {
    const h = html({ children: createElement("p", null, "ROUTE") });
    expect(h).toContain("<h2>Send to production · OR-1-1</h2>");
    expect(buttons(h)).toEqual(["Cancel", "Send to Printing", "↩ Back to Designer"]);
    expect(h).toContain("ROUTE");
    expect(h).not.toContain("Why are you sending it back?");
  });
  it("no back link when it cannot go back", () => expect(buttons(html({ canBack: false }))).toEqual(["Cancel", "Send to Printing"]));
  it("sending back: the back title, ← Back and the back button, the why (and the designer pick), no form", () => {
    const h = html({ backing: true, children: createElement("p", null, "ROUTE"), backExtra: createElement("p", null, "WHO") });
    expect(h).toContain("<h2>↩ Back to Designer · OR-1-1</h2>");
    expect(buttons(h)).toEqual(["← Back", "↩ Back to Designer"]);
    expect(h).toContain("Why are you sending it back?");
    expect(h).toContain("WHO");
    expect(h).not.toContain("ROUTE");
  });
  it("shows the error", () => expect(html({ error: "Choose the machine." })).toContain("Choose the machine."));
});
