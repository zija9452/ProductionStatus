---
id: 1619
title: Sample approve design with sizes fabric
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","order","production"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/SampleDecision.tsx
 - src/components/work/RevisionReview.tsx
 - src/components/requests/ArticleDecide.tsx
 - src/components/work/QuickForward.tsx
 - src/lib/requests/workflow.ts
tests:
 - none
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG  is me dekhna k q nhi a rha he approve button ?

(mid-turn) approve design pr wo size le , or fabric , qk ab ye flow blkl order ki trhachle ga ,

## Response snapshot

The screenshot showed the button in its own grey box above the row; moved "✓ Approve design" into the same row as ↩ Changes / Send to customer. It now opens "Approve design": Fabric (all active fabrics) and pieces per size (all active sizes). approveSampleDesign checks fabric and sizes first, approves the article (approveNow), then makes order part SR-n-k at Admin (sample, groupCode SR-n, parentCodes [SR-n], item from the sample article with fabric/sizes, a sheet with one row per piece, history "Submitted · Sample order …", estimate from the price list for billing). Sample orders never get a test print (Forward does not ask; workflow sets none).

## Outcome

- Impact: sample design approval starts its order
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: browser check on SR-00003; invoice/discount, reports
- Reflection: approve and order are two writes; inputs checked first so a bad input moves nothing

## Evaluation notes (flywheel)

- Failure modes observed: button looked separate in its own box
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
