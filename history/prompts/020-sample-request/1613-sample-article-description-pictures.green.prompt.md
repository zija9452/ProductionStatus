---
id: 1613
title: Sample article description and pictures
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","approval","files"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/SampleDecision.tsx
 - src/components/work/WorkList.tsx
tests:
 - none
---

## Prompt

1
Jersey · Basketball V-Neck Neck
Basketball V-Neck Neck
Admin review
Goes to the Mockup Incharge, or straight to a designer
Assign To...
No description or files for this article.
Size chart · Jersey · Basketball V-Neck Neck · size spec · 6e622cab

▶
2
Shorts · Basketball Shorts (2-Pocket) Pocket with Zip
Basketball Shorts (2-Pocket) Pocket with Zip
Admin review
Goes to the Mockup Incharge, or straight to a designer
Assign To...
No description or files for this article.
Size chart · Shorts · Basketball Shorts (2-Pocket) Pocket with Zip · size spec · dcdfd79c
Customer files · 3

 ye is trha a rha he customer ka ia gya note hr mockup le le , ya hm approve krte wakt ref pic or details bhi dalen kia ?? dalna chahiye he hmy separate

## Response snapshot

Each article card in the Approve pop-up now has "Mockup description" (filled with the customer's text, Admin edits it per article) and the customer's reference pictures with a "Use" tick each (all ticked at first). Saved as the article's notes and its own item pictures (same stored files), so the designer sees them on the article instead of "No description or files". SR-00001's two articles were approved before this and stay without them.

## Outcome

- Impact: articles carry their own description and pictures
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: SR-00001 fill-in if owner wants; Make sample order
- Reflection: one shared note/picture set split per article at approval

## Evaluation notes (flywheel)

- Failure modes observed: articles made from a sample had nothing to design from
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
