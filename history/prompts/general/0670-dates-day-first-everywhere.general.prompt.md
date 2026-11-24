---
id: 0670
title: Dates day first everywhere
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["dates", "reports", "notifications", "format"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/shipment-excel.ts (usDate → reportDate, DD/MM/YYYY)
 - src/lib/reports/pending-excel.ts (uses reportDate)
 - src/components/ui/NotificationBell.tsx (en-GB instead of browser locale)
 - tests/unit/shipment-report-files.test.ts
tests:
 - vitest 676 passed; tsc, eslint pass; pending report cells checked against the DB
---

## Prompt

date me pehle date then month ayen , hr ja ,

## Response snapshot

Checked every date format in the app. The app screens already put the day first (en-GB, "24 Nov 2026"). The ones that didn't: both reports (Shipment and Pending, PDF and Excel) used MM/DD/YYYY, and the notification bell used the browser's locale. The reports now show DD/MM/YYYY (24/11/2026), including the "Generated" line. The function was renamed usDate → reportDate. The notification bell is now fixed to en-GB ("24 Nov").

## Outcome

- ✅ Impact: dates are day first everywhere
- 🧪 Tests: 676 pass
- 📁 Files: listed above
- 🔁 Next prompts: font weight choice; band totals; deploy
- 🧠 Reflection: sed ate the regex backslashes, so I fixed it with Edit

## Evaluation notes (flywheel)

- Failure modes observed: sed removed the "\d" escapes
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
