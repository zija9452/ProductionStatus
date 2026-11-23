---
id: "0111"
title: "Order wizard article search"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order", "wizard", "search"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/components/requests/OrderWizard.tsx
tests:
  - npm test (272 passed), tsc, eslint
---

## Prompt

wakt k sath to mockup 1000+ ho jayen ge to is me koi search ka option nhi he ?? k nam se jo alg alg article k nam liye gye the or order is se , or ek complete team nam se search krwa sken ??
(then) ok

## Response snapshot

Order wizard "Choose" step: search box over the article tiles (team / mockup name, MR number, article name,
product; every word must match), "✓ Select all of MR-… · <team>" for the mockups found (up to 6), "N selected",
newest 30 tiles first with "Show more" when not searching; "+ Old design" stays first. Picks stay while searching.

## Outcome

- Impact: customers with many mockups find and order a whole team quickly.
- Tests: unit 272 pass; not tried in the browser by the agent.
