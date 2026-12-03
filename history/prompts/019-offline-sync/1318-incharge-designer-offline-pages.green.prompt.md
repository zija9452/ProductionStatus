---
id: 1318
title: Incharge designer offline pages
stage: green
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "incharge-designer", "roles"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/nav.ts
  - src/lib/offline/warm-lists.ts
  - src/app/(staff)/app/work-actions.ts
  - src/app/(staff)/app/shortfall-actions.ts
  - src/sw/sw.ts
  - src/proxy.ts
  - tests/unit/nav.test.ts
  - specs/019-offline-sync/tasks.md
  - PROGRESS.md
tests:
  - tests/unit/nav.test.ts (roleOnPage, 2 new)
  - full unit suite 816/816
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , ye incharge k acc me my design work me To check , My tasks complete load hon , or submitted by me 50

## Response snapshot

Found the bug: background offline saving used the role of the page currently open. For an Incharge + Designer working from the Inbox (incharge), offlineListPage, moreShortfalls and shortfallDetail returned null for tasks, to-check, submitted and shortfall-fixes, and the SW page copies rendered with the wrong role.

Fix:
- Added roleOnPage in nav.ts.
- Server actions now read each page in that page's role. staffRequestDetail takes a page parameter.
- The SW sends x-offline-save, and the proxy renders the page in its own role without changing the cookie.
- "to-check" was added to WORK_PAGES (kept whole, up to 400). "Submitted by me" stays at the first 50.
- Design pages are read first, and ".d" is added to their version so old incharge copies are saved again.

Checks: tsc and eslint clean, 816 unit tests pass. Not tested live on 3100 (the server was down).

## Outcome

- ✅ Impact: Incharge + Designer design pages now saved offline.
- 🧪 Tests: 816/816 unit pass; live 3100 test pending
- 📁 Files: 6 source + 1 test + 2 docs
- 🔁 Next prompts: build + start 3100, test with Hunain account offline
- 🧠 Reflection: background jobs must not assume the open page's role.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): e2e for dual-role offline save
