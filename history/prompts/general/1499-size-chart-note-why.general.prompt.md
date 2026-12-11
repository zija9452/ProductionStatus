---
id: 1499
title: Size chart note why
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","size-charts","question"]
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

ize charts for our articles and styles. Open one to see its measurements.

Jersey · Round Neck
Jersey · Round Neck
Shorts · Without Pocket Shorts
Shorts · Without Pocket Shorts
Your size isn't listed? Write it in the overall notes of your request and our admin will contact you.

 size specs ehn show ho rhen then last line q a rhi he ?

## Response snapshot

Explained the last line is a fixed help note (Callout) in src/app/(portal)/portal/[tab]/page.tsx:92, added on purpose in commit 904de24 (2026-11-23), shown on the size charts page whether or not charts exist. Asked whether to remove it, keep it, or show it only inside an opened chart.

## Outcome

- ✅ Impact: Explained; no code change yet.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: remove/move the note per user choice.
- 🧠 Reflection: Question, not a change request; ask before editing.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
