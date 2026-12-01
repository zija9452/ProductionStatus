---
id: 1180
title: FedEx via agent no own account
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "options", "production-keys"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1180-fedex-via-agent-no-own-account.general.prompt.md
tests:
 - none
---

## Prompt

or agr un ka acc na ho to mtlb k agent se connectd hen wo direct website se nhi ?'

## Response snapshot

Explained the key point: FedEx Track API tracks any FedEx tracking number, regardless of whose account shipped it; an account is only needed to get production keys. Options if the company ships via an agent: (1) ask the agent whether a FedEx account exists in the company's name and get its number; (2) company opens its own FedEx account only to get keys (admin's decision; FedEx Pakistan may ask documents/credit terms); (3) no-API fallback: a "Track on FedEx" button that opens the FedEx tracking page with the number — no keys, no account, can be built now. First check: is the number on the receipt a real FedEx tracking number or the agent's own number; if the agent's own, FedEx API cannot track it. Recommended starting with option 3 while the account question is settled, then upgrading to API later.

## Outcome

- ✅ Impact: User has clear options to take back to the admin.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: admin's choice; possibly build Track-on-FedEx link
- 🧠 Reflection: Did not start code; decision belongs to user/admin.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
