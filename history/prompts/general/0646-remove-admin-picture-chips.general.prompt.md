---
id: 0646
title: Remove admin picture chips
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "pictures", "admin", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
 - src/lib/domain/nav.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
 - PROGRESS.md
 - history/prompts/general/0646-remove-admin-picture-chips.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
 - eslint src/components/work/Shipments.tsx (pass)
---

## Prompt

remove chips on admin tb

## Response snapshot

Removed the To photograph / Saved pictures chips from Admin's Production → Shipment Pictures. All shipments now show in one list: the ones without pictures first (oldest first), then the pictured ones (last saved first). Opening a row still gives the camera form (no pictures) or the shipment with Edit pictures (has pictures). Updated the comments and PROGRESS.md. Offered a "Pictures" status column.

## Outcome

- ✅ Impact: no chips on Admin's tab
- 🧪 Tests: tsc, eslint
- 📁 Files: listed above
- 🔁 Next prompts: maybe a Pictures column; deploy; commit
- 🧠 Reflection: without chips, the list gives no sign of which rows have pictures

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
