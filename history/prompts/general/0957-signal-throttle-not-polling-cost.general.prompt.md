---
id: 0957
title: Signal throttle not polling cost
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["realtime", "cost", "vercel", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (src/components/ui/NotificationBell.tsx:90-97 cited)
tests:
 - none
---

## Prompt

5. mtlb ye pollng hui na , hr 2 sec me hr page dubara load hota he to ye to bht billing ayi gi vercel pr , qk aese 15 roles hen , or customer 10+ hon ge na

## Response snapshot

Clarified it is not polling: the 2 s is a throttle (at most one refresh per 2 s), not an interval. With no change, no signal, no request. A refresh happens only when a signal for that screen's own id arrives (admin, i_mockup, i_filing, checker, camera, each customer's and designer's private id), so a change for one customer refreshes only that customer's open screens. Cost per real change ≈ one server render per open screen of that audience plus one Firestore read per listener; idle screens cost nothing on Vercel. The only timer is the 60 s bell-list load (one small action call per open screen per minute).

## Outcome

- ✅ Impact: Cost concern addressed; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: optionally reduce/raise the 60 s bell fallback
- 🧠 Reflection: wording "every 2 s" in the earlier reply was ambiguous

## Evaluation notes (flywheel)

- Failure modes observed: earlier phrasing implied periodic refresh
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
