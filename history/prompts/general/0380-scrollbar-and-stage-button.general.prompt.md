---
id: 0380
title: Scrollbar jump and stage button
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","table","buttons"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
 - src/components/work/StageTop.tsx
tests:
 - eslint + tsc clean
---

## Prompt

loading me ye neeche ki scroll bar uper  anjati he , jb load ho jata he to thk ho jati he . ye conflict hr page pr he , thk kr do

(mid-turn) send to transfer button ki height incrase kro thori sii

## Response snapshot

DataTable box: before the script measures it (server HTML / loading) it already has about the screen's height, so the
side scroll bar does not sit high and jump down. Stage top buttons (Send to Transfer etc. and ⚠ Shortfall): padding
5px → 8px.

## Outcome

- ✅ Impact: steadier list layout; taller stage buttons
- 🧪 Tests: lint clean
- 📁 Files: listed above
- 🔁 Next prompts: browser check
- 🧠 Reflection: cause inferred (box height set only after hydration), not seen in a browser

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
