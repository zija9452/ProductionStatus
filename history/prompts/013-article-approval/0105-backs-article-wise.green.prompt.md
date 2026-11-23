---
id: "0105"
title: "Backs count on article-wise mockups"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["mockup", "list", "backs"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/requests/workflow.ts
tests:
  - npm test (271 passed), tsc
---

## Prompt

rev , or ye back kia he, rev to samjh a gya he
(then) 1.

## Response snapshot

Backs = times the work was sent back inside the team (not customer changes). Article-wise ↩ did not count it; now
each article the Incharge or Admin sends back for their own changes adds 1. Passing on the customer's changes does not
count. MR-1105's one send-back was a pass-on, so it stays 0.

## Outcome

- Impact: the Backs column works for article-wise mockups.
- Tests: unit 271 pass; not tried in the browser by the agent.
