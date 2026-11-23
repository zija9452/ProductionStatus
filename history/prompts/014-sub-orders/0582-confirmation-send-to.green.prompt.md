---
id: 0582
title: Confirmation send to choice
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "send-to", "ui"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/confirmation.ts
 - drizzle/0095_confirmation_direct.sql
 - src/lib/domain/confirmation.ts
 - tests/unit/confirmation.test.ts
 - src/lib/requests/confirmations.ts
 - src/app/(staff)/app/confirmation-actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ConfirmationTop.tsx
 - specs/016-order-confirmation/spec.md
tests:
 - unit 635 pass; live dev-DB 10/10 (incl. send to Admin); typecheck; lint
---

## Prompt

send toincharge likha ho , jb designer whole order confirmation k liye de , or send to me admin and incharge dono hon , by default incharge ho , jese code me kayi jga he dekh kr krna consistency maintain rkhna

ful width do send to k box ko or neeche se wo note likha remove kr do , the inchage wala

send to text or box ek h line me hon

## Response snapshot

Added a "Send to" dropdown like the designer's Submit: "<name> · Incharge" (default) or Admin; an Incharge who designs gets Admin only. The button reads "Send to Incharge" / "Send to Admin". Sent to Admin:
- stored as `direct` (migration 0095);
- the card goes in the Admin ↔ designer chat, which already exists in the app;
- Admin's answer comes straight back, confirmed.
UI: "Send to" and its box on one line, the box filling the rest; the explanation note under it removed. Spec FR-005a added.

## Outcome

- ✅ Impact: designer chooses Incharge or Admin
- 🧪 Tests: unit, live DB, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner check → phase 3 (pieces)
- 🧠 Reflection: none
