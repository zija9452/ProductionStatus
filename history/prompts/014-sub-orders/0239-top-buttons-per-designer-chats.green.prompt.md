---
id: 0239
title: Top buttons and per-designer chats
stage: green
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["action-box","top-buttons","chats","designer"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/work/ProduceTop.tsx (new)
  - src/components/work/WorkList.tsx
  - src/components/work/ActionBox.tsx
  - src/components/work/StageTop.tsx
  - src/lib/domain/channels.ts
  - src/lib/requests/workflow.ts
  - src/app/(staff)/app/work-actions.ts
  - tests/unit/channels.test.ts
tests:
  - npx vitest run (321 pass), tsc, eslint clean
---

## Prompt

sb me uper kro , kl hifza designer ne files sent ki thi incharge k pas top pr hi button ayatha

(mid-turn) or hifza ki chats alg rhe , or hira k sath alg incharge ki ,

## Response snapshot

Removed the "Your action" box from the panel. Top buttons: Filing Incharge "Send to production" / Admin "Release to production" / add-on "Reuse files" open a pop-up (routes per article, note, ↩ Back); designer "⬆ Upload & submit" opens the side panel (kept mounted). Incharge ↔ designer chats split per designer on orders/older mockups once a request had more than one designer; moves and messages now saved with peer_id; one-off backfill set peer_id on 9 OR-1001-1 history rows (Hifza / Hira).

## Outcome

- Impact: owner browser check pending.
- Next prompts: owner check; e2e update.
