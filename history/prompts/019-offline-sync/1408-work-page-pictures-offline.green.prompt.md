---
id: 1408
title: Work page pictures offline
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "pictures", "service-worker", "cloudinary"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/picture-urls.ts
 - src/lib/offline/pictures.ts
 - src/lib/offline/warm-lists.ts
 - src/lib/offline/owner.ts
 - src/sw/sw.ts
 - tests/unit/picture-urls.test.ts
 - specs/019-offline-sync/research.md
 - specs/019-offline-sync/tasks.md
tests:
 - tests/unit (63 files, 832 passed); tsc clean; npm run build (sw.js built)
---

## Prompt

ok , abhi images nhi ho rhi he sync me , to images jo k sb k inbox me he ya my tasks me , wo sb load hon , jese admin k inbox me , or designer or incharge k inbox or my tasks me , or pd k bhi my task me , ta k ib ka kam chlta rhe na
(mid-turn) is this best practice?
(mid-turn) or how will do that? also correct my grammar side by side
(mid-turn) check google app sheet kis trha krti he ? or best practice kia he ise krne ki ?

## Response snapshot

After a full background save, keepPictures reads the saved copies of the work page's orders (inbox/tasks/queue/to-check) plus open shortfalls/confirmations, extracts Cloudinary picture links (pictureUrls, max 400) and posts them to the service worker. The SW `savePictures` replaces the `pictures` cache with that set (CORS fetch, 200 only, ≤15 MB, drops moved-on pictures); a CacheFirst route (ignoreVary, no auto-caching) serves kept pictures, offline and online. Account switch wipes the cache. Compared with AppSheet "Store content for offline use" and web.dev/Workbox guidance (CORS not opaque, bounded separate cache, cache-first for immutable URLs). Decision recorded as R11b, task T073.

## Outcome

- ✅ Impact: work-page pictures available offline after a sync
- 🧪 Tests: unit 832 passed, typecheck clean, build OK; device test pending
- 📁 Files: listed above
- 🔁 Next prompts: test on 3100 / SM-T510 (Wi-Fi off, open Inbox/My tasks)
- 🧠 Reflection: reverses R11a for work pages; ADR candidate

## Evaluation notes (flywheel)

- Failure modes observed: none yet
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, build PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): device test
