---
id: 1607
title: Sample forward without products fix
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","bug","workflow"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/workflow.ts
 - src/lib/domain/request.ts
 - src/components/requests/SampleForm.tsx
tests:
 - none
---

## Prompt

Order #    Type    Order name    Customer    In    Status    Categories    Products    Style    Designer    Rev    Backs    Shortfalls    Confirmations    Last update
SR-00001
Mockup
Make this kind of sample also shortSample    Testing-Live-App    
Approved by customer
Forwarded    –        –    –    –    –    –    –    12 Dec, 1:20 PM

 in ? customer ne to di hi nhi he ye req , admin se bnai he mene

(mid-turn) Pictures of what you want, a garment you like, logos… as many as you need. , remove  as many as you need.

## Response snapshot

Cause: Admin's Forward was offered on a sample with no articles; with zero articles the stage sync counted "all approved" and set at = done ("Approved by customer"). Fix: no actions offered on a sample without products (work-actions actionsFor) and applyMockupAction refuses any move on it ("Approve the sample with its products first."). Repaired SR-00001: back with Admin, not started, wrong Forwarded history row removed. Removed "as many as you need." from the form hint.

## Outcome

- Impact: bug fixed; SR-00001 repaired
- Tests: tsc PASS, eslint run
- Files: see list
- Next prompts: part 2 Approve / Ask / Decline
- Reflection: empty article lists make "every article approved" true; guard samples until they have products

## Evaluation notes (flywheel)

- Failure modes observed: vacuous "all approved" on zero articles
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
