---
id: 1510
title: Super Admin and Admin roles
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: npm run db:migrate
labels: ["roles","access","admin","database"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/auth.ts
 - drizzle/0132_super_admin.sql
 - scripts/seed-admin.ts
 - src/lib/domain/admin-rules.ts
 - src/lib/domain/access.ts
 - src/lib/domain/nav.ts
 - src/lib/auth/guards.ts
 - src/lib/admin/queries.ts
 - src/app/(staff)/app/layout.tsx
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/page.tsx
 - src/app/(staff)/app/administration/instruction-actions.ts
 - src/app/(staff)/app/administration/shortfall-reason-actions.ts
 - src/app/(staff)/app/folder-actions.ts
 - src/components/admin/UsersAdmin.tsx
 - tests/unit/admin-rules.test.ts
 - tests/unit/access.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass, 1 old warning)
 - npx vitest run (71 files, 871 tests pass)
---

## Prompt

ok , mjhe ab ye role he admin ka , is role ko kr do SUper Admin . Or admin Role me administration k ilawa sb ho aese hi , or us me product tab bhi ho ye wali .

(Mid-turn follow-up) I'll keep a single "admin" role with a Super Admin flag rather than a new role, since the order workflow checks "admin" in about 315 places and only Administration needs to read the flag. what does it mean ?? or kese work flow hoga is ka ?

## Response snapshot

Added user.super_admin (migration 0132; existing admins set true; seeded main admin true). Role picker: "Super Admin" and "Admin" (both store role "admin"). Super Admin: everything as before. Admin: every Admin page except Administration; Product ▾ (Catalog, Sizes, Customer Size Specs, Fabrics, Panel Width & Height, Ready Garment Weight) shown as a top-level menu item; product actions use productAdmin(), all other Administration actions/pages requireSuperAdmin. Last-admin and main-admin guards now protect Super Admin. Explained the flag in plain words with an analogy.

## Outcome

- ✅ Impact: Two admin levels; order workflow unchanged for both.
- 🧪 Tests: tsc, eslint, 871 unit tests pass; not browser-tested.
- 📁 Files: see list.
- 🔁 Next prompts: create an Admin user and try it.
- 🧠 Reflection: A flag avoided touching ~315 workflow checks.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS, migrate PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
