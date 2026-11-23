import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CheckButtons } from "@/components/work/CheckStep";

// The Checker's step (owner 2026-11-21: one component for an order and an entry) keeps the order's two buttons.
describe("CheckButtons", () => {
  it("shows Send to Incharge (primary) then ↩ Back to Designer, and no pop-up until pressed", () => {
    const h = renderToStaticMarkup(createElement(CheckButtons, { code: "OR-1-1", onDone: () => undefined, onSend: async () => ({ ok: true as const }) }));
    const buttons = [...h.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
    expect(buttons).toEqual(["Send to Incharge", "↩ Back to Designer"]);
    expect(h).not.toContain("What should the designer fix?");
  });
});
