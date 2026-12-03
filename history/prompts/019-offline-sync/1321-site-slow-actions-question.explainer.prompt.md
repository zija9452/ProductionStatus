---
id: 1321
title: Site slow actions question
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "performance", "server-actions"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

slow q hogyi he site itni ?? hr action itna slow work krrha he , ya mjhe lg rha he

## Response snapshot

It is real, not imagined. The background offline save (warmAllLists / warmDetails) calls Server Actions such as offlineListPage, staffRequestDetail and moreShortfalls. Next.js runs Server Actions one at a time per page, and router navigations and refreshes share that queue (already measured in research R8a). So every click, Complete or menu change waits behind the background call in flight; the screenshot showed some taking 1.7–3.4 s.

It is worse right now because:
1. T070 added the design pages and the ".d" version, so every designer-page detail downloads once more.
2. The first full save of an account takes about 4–5 minutes.
3. The local 3100 server talks to Neon over the internet.

Recommended fix: move background saving off Server Actions to GET route handlers (plain fetch, outside the router queue), combined with T067 (50 details per request) and T066 ("changed since?"). Asked the user to approve.

## Outcome

- ✅ Impact: Cause explained; no code change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: implement route-handler warm + T066/T067
- 🧠 Reflection: background work must not use the Server Action queue.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): GET /api/sync/details?codes=
