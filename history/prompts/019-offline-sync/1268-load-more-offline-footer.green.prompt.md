---
id: 1268
title: Load more offline footer
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "lists", "bugfix"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
 - src/components/work/WorkList.tsx
tests:
 - temp Playwright on 3100: All Orders offline footer text, no spinner (passed)
---

## Prompt

loading 50-172 , offline me load hue ja rha he , direct q nhi ata k no internet connection

## Response snapshot

The shared DataTable footer showed "Loading more · 50 of 172" with a spinner whenever more rows existed, even offline. Now when offline it does not ask for more and says "No internet connection · 50 of 172 shown. The rest loads when the internet is back." (all paged lists at once). Removed the duplicate WorkList note. Verified on 3100.

## Outcome

- ✅ Impact: No endless loading offline on any paged list.
- 🧪 Tests: temp e2e passed
- 📁 Files: see list
- 🔁 Next prompts: Owner retests.
- 🧠 Reflection: Fix shared components, not each list.

## Evaluation notes (flywheel)
