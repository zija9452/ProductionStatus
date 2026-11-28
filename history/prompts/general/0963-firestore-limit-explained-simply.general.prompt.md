---
id: 0963
title: Firestore limit explained simply
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["firestore", "realtime", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

 Agar kabhi had paar ho bhi jaye, to Spark plan par koi bill nahi aata. Bas live signal agli raat 12 baje (Pacific time) tak ruk jate hain. App chalti rehti hai, sirf screen apne aap refresh nahi hogi, aur bell har 5 minute mein update hoti rahegi. ye nhi samjh aya he , mtlb?

## Response snapshot

Explained with an everyday analogy (daily mobile package) and a timeline: Firestore only carries the "something changed" ping; data lives in Neon. On the free plan no card is attached, so Google cannot bill; over the daily quota the pings stop, so screens don't refresh by themselves, but saving, opening pages, F5 and the 5-minute bell reload all work. Quota resets at midnight US Pacific = 1:00 PM Pakistan time (in winter; 12:00 PM in US summer time). Reiterated usage is ~10× under the limit.

## Outcome

- ✅ Impact: Clarified; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: give local time, not Pacific, to this user

## Evaluation notes (flywheel)

- Failure modes observed: earlier answer too technical
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
