---
id: 0578
title: Order confirmation plan
stage: plan
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: /sp.plan
labels: ["order-confirmation", "plan"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/016-order-confirmation/plan.md
 - specs/016-order-confirmation/research.md
 - specs/016-order-confirmation/data-model.md
 - specs/016-order-confirmation/contracts/server-actions.md
 - specs/016-order-confirmation/quickstart.md
tests:
 - none
---

## Prompt

ok ok

## Response snapshot

Planned from reading the real code: shortfalls.ts (report, move, mergeArrivals), shipments ready count, channels, notifications by to_label, and the history kinds.

Key decisions:
- A pieces confirmation also makes a shortfall row with kind='confirmation' (code -C<n>), so ready count, preview marks, fix → approve → stages and merge are reused.
- A new `confirmation` table holds the step-by-step chain (holder, dir, status, answer).
- Whole scope = an open whole row blocks submit (no request column).
- Chat cards = `request_message.confirmation_id`.
- New history kinds drive the bells.
- 4 phases, each checked before the next.
- The agent context script was skipped: no new tech.

## Outcome

- ✅ Impact: plan ready for /sp.tasks
- 🧪 Tests: none yet (domain tests first in phase 1)
- 📁 Files: listed above
- 🔁 Next prompts: owner yes → /sp.tasks → phase 1
- 🧠 Reflection: none
