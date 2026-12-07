---
id: 1391
title: Customer share button on mockup and test print
stage: general
date: 2026-12-07
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["customer-portal","share","mockup","test-print","whatsapp"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/ShareButton.tsx
 - src/components/ui/Gallery.tsx
 - src/components/requests/ArticleRevisions.tsx
 - src/components/requests/TestPrintCard.tsx
 - src/components/requests/CustomerActions.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

explore whole project , and is me customer k section me jb admin test print ya pics share krta he mockup ki to share ka button de do , jese europeanshports me he payment proof me share ka button .

## Response snapshot

Found the EuropeanSports payment-proof Share (cash-deposits page: navigator.share with a pre-made File, flushSync before share, "tap Share again" on NotAllowedError). Added src/components/ui/ShareButton.tsx with the same flow (photo fetched once the button is on screen, cached by URL). Gallery got an opt-in `share` prop that puts a Share button under each picture. Turned on only in the customer's views: Your mockup + earlier revisions (ArticleRevisions with customer), Your test print + its revisions (TestPrintCard), Your mockup is ready / approved (CustomerActions). Staff pages unchanged. Typecheck and lint pass; not yet tried on a phone.

## Outcome

- ✅ Impact: Customers can send mockup / test print photos to WhatsApp from the portal.
- 🧪 Tests: tsc + eslint pass; no unit tests cover Gallery.
- 📁 Files: 1 new, 4 changed.
- 🔁 Next prompts: try on a phone; maybe add Share in chat pictures and the full-screen viewer.
- 🧠 Reflection: Share needs HTTPS and a browser with file sharing (Android Chrome, iPhone Safari, Windows Edge/Chrome).
