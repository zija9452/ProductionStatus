---
id: 0227
title: Incharge rejects printed sample
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","revisions","flow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/TestPrintPhotos.tsx
 - src/components/work/ActionBox.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (316 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

ok , ab second time rev chl rhi he is ki or piece ready ho kr incharge k pas agya lekin us ne reject kr dia k or bright chhaiye he color to ab ?? wo designer ko bheje ga k or bright kro , ye 2.2 ho jaye ga , aesa hi he ??

## Response snapshot

- Yes. The gap: once the sample was back (testPrint "ready"), the Incharge could only send photos to Admin.
- The Incharge now has `back` as well:
  - It goes to the designer (not Admin), sets testPrint back to "needed", with a note required.
  - In the "📷 Send photos to Admin" pop-up there is a link "↩ Back to designer · <name>" with a "What should change?" box.
  - Back and photos were removed from the chat and the box.
- The next file is 2.2 for staff; the round stays TP Rev 2 for the customer.
- The designer's red line shows the latest changes asked: "↩ Incharge asked for changes on TP Rev 2: …" or the customer's.

## Outcome

- ✅ Impact: a rejected sample loops back to the designer the same way as a mockup's internal changes.
- 🧪 Tests: 316 pass (send-back from ready added).
- 📁 Files: listed above.
- 🔁 Next prompts: browser check of round 2; commit.
- 🧠 Reflection: the same-round logic in testPrintRounds keeps the customer's TP Rev unchanged.
