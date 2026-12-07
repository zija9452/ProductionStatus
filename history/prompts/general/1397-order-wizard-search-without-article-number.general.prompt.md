---
id: 1397
title: Order wizard search without article number
stage: general
date: 2026-12-07
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["order-wizard","search","customer-portal"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/requests/OrderWizard.tsx (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG is me seqrch me article no se search remove kr do , qk ek mockup k same article nmb bht saray hoty hen na ,?? kia ye article wise search rkhna thk he ?

## Response snapshot

The "Choose mockups" search matched MR no., team/mockup name and c.label (itemTitle, e.g. "Jersey · Round Neck Jersey #1"), so "#1"-style numbers matched many mockups. Agreed: the article number is not useful (every mockup has Article 1); the product name is (e.g. find hoodies of a team). Removed c.label from the searched text (keeps MR no., title, product, style) and changed the placeholder to "Search by team, mockup no. or product…".

## Outcome

- ✅ Impact: Search no longer matches article numbers; product search kept.
- 🧪 Tests: tsc + eslint pass.
- 📁 Files: 1 changed.
- 🔁 Next prompts: none.
- 🧠 Reflection: Recommended keeping product search instead of dropping all article fields.
