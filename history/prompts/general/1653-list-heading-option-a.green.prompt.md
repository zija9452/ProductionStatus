---
id: 1653
title: List heading option A
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["portal","mobile","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
 - src/components/requests/RequestTable.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/lib/requests/queries.ts
tests:
 - none
---

## Prompt

A

## Response snapshot

Option A: phone top bar shows only the company logo and name (page name line removed). Phones get a small heading above the cards with the count: "Order status · n", "Mockup requests · n", "Order requests · n", "Sample requests · n"; while searching "Results · n". Count = cards on screen when all are loaded (a sample's design + order are one card), else the server's order count. Tablets/computers keep the page name in the top bar.

Follow-up (owner: "2 keh kr ek q show krwai"): server orderTotal summed mockup + order types, so a sample (design + order parts) counted twice; now one count(distinct coalesce(group_code, code)) across types (src/lib/requests/queries.ts).

## Outcome

- Impact: clean top bar; list name and count where the cards are
- Tests: tsc PASS, eslint PASS, unit PASS
- Files: AppShell.tsx, RequestTable.tsx, page.tsx
- Next prompts: browser check; deploy
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
