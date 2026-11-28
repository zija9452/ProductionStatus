---
id: 0960
title: Overview tile counts live
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["realtime", "overview", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (inspected src/lib/requests/page-counts.ts overviewTiles)
tests:
 - none
---

## Prompt

or overview pae pr , jo cards hen un ki counting bhi update ho jati he ??

## Response snapshot

Overview cards (overviewTiles) are not cached; they are counted on the server on every page render, so any refresh (signal, navigation, F5) updates them along with the sidebar counts. But live updates only happen on the "admin" signal, which is sent only when something reaches Admin; moves inside the Mockup/Filing teams and Production stages change cards (With Mockup team, With Filing team, Production, Dispatched) without telling Admin's screen. Recommended sending the admin signal on every order/mockup/shortfall move (Admin oversees all; only Admin's 1–2 open screens refresh, at most once per 2 s). Asked for approval.

## Outcome

- ✅ Impact: Clarified; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user approves admin signal on all moves
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
