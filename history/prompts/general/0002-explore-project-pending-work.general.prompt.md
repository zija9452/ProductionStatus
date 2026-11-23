---
id: 0002
title: Explore project pending work
stage: general
date: 2026-10-24
surface: agent
model: claude-opus-5-5
feature: none
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["status", "resume"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0002-explore-project-pending-work.general.prompt.md
tests:
 - none
---

## Prompt

explore this project and is me kahn se pending reh gya tha ??

## Response snapshot

Features 001–007 done; 008 shortfalls in progress on branch 008-shortfalls with T001–T004 done (rules, tables,
server, report form). Pending: T005 shortfall lists/panel/actions + admin bars, T006 order detail shortfalls
table + orders list column, T007 e2e, T008 checks + commit. After 008: 009 notifications, 010 offline/PWA + PIN.
Also pending: `\\srv-1` office-folder test and full Playwright suite run.

## Outcome

- ✅ Impact: resume point identified (008 T005)
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: start T005
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
