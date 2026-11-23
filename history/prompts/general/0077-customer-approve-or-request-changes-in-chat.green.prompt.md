---
id: 0077
title: Customer approve or request changes in chat
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["workflow","customer","chat","approval"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/mockup-flow.ts
 - tests/unit/mockup-flow.test.ts
 - src/lib/domain/channels.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ChatMoves.tsx
 - src/components/work/StaffConversation.tsx
 - src/components/requests/chat.tsx
 - src/components/requests/Conversation.tsx
 - src/components/requests/CustomerActions.tsx
 - tests/e2e/mockup-workflow.spec.ts
tests:
 - vitest 237 passed; tsc, eslint clean; e2e updated not run
---

## Prompt

mtlb jb customer pas jata he , tb bhi double double options hen na , ab wo msg me ok bol de , or approved mockup pr click na kre to ??
ok ye kro
(mid-turn) jb hm pictures forward kren , to do options hon na … ye hm admin pr chor den , k customer ok ya satifying answer de de to admin approved kr de??
(interrupt) jhe ye flow bhi samjh nhia  rha he , kch or flow nhi rkh skty kia hm ?? qk agr customer ne usi wakt order dena hua to wo admin k apprived krne ka wait kre ga kia ?
ok , elkien flow mjhe abbji bhi smajh nhi aya he
(mid-turn) pehle flow bta do
(interrupt) jb customer k pas pictures jayen to sird do button do , chat me bhi k approved or request changes , agr approved kr de koi note nhi dena he , to approved ho ajye , lekin agr request changes krni hen to chatbox ki chats wese hi continue ho jaye

## Response snapshot

Final owner rule built: while the mockup waits for the customer, their chat shows only two buttons: ✓ Approve mockup (no note, done at once, order possible) and Request changes (no note; request returns to Admin and the normal chat box comes back for details). The approval panel shows pictures only. Admin keeps "✓ Customer approved" for approvals given by phone/WhatsApp (clears the open message). Intermediate admin_changes idea removed. Tests updated.

## Outcome

- Impact: one clear place to decide; no lost "ok"; customers can order immediately
- Tests: unit pass; e2e updated not run
- Files: listed above
- Next prompts: explain flow simply; browser check
- Reflection: several direction changes in one turn; kept code consistent and tested after each

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
