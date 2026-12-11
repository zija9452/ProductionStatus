---
id: 1522
title: Cleanup scope confirmed
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: free text
labels: ["cleanup","audit","sessions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1522-cleanup-scope-confirmed.general.prompt.md
tests:
 - none
---

## Prompt

to me history delete nhi rkne ko kaha he , audit prev session hon ge na delte to bs , baki sb ok he

## Response snapshot

Confirmed the 15-day cleanup already matches: only the audit log (admin_log) and old sessions are deleted; order history (request_history), messages, invoices and payments are never touched; an invoice's own history lines in the audit log are kept. No code change.

## Outcome

- ✅ Impact: user's intent confirmed, nothing changed
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: none
- 🧠 Reflection: "history" = order history, which the cleanup never touches

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
