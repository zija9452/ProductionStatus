---
id: 1049
title: Why Order / Shortfall header
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["explainer", "overview-page", "fabric-use", "shortfalls"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

Order / Shortfall ye dono likhe hue q aye hen , short me ?

## Response snapshot

Answered in short Roman Urdu: the Estimate tab's first column holds two kinds of rows, so the header names both. Order rows = orders not through Transfer yet (code like OR-1691-1). Shortfall rows = pieces to be made again; they need new fabric even when their order's fabric is already used, so each gets its own row with its own code (like OR-1-1-S1). On the Consumed tab the header is just "Order": each row is an order and its redone shortfalls are counted inside it. Code: src/components/work/FabricUse.tsx:208 (header switch and cell `sf?.code ?? o.code`); rules in src/lib/domain/fabric-use.ts:10 and :156. Gave the English version of the question.

## Outcome

- ✅ Impact: user knows why the column says "Order / Shortfall". No code changed.
- 🧪 Tests: none (question only)
- 📁 Files: none changed
- 🔁 Next prompts: rename the header or style shortfall rows differently if the user wants
- 🧠 Reflection: replied in the user's language (Roman Urdu), as PROGRESS.md notes are also written in it.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
