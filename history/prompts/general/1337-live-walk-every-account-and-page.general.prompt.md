---
id: 1337
title: Live walk every account and page
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["live-test", "performance", "security", "timezone", "reports"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/components/work/WorkList.tsx
  - src/components/work/ConfirmationList.tsx
  - src/components/work/ShortfallList.tsx
  - src/components/work/AfterApprovalChanges.tsx
  - src/components/requests/chat.tsx
  - src/components/requests/ArticleRevisions.tsx
  - src/components/requests/TestPrintCard.tsx
  - src/components/admin/AdminList.tsx
  - src/components/admin/CustomersAdmin.tsx
  - src/components/admin/SettingsAdmin.tsx
  - src/components/admin/TermsAdmin.tsx
  - src/components/admin/UsersAdmin.tsx
  - src/app/(staff)/app/artwork-actions.ts
  - PROGRESS.md
tests:
  - live read-only walk of all 20 staff accounts (temporary Playwright script, deleted)
  - live Admin click timings; live report routes as Admin
  - public bundle secret scan (65 files) and security headers
  - live Admin pages and sync data scanned for password fields
  - dev hydration check with a UTC browser on all 20 Admin pages (0 errors after fix)
  - tsc, eslint, vitest 820/820
---

## Prompt

dekho users me jao login kro each and every page or sb btao

(mid-turn) dekho each button , each and every page, each api , k kahi kch slow to nhi , or hr jga best practice he ? kah ko credentials expose to nhi ho he hen ? logging me ya kahi or ?

## Response snapshot

The walk was read-only: no button that changes data was pressed on live, and no request detail was opened (opening one marks notifications read).

Walk results:
- Logged into all 20 active staff accounts on the live site (passwords decrypted with the same key Admin's "view password" uses; never printed).
- Every menu page was opened by click and by full load: all 200, no error screens.
- Clicks: 0.23–0.9 s. Full loads: 0.24–0.7 s. Login: 0.6–2.2 s.
- Background save on the first login: 0.5–15 s and 0–1.4 MB (Admin is the biggest).

Found and fixed: React hydration error #418 on Admin inbox and the production pages.
- Cause: the server is in UTC and the browser in Pakistan, so times showed 5 h off and then the page was rebuilt.
- Fix: pinned timeZone "Asia/Karachi" in 14 formatters, the project's existing convention.
- Verified on dev with a UTC browser: 0 errors on all 20 Admin pages.

Found, not fixed: all three PDF report routes return an empty 500 on Vercel, even for Admin.
- They work on a local production build.
- Only routes importing pdfmake fail.
- The Vercel log line is needed (no Vercel CLI access here).

Security checks:
- no secret in 65 public JS files;
- the auth secret, the database password and the private keys are not in public JS;
- staff password data is not in Admin pages or sync data;
- cookies are HttpOnly, Secure and SameSite;
- security headers are present;
- dev routes are closed in production.

Logging:
- errors log a Ref plus the full error (may include query values, never passwords);
- email links are logged only in dev outbox mode.

## Outcome

- ✅ Impact: Live verified across all accounts; time zone hydration bug fixed; reports outage found.
- 🧪 Tests: see list; vitest 820/820
- 📁 Files: 13 source, 1 doc
- 🔁 Next prompts: Vercel log for /api/reports 500; deploy the time zone fix
- 🧠 Reflection: first click timing counted prefetches; re-measured with navigation requests only.

## Evaluation notes (flywheel)

- Failure modes observed: initial click metric inflated by prefetch requests (fixed in re-measure)
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, vitest PASS, hydration check PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): log the import error inside the report route
