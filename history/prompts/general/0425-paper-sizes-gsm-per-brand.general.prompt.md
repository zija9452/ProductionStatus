---
id: 0425
title: Paper sizes and GSM per brand
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing", "paper", "schema", "admin", "migration"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0077_paper_sizes_gsm.sql
 - src/lib/domain/printing.ts
 - src/lib/admin/queries.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/components/admin/PaperAdmin.tsx
 - src/components/work/PrintRunForm.tsx
 - tests/unit/printing.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (458 passed, 1 new)
---

## Prompt

hn just choose nhi , add kren wo is trha jo existing he wo isse replace ho jaye ga flow , . again plan btao

hn bna do , bnao ge kis trha k ui easy rhe ?

## Response snapshot

New tables paper_size (brand_id → print_option cascade, name, sort_order, unique per brand) and paper_gsm (size_id → paper_size cascade, name, unique per size). Migration 0077 also deletes the old paper_size / paper_gsm print_option rows (15, owner said yes). PRINT_KINDS now ink + paper_brand. Admin → Printing: below the lists, "Paper · sizes and GSM by brand": per brand its sizes, each with GSM chips; type + Enter to add a size or GSM, ✕ (asks first) to remove; a size with no GSM is flagged. Printing form: brand → its sizes → that size's GSM (a new brand/size clears what follows); only active brands with sizes that have GSM show; message when none. Server validation checks size ∈ brand and GSM ∈ size. Old print_run text values unchanged.

## Outcome

- ✅ Impact: paper chosen only as Admin defines per brand
- 🧪 Tests: tsc, eslint, vitest pass; browser check pending
- 📁 Files: listed above
- 🔁 Next prompts: Admin adds SEEING / AMIR sizes and GSM
- 🧠 Reflection: 📋 data-model decision (paper hierarchy) — could be an ADR

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
