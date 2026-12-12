---
id: 1588
title: Email logo load speed
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["email","logo","performance","cache"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - public/email-logo.png (new, 88x88, 3.4 KB)
 - next.config.ts
 - src/lib/email/layout.ts
 - src/lib/env.ts
 - .env.example
 - tests/unit/email-layout.test.ts
tests:
 - npx tsc --noEmit
 - npx vitest run tests/unit/email-layout.test.ts (4 passed)
---

## Prompt

why logo takes too much time for loading and showing?

## Response snapshot

Measured live logo: 20 KB, 0.2–0.9 s, Cache-Control max-age=0. Delay mostly Gmail's image proxy fetching it, plus a big file and no caching. Made public/email-logo.png (88x88, 3.4 KB), served with Cache-Control public, max-age=1 year, immutable; template default now uses /email-logo.png. .env.local still points to jns_logo.png until the new file is deployed; then switch EMAIL_LOGO_URL to email-logo.png.

## Outcome

- ✅ Impact: ~6x smaller logo, cacheable by Gmail.
- 🧪 Tests: tsc ok, 4 unit tests pass
- 📁 Files: listed above
- 🔁 Next prompts: deploy; switch EMAIL_LOGO_URL
- 🧠 Reflection: first view through Gmail proxy is always a bit slower.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
