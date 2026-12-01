---
id: 1172
title: FedEx next steps for admin
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "explainer", "admin-handoff"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1172-fedex-next-steps-for-admin.general.prompt.md
tests:
 - none
---

## Prompt

yr lekin ye shipping account q ? or jo already acc he wo use nhi hoga ? me abhi admin me thi , or wo puch rhe hen agy ka process , me kia btaiun ?

## Response snapshot

Explained that "shipping account" is just FedEx's name for any FedEx account number; every API project must be linked to one. The sandbox one (740980114) is a fake test account. For go-live the company's existing FedEx account is used, not a new one. Gave a step list for the admin: log in to developer.fedex.com with the company FedEx login, create a project, pick only the free "Basic Integrated Visibility" (Track) API, link the existing account number, get production API Key + Secret, and share key/secret/account number privately (not in chat groups). Stressed: free, read-only tracking, no shipments or charges, keys can be deleted any time. Included a short message the user can tell the admin.

## Outcome

- ✅ Impact: User can explain the go-live process to the company admin.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: receive production keys; build tracking with sandbox keys first
- 🧠 Reflection: Exact portal button names may differ slightly; told user to share screen with admin if stuck.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
