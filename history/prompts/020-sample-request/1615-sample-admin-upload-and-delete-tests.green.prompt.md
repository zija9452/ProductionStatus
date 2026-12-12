---
id: 1615
title: Sample Admin upload and delete test samples
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","files","data"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/SampleDecision.tsx
tests:
 - none
---

## Prompt

use k ilawa agr admin alg se koi pic dena chahe to ?

(mid-turn)
SR-00002
Mockup
DBFGBFGBFGB G NFGN db fbSample    Testing-Live-App    
Admin
(2)
Sample approved    Basketball    Jersey, Shorts    Basketball V-Neck Neck, Basketball Shorts (2-Pocket) Pocket with Zip    –    –    –    –    –    12 Dec, 2:48 PM
SR-00001

 ye dono sample delete kr do

## Response snapshot

Each article card in the Approve pop-up has an Upload tile (progress, Retry, remove) next to the customer's ticked pictures; new action sampleUpload puts files in the sample's folder while it waits for the decision; approveSample saves them as the article's pictures (key checked against the sample's folder). Deleted test samples SR-00001 and SR-00002 (checked: no order parts or shortfalls; articles, files, history, chats went with them). The SR counter continues at SR-00003.

## Outcome

- Impact: Admin can add own pictures; test samples removed
- Tests: tsc PASS, eslint PASS, unit run
- Files: see list
- Next prompts: Make sample order
- Reflection: uploaded files stay in storage after delete (same as other deletes)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
