---
id: 0697
title: Terms global vs customer
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["terms", "customer"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (explained src/lib/admin/queries.ts latestTerms)
tests:
 - none
---

## Prompt

terms and conditions bhi global and customer ki alg alg hon gi ?

## Response snapshot

They are already separate. Administration → Terms holds the company's (global) terms, and a customer's Terms tab holds that customer's own. A customer sees and accepts their own newest version. Only if they have none do they see the company's newest. Each request records which version was accepted. Nothing overwrites anything, because both are append-only versions. Asked whether to keep the fallback to the company terms, or drop it so a customer with no terms of their own cannot send a request.

## Outcome

- ✅ Impact: behaviour explained
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: keep or drop the terms fallback
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
