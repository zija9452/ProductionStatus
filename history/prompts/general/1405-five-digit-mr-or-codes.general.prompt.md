---
id: 1405
title: Five digit MR and OR codes
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["numbering", "mockups", "orders", "production-db"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/request.ts
 - src/lib/domain/fabric-use.ts
 - tests/unit/request.test.ts
 - tests/unit/fabric-use.test.ts
tests:
 - tests/unit (62 files, 828 passed); tsc --noEmit clean
---

## Prompt

00001  phr +1 hota rhe , aese 00002 , 00003..... 00010 , ...... , 00100,.... 01000 , .... 10000
(answers) Orders too: "Haan, OR bhi (Recommended)"; MR-1: "Show as MR-00001 (Recommended)"
(mid-turn) ye 5 nmb bhi complete ho jayen to is k bd 6th mmb add kr dena tb
(mid-turn) 99999 +1= 100000

## Response snapshot

formatCode now pads the number to at least 5 digits (padCodeNumber): MR-00001 … MR-99999, then MR-100000; orders the same (OR-00001, sub-order OR-00001-1). Consumed search pads a typed number ("5" → OR-00005). Production DB: request MR-1 renamed to MR-00001 (it was the only row and only column holding that code; it had no files). Sequences unchanged: next mockup MR-00002, next order OR-00001.

## Outcome

- ✅ Impact: 5-digit MR/OR codes growing to 6 after 99999
- 🧪 Tests: unit 828 passed, typecheck clean
- 📁 Files: request.ts, fabric-use.ts, two unit tests
- 🔁 Next prompts: deploy so the live app makes the new codes
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
