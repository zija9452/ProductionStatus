---
id: 0407
title: Artwork parts table and cloud cleanup
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "schema", "migration", "data-fix", "cloud-cleanup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/request.ts
 - drizzle/0074_artwork_parts.sql
 - drizzle/0075_artwork_drop_data.sql
 - src/app/(staff)/app/artwork-actions.ts
 - src/app/(staff)/app/work-actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (pass)
 - migration applied; data checked after
---

## Prompt

cloud wali delete lr do , or best practice pr kro db schema bhi

(answers) Haan, delete karo · Parts ki alag table (Recommended)

(mid-turn) or ye order id ko wapis test k wakt designer k pas kro

## Response snapshot

Deleted the 7 cloud artwork_part pictures (Cloudinary destroy "ok" each) and their request_file rows. Moved OR-1003-2 back to the designer (Hifza) at test print: at=designer, test_print=needed, pending_rev null, checker null, history "Sent back · Back to test print (for testing)". Schema: order_artwork now has header columns (date, customer, fabric, order_no, order_name, style, machine), instructions jsonb, notes_layout jsonb; new order_artwork_part (request_id FK cascade, position unique per artwork, name, file_id FK → request_file ON DELETE SET NULL, scale real with check 0.2–1, x, y). Migration 0074 creates and backfills from the old JSON; 0075 drops `data`. Code (load/save artwork, Finishing check) moved to the new columns/table.

## Outcome

- ✅ Impact: no cloud artwork pictures; normalized artwork schema with FKs
- 🧪 Tests: tsc, eslint, vitest pass; migration verified on dev DB
- 📁 Files: schema, 2 migrations, artwork-actions, work-actions
- 🔁 Next prompts: owner browser test on OR-1003-2 (test print → parts from the office folder)
- 🧠 Reflection: Twill tape has no picture now (it was only in the cloud)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
