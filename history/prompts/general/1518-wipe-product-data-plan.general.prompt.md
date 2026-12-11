---
id: 1518
title: Wipe product data plan
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["data-cleanup","catalog","planning"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

ok , delete all product tab data , catloag size specs , all , these all are dummy data , and ow i want to add real data ?

## Response snapshot

Counted Product data (2 categories Baseball/Basketball, 4 articles, 4 styles, 4 sizes, 7 fabrics, 12 files: 4 size specs, 4 mockups, 4 photos; 4 customer styles, 7 customer fabrics). Found 10 price list rows that point at the styles/articles (must go too) and 92 requests / 94 order items / 45 estimates / 3 invoices that link to the catalog (links would become empty, size spec files would 404). Asked for confirmation and whether orders are also dummy before deleting anything; gave the order to enter real data.

## Outcome

- ✅ Impact: Nothing deleted yet; waiting for confirmation.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: run the wipe after the user answers.
- 🧠 Reflection: Checked dependents before a destructive delete.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
