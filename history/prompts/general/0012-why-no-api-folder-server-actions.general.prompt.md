---
id: 0012
title: Why no API folder server actions
stage: explainer
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["nextjs","server-actions","offline","indexeddb"]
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

mtlb jb mene code base dekha he to mjhe q ye next.js 16+ nhi lga he ?? aesa hoty hen kia kam ? api k folder me to api honi chahiye hen na sb ki , ye kese kam kr rha he ? or local indexed db hoga offline k liye , or sync k liye

## Response snapshot

Explained: it is Next.js 16 App Router; data writes use Server Actions ("use server" files: work-actions.ts, shortfall-actions.ts, administration/actions.ts, portal actions.ts, etc.) called directly from client components, reads happen in server components via src/lib/requests/queries. src/app/api has only 4 routes that truly need HTTP (Better Auth handler, Excel download, dev upload/files). Route groups (auth)/(portal)/(staff) and catch-all [[...page]] explained. Offline: not built yet (010); idb-keyval currently only stores the office folder handle; 010 plan = IndexedDB outbox queue + service worker, auto sync on reconnect, likely needing an API route for sync.

## Outcome

- Impact: informational only
- Tests: none
- Files: none
- Next prompts: run mockup-workflow e2e, or spec 010 offline design
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
