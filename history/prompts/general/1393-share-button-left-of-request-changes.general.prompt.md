---
id: 1393
title: Share button left of Request changes
stage: general
date: 2026-12-07
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["customer-portal","share","mockup","test-print","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/ShareButton.tsx
 - src/components/ui/Gallery.tsx
 - src/components/requests/ArticleDecide.tsx
 - src/components/requests/ArticleRevisions.tsx
 - src/components/requests/TestPrintCard.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/ui src/components/requests (pass)
---

## Prompt

request changes k left side do , Share icon and share text bs ,

## Response snapshot

Added a SharePhotos context in ShareButton.tsx. The customer's mockup (current + each earlier revision) and the test print being decided put their pictures in it; ArticleAnswer and ChangeRequestBox show the Share button first in their row, so it sits left of Request changes / Changes on Rev N / Request a change. The button now looks like the other small buttons, with only the share icon and "Share" (no count). Pictures with no answer row (old test print revisions, "Your mockup is ready / approved" panels) keep the Share button under the pictures. Staff pages unchanged (no context there).

## Outcome

- ✅ Impact: Share sits in the answer row, left of Request changes, with icon + "Share" only.
- 🧪 Tests: tsc + eslint pass; not yet checked on a phone.
- 📁 Files: 5 changed / 1 new (from earlier).
- 🔁 Next prompts: check on phone width that the row wraps well.
- 🧠 Reflection: A context keeps the change small; the answer buttons are built in CustomerActions, away from the pictures.
