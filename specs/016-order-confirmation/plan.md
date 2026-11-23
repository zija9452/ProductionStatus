# Implementation Plan: Order confirmation

**Branch**: `014-sub-orders` (spec `016-order-confirmation`) | **Date**: 2026-11-19 | **Spec**: [spec.md](./spec.md)

## Summary

A Filing Designer raises a confirmation on an order part, either the whole part or picked sheet rows. The question goes up one step at a time (Designer → Filing Incharge → Admin), and the answer comes back the same way. It becomes Confirmed when it reaches the designer.

- **Whole**: blocks the part's submit.
- **Pieces**: also makes a `-C<n>` shortfall-kind entry, so the existing piece mechanics apply: not ready to ship, marked in the preview, the fix → approve → stages path, and merge. See [research.md](./research.md).

## Technical Context

- **Language**: TypeScript 5 strict, Node 24
- **Stack**: Next.js 16 (App Router, Server Actions), React 19, Tailwind v4, Drizzle 0.45, zod 4 (no new packages)
- **Storage**: Neon Postgres (1 additive migration); pictures in Cloudinary with the pending tag
- **Testing**: Vitest for `lib/domain/confirmation.ts` (written first); a Playwright flow later (e2e is parked, see memory)
- **Scale**: a few open confirmations per day; list counts by indexed `exists`

## Constitution Check

| Principle | Status |
|---|---|
| I Prototype fidelity | ⚠ The prototype has no confirmation. Owner-approved design (2026-11-19 chat), drawn in the same patterns: side bar like Create shortfall, chips like Shortfall. |
| III Isolation | ✅ Filing-only roles plus Admin, checked on the server. Customer channels are untouched. |
| IV Workflow integrity | ✅ Pure `lib/domain/confirmation.ts`. History in the same transaction. |
| V Send-back rule | ✅ No backward move (pass_down carries an answer, not a send-back). Admin cancel needs a note. |
| VII Test-first | ✅ Domain tests first. |
| IX Simplicity | ✅ Reuses shortfall pieces instead of a second piece engine. One new table. |
| X Customer notifications | ⚠ No customer-facing status change. Internal only, by owner decision (see Complexity Tracking). |

## Project Structure (files touched)

```
src/lib/db/schema/confirmation.ts            NEW  table + enums
src/lib/db/schema/{shortfall,request,index}.ts    shortfall.kind, request_message.confirmation_id
drizzle/0094_order_confirmation.sql          NEW
src/lib/domain/confirmation.ts               NEW  canRaise, confirmationActions, nextStep, validatePieces, codes
src/lib/domain/{history-kind,shortfall}.ts        new kinds; SfState.waiting; cfCodeFor
tests/unit/confirmation.test.ts              NEW
src/lib/requests/confirmations.ts            NEW  raise / move (withTx), open-of-part, counts
src/lib/requests/{shortfalls,queries,lists,shipments}.ts   kind filters, conf chip filter/counts
src/app/(staff)/app/confirmation-actions.ts  NEW  server actions (contracts/server-actions.md)
src/app/(staff)/app/work-actions.ts               submit guard; detail carries open confirmations
src/components/work/ConfirmationForm.tsx     NEW  side bar (reuses ShortfallForm's row picker)
src/components/work/ConfirmationCard.tsx     NEW  yellow/green card + holder buttons
src/components/requests/chat.tsx                  render a message with confirmation_id as the card
src/components/work/{WorkList,ProduceTop,ShortfallList,FaultBars}.tsx  chip, tag, button, kind filter
```

## Phases (each one checked before the next: typecheck, unit tests, owner look)

1. **Domain and DB**: migration, schema, `lib/domain/confirmation.ts` with tests.
2. **Whole scope end to end**: raise, chain, cards, submit lock, bells, chip/tag.
3. **Pieces scope**: -C entry, held rows in the preview, `waiting` gate, fix/approve/merge, partial dispatch check.
4. **Lists polish**: Orders excludes whole-held parts, shortfall lists and FaultBars filter by kind, All counts.

## Risks

- **Shortfall queries that forget the kind filter**, so a confirmation shows as a mistake. Guard: one helper `isShortfallKind`, used in every list and count. Grep for `from(shortfall)` in review.
- **Two people at once**: every move is a conditional update on (status, holder, dir), returning "has moved".
- **A sizes-only sheet**: pieces by size and plain qty. Reuse the shortfall's plain-piece path and test it in Phase 3.

## Complexity Tracking

| Item | Why needed | Simpler option rejected because |
|---|---|---|
| Customer not notified (X) | Owner: confirmations are internal; Admin asks the customer outside the app | Notifying would show the customer an internal step the owner does not want them to see |
| No prototype screen (I) | New owner need after the prototype | Waiting for a prototype change would block the feature; the patterns are copied from existing screens |
