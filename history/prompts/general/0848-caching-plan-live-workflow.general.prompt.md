---
id: 0848
title: Caching plan for live workflow app
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["caching","performance","architecture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/layout.tsx (inspected)
 - src/app/(staff)/app/[[...page]]/page.tsx (inspected)
 - src/components/ui/NotificationBell.tsx (inspected)
 - src/lib/admin/queries.ts (inspected)
 - src/lib/requests/page-counts.ts (inspected)
 - src/lib/realtime/signal.ts (inspected)
 - .specify/memory/constitution.md (inspected)
tests:
 - none
---

## Prompt

but caching kese kr skte hen , ye to minute monite pr req chage ho kr kahi or jati hen , hm saved krwa skty hen kia cache kr k ?? kia ye thk rhe ga ?? complete code explore kro , k is ka purpose kia he kese work krti he , then mjhe btao k caching kese ho skti he , mjhe 10/10 krna he , all best practices k sath .

## Response snapshot

Explained app flow (Server Actions -> refresh(), Firestore signal -> router.refresh, 60s bell fallback, sidebar counts per nav item in layout). Advised: never cache live workflow data (requests, stages, counts) across users; cache in layers: (1) React cache() per-request dedupe of getUser/requireStaff/getActiveRole; (2) "use cache" + cacheTag for slow-changing master lists (catalog, fabrics, machines, employees, print options, paper, couriers, departments) invalidated with updateTag in Admin actions; (3) live data stays dynamic, sped up with indexes and fewer count queries; (4) keep no-store on private files, never CDN-cache per-user HTML. Offered to implement as a spec.

## Outcome

- ✅ Impact: caching plan given, no code changed
- 🧪 Tests: none
- 📁 Files: none modified
- 🔁 Next prompts: approve plan -> /sp.specify caching feature
- 🧠 Reflection: the real win is master-data caching + dedupe, not caching live data

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): wrap getUser in React cache()
