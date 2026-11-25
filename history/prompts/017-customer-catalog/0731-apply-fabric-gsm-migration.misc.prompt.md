---
id: 0731
title: Apply fabric GSM migration
stage: misc
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "gsm", "migration", "debug"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (database only: migration 0106 applied)
tests:
 - read-only query: fabric unique constraints = fabric_owner_name_gsm_unique only
---

## Prompt

Failed query: insert into "fabric" ("id", "name", "active", "sort_order", "gsm", "customer_id", "created_at", "updated_at") values (default, $1, $2, $3, $4, $5, default, default) returning "id" params: Polyzone,true,2,130,7eb1b7e4-5ec3-4bb9-af74-91addc6783a7

agai check kro

## Response snapshot

The insert failed because migration 0106 was not applied, so the old name-only unique constraint still blocked Polyzone 130. Ran `npm run db:migrate`; verified the fabric table now has only `fabric_owner_name_gsm_unique`. Existing rows: global Polyzone (no GSM) and the customer's Polyzone 160, so 130/200 now save. Suggested setting the global Polyzone's GSM.

## Outcome

- ✅ Impact: same fabric name with a different GSM now saves.
- 🧪 Tests: constraint verified by a read-only query.
- 📁 Files: none.
- 🔁 Next prompts: user retries saving Polyzone 130.
- 🧠 Reflection: apply migrations right after generating them, so the change works without a second step.

## Evaluation notes (flywheel)

- Failure modes observed: migration generated but not applied
- Graders run and results (PASS/FAIL): constraint check PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
