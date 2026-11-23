---
id: 0306
title: Sticky wizard bar no jump
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-wizard","ui","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit; eslint (owner browser check pending)
---

## Prompt

ye scroll pr uoer niche q ho rhi he thori ? mtlb height kam zyada ho rhi he

## Response snapshot

Cause: the sticky bar sat inside main's 22px padding (phone 8px), so at the page end it rose by that padding, and its bg-bg differed from the portal's bg-surface. Fix: bar spans the padding (-mx/-mb 22px, max-sm 2) with matching px, bg-surface.

## Outcome

- ✅ Impact: bar stays still at the page end, same colour as the page
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: same bar in the mockup wizard
- 🧠 Reflection: sticky inside a padded parent shifts by that padding at the end
