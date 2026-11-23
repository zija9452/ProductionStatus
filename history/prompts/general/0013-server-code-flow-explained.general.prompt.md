---
id: 0013
title: Server code flow explained
stage: explainer
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["nextjs","server-actions","server-components","explainer"]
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

mjhe ye server ka short me btao , kes ehota he , code flow kia he ? qk ye mjhe nhi ata he

## Response snapshot

Explained the two server paths simply: (1) reading = Server Component page runs on server, queries Neon via Drizzle, sends ready HTML; (2) writing = button in a "use client" component calls a "use server" function (Next.js turns it into a hidden POST), which checks login (requireStaff), validates (zod), checks permission, writes via src/lib/requests/workflow.ts in a transaction, then refresh() re-renders the page. Walked the real example: StaffConversation.tsx:65 -> work-actions.ts sendCustomerMessage -> workflow.ts adminReply -> refresh. Layer map: components -> app/*actions.ts -> lib/requests -> lib/db -> Neon.

## Outcome

- Impact: informational only
- Tests: none
- Files: none
- Next prompts: run mockup-workflow e2e
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
