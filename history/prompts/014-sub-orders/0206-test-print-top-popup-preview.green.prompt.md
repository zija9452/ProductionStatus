---
id: 0206
title: Test print pop-up and preview
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","ui","order-card"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/domain/channels.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/QuickForward.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/OrderDetails.tsx
tests:
 - npx vitest run (309 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

send test print to printing ye bhi uper hi tab  button ho , or back ka option nhi he is me ?? k hifza se sahi krwana hua to >?transfer ka button de , by default printing , or niche back to designer (name) , or preview ki is me ui thk kro , bht conjusted ho rhi he na , q?

(mid-turn) C:\Users\Administrator\Pictures\Capture.PNG
(mid-turn) share ka icon ho na sath us k

## Response snapshot

- A new "Send test print" button with a share icon sits at the top, next to the panel title, for the Filing Incharge.
- The pop-up offers "Send to": Printing (default) or Transfer, plus a note.
- Below it is "↩ Back to designer · <name>", which requires a note.
- The test print's Send and Back were removed from the chat and the action box.
- The order card's sheet preview now opens full width under the card ("▸ Preview" / "▾ Hide preview") instead of being squeezed into the narrow right column.

## Outcome

- ✅ Impact: the test print review is one pop-up at the top; the preview is readable.
- 🧪 Tests: 309 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: owner checks in the browser.
- 🧠 Reflection: the preview was cramped because it sat in the right column of a 220px + 1fr grid.
