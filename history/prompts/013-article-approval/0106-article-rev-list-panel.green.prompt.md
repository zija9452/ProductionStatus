---
id: "0106"
title: "Article versions in list and panel"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["mockup", "list", "rev", "versions"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/requests/queries.ts
  - src/components/work/WorkList.tsx
tests:
  - npm test (271 passed), tsc, eslint
---

## Prompt

rev and backs me hyphen a rha he , or mockup me shortfall nhi hoti he , rev or back ka kia kren , qk ek mockup me kayi articles hon hr ek ka alg rev hota he , to kese show krwaen sode bar me or idhr ?
(then) chor do , inbox sahi he , bs rev ka thk kr do

## Response snapshot

Backs "–" is right (0; the one send-back was passing on customer changes). Rev for article-wise mockups: the list
shows each article's version ("2.2 · 1.1 · 1", first three then "+N", all on hover); the panel has a "Rev" line
"Article 1 · 2.2, Article 2 · 1.1, …". Shortfalls column left as it is (owner).

## Outcome

- Impact: staff see each article's version at a glance.
- Tests: unit 271 pass; not tried in the browser by the agent.
