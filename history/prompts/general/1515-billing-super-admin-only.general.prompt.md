---
id: 1515
title: Billing super admin only
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["roles","billing","access"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/access.ts
 - src/app/(staff)/app/layout.tsx
 - src/app/(staff)/app/billing/actions.ts
 - src/app/(staff)/app/billing/page.tsx
 - src/app/api/invoice/route.ts
 - src/app/api/payment-proof/route.ts
 - tests/unit/access.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (871 pass)
---

## Prompt

billing bhi na dikhe admin ko , wo sirf super admin k liye he

## Response snapshot

Billing is now Super Admin only: hidden from a plain Admin's sidebar, page blocked in canAccess, all billing actions use requireSuperAdmin, and the staff side of /api/invoice and /api/payment-proof needs superAdmin (customers still see their own). No notifications link to Billing; Overview shows no billing figures.

## Outcome

- ✅ Impact: Admin no longer sees or reaches Billing.
- 🧪 Tests: tsc, eslint, 871 unit tests pass (access test updated); not browser-tested.
- 📁 Files: see list.
- 🔁 Next prompts: none
- 🧠 Reflection: Locked page, actions and file links, not just the menu.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
