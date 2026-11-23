---
id: 0229
title: Shortfall actions at the top
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SfTop.tsx
 - src/components/work/StageTop.tsx
 - src/components/work/ShortfallList.tsx
tests:
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

Your action
Optional note (Optional)

Complete · send to Transfer
⚠ Report shortfall

 shortfall mebhi uper hi ayen button , niche wala to khatam kr dia na mene

## Response snapshot

- The shortfall panel's "Your action" box (SfActionBox) was removed. New SfTop sits next to the panel title, like the order's StageTop.
- One click (no note): "✈ Send to Transfer" (and the next stages), "File fixed · send to Incharge", "✓ Approve · send to Printing".
- A small pop-up:
  - → Assign: designer list and optional note
  - ↩ Back to Designer: optional note
  - Cancel shortfall: reason required
- "⚠ Shortfall" opens the right side panel (SidePanel, now shared from StageTop) with the shortfall-on-shortfall form.

## Outcome

- ✅ Impact: orders and shortfalls handle their moves the same way.
- 🧪 Tests: typecheck and lint clean.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; e2e shortfall specs need updating.
- 🧠 Reflection: the "Complete ·" prefix is dropped here too, for consistency.
