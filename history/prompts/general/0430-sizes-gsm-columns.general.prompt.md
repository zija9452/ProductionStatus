---
id: 0430
title: Sizes & GSM list columns
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing", "paper", "admin", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/AdminList.tsx
 - src/components/admin/ProductionAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Order    Name    List    GSM    Status
1    60X200    Size · SEEING    30 GSM, 40 GSM, 50 GSM    Active cols name thk rkho ui pr , order ki jga s.no , phr brand name seeing choose kia ya amir , then paper size us ka , then un k gsm

## Response snapshot

AdminList's `columns` may now be a function of the chosen filter chip. Printing's "Sizes & GSM" chip shows S.No, Paper brand, Paper size, GSM, Status; the other chips keep Order, Name, List, Status.

## Outcome

- ✅ Impact: clear columns for paper sizes
- 🧪 Tests: tsc + eslint clean
- 📁 Files: AdminList.tsx, ProductionAdmin.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: S.No counts the shown rows (like Employees)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
