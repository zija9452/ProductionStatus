---
id: 0977
title: Fabric delete button
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "admin", "delete"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/administration/actions.ts
 - src/components/admin/FabricsAdmin.tsx
tests:
 - tests/unit (726 passed), tsc, eslint
---

## Prompt

ok'

## Response snapshot

Added deleteFabric (admin): refuses when an order line (request_item.fabric), an order job sheet (order_artwork.fabric) or a price list (price_row.fabric_name) has the fabric's label or name (case-insensitive) — "used on orders… Hide it instead" / "in a price list. Remove it there first, or hide it."; otherwise deletes it (its Ready Garment Weights cascade), logs "Deleted", clears the master cache. Fabrics panel (Administration and customer Fabrics tab) gets the standard Delete button with the SweetAlert confirm.

## Outcome

- ✅ Impact: Unused fabrics can be deleted from the app
- 🧪 Tests: 726 passed, tsc clean, eslint (pre-existing warning only)
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: not browser-verified

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
