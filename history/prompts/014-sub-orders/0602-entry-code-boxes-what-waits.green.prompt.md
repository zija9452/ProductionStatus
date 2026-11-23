---
id: 0602
title: Entry code boxes, What waits UI
stage: green
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "shortfall", "codes", "ui"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/confirmations.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/app/(staff)/app/confirmation-actions.ts
 - src/components/work/ConfirmationTop.tsx
 - src/components/work/ShortfallForm.tsx
tests:
 - typecheck; lint; vitest 641/641; SQL check of max+1 on sample codes
---

## Prompt

what waits se uper ek input me jo order select ki woaye , then ek shortfall/confirmation ki order id aye , ye server pr change ho jaye mtlb agy ka nmb ajaye agr already exist ho to wo id , confirmation me what waits ki ui thk kro' thora space do padding do font acha kro

hn

c number nhi bne ga , lekin wo confirmatioon ki list me to jaye ga hi na?? ya nhi ? sirf ib me rhe ga ??

## Response snapshot

- nextEntryCode: one past the highest -S/-C number, taken after the order row is locked. Used by reportShortfall and raiseConfirmation, and as the form preview.
- Read-only Order and New confirmation/shortfall boxes. The toast shows the saved code.
- What waits: two roomy choices, bigger font, the chosen one tinted.
- A Whole order confirmation has no C number but is still on the Confirmations list (by the order code).

## Outcome

- ✅ Impact: clear codes; no duplicate numbers
- 🧪 Tests: typecheck, lint, unit, SQL sample
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check, commit
- 🧠 Reflection: none
