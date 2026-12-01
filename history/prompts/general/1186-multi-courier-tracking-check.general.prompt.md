---
id: 1186
title: Multi courier tracking check
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "couriers", "fedex"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1186-multi-courier-tracking-check.general.prompt.md
tests:
 - DB query: courier table (UPS, Fedex, DHL, Skynet, DHL Linker, all active)
 - .env.local names: no FEDEX_* keys yet
---

## Prompt

ok, ab mjhe tracking rkhni he , mtlb customer ko to nhi pta hoga na k kon si service use ki , us ko bs tracking status dekhne se mtlb hoga m to multi racking bnani he , dekho mere acc me kitne tracking services hen , or fedex ka test kleys bhi he

## Response snapshot

5 couriers in app: UPS, Fedex, DHL, Skynet, DHL Linker. FedEx/UPS/DHL have official APIs; Skynet likely none; DHL Linker unclear. FEDEX_* keys not in .env.local yet (user to add, not in chat). Two options: direct per-carrier APIs (free, more work) or an aggregator (17TRACK/Ship24/AfterShip, paid, one integration). Suggested a layered design: customer sees one unified status, start with FedEx, add UPS/DHL later. Asked: direct vs paid aggregator; hide courier name from customer or not.

## Outcome

- ✅ Impact: inventory + options given
- 🧪 Tests: DB + env names checked
- 📁 Files: PHR only
- 🔁 Next prompts: choice + keys added → build FedEx client
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
