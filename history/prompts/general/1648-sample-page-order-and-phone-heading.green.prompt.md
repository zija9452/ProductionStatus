---
id: 1648
title: Sample page order and phone heading
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["portal","samples","mobile","ui"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderGroup.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/app/(portal)/portal/[tab]/[code]/page.tsx
 - src/components/ui/AppShell.tsx
tests:
 - none
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , C:\Users\Administrator\Pictures\Capture2.PNG , start page pr half status , and open krne pr pura , mtlb start ka page order ka status dikha rha e , or andar mockup ka ,
(mid-turn) ye mbl pr page heading remove kr dain to ui better lge hi ?

## Response snapshot

The list card took a sample's status from its order parts, but the sample page showed only the design. The sample page now shows "Your sample order" first (overall status pill + each part SR-n-k with picture, article, pieces, dispatches/tracking, its status, Open →, via new shared OrderParts from OrderGroup), then "Design". Sample parts open under /portal/sample/ and link back to the sample. Phones: company logo and name stay in the dark top bar with the page name small under them (owner: "top bar has our company logo and name"); the white heading row is hidden on phones (AppShell, all topBar pages incl. staff). Not checked in a browser.

## Outcome

- Impact: list and sample page agree; more room on phones
- Tests: tsc PASS, eslint PASS, unit PASS
- Files: 4
- Next prompts: browser check; deploy
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
