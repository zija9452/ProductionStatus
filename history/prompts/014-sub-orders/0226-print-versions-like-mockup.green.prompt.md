---
id: 0226
title: Print versions like mockup
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","revisions","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/components/work/ActionBox.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/QuickForward.tsx
 - src/components/requests/chat.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (316 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

or rev 1 he customer k pas , hmare pas 3 show ho rha he q ??? ye to 2.1 hua na ab , qk ek br ncharge ne krwayo thi change s

## Response snapshot

- Cause: staff saw the raw upload count (r.rev + 1 = 3).
- New `printVersion` / `nextPrintVersion` use the mockup's `articleVersions` rule:
  - the Incharge's send-back adds a point (1 → 1.1)
  - the customer's change request bumps the whole number, and the point carries on as on mockups (1.1 → 2.1)
- The customer keeps seeing whole numbers (Rev 1, Rev 2).
- Applied to:
  - the designer's upload tile, note and "Submit TP Rev 2.1 to Incharge"
  - the panel Revision line and "Print file Rev …" heading
  - the Test prints "file Rev"
  - the Send test print pop-up title
  - the chat captions "Submitted Rev 1.1"

## Outcome

- ✅ Impact: staff and customer numbering match the mockup rules (staff 2.1 = customer Rev 2).
- 🧪 Tests: 316 pass (new numbering test).
- 📁 Files: listed above.
- 🔁 Next prompts: the list reason still shows the whole TP Rev; browser check.
- 🧠 Reflection: OR-1001-1's next file is 2.1, as the owner said.
