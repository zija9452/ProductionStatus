---
id: 1175
title: Admin FedEx account not listed
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "debug", "production-keys"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1175-admin-fedex-account-not-listed.general.prompt.md
tests:
 - none
---

## Prompt

Raasta 1 (behtar): ye step admin khud company ke FedEx login se karein. Wahan company ka account list mein khud nazar aa jaye ga, bas usay select karna hoga. , admin se hi a rhi hun , un k pas bhi nhi a rha he na , or jb k shipping ki hen unhone

## Response snapshot

Corrected the earlier assumption: the account list only shows accounts already linked to that fedex.com login, so it can be empty even for a company that ships. Three likely causes: (1) the company has a FedEx account but it was never added to this online login (shipping done at the counter/agent); (2) a different login is used for shipping; (3) the company ships through an agent/forwarder using the agent's account, so it has no own FedEx account. Next step: find the account number on an old FedEx invoice or airway bill (Account No. / Bill Sender), then ADD SHIPPING ACCOUNT with exact billing details; if verification fails, call FedEx Pakistan customer service to link it. If no own account exists, report back; development continues on sandbox meanwhile.

## Outcome

- ✅ Impact: User has a concrete checklist for the admin to find and link the account.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: share account-finding result or next FedEx screen
- 🧠 Reflection: Earlier answer over-promised that the account would appear automatically; corrected openly.

## Evaluation notes (flywheel)

- Failure modes observed: earlier over-confident claim that the account would be listed
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): state conditions ("if linked to this login") when describing portal behavior
