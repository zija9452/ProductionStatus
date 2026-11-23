# Tasks: Order confirmation (016)

Each phase ends with: `npx tsc --noEmit`, `npm test`, and the owner's look.

## Phase 1 — Domain and DB

- [x] T001 Schema: `src/lib/db/schema/confirmation.ts` (enums, table, indexes, one-open-whole partial unique index); export from `schema/index.ts`
- [x] T002 Schema: `shortfall.kind` (default 'shortfall'); `request_message.confirmation_id`
- [x] T003 Migration `drizzle/0094_order_confirmation.sql` (drizzle-kit generate), applied to dev
- [x] T004 History kinds `confirmation_*` in `lib/domain/history-kind.ts`
- [x] T005 [test first] `tests/unit/confirmation.test.ts`: canRaise, confirmationActions, nextStep (every step and the Incharge+Designer shortcut), validatePieces (all ticked, held rows), cfCodeFor
- [x] T006 `src/lib/domain/confirmation.ts` until T005 passes

## Phase 2 — Whole scope end to end

- [x] T007 `src/lib/requests/confirmations.ts`: raise (withTx: row, chat card, history), move (conditional update, card, history), openOfPart
- [x] T008 `confirmation-actions.ts`: formData, upload, raise, move (zod, roles)
- [x] T009 Submit guard in the order move (`work-actions.ts`) + disabled Upload & submit with the reason (`ProduceTop.tsx`)
- [x] T010 `ConfirmationForm.tsx` side bar (Whole order) + ❓ Confirmation button for the designer
- [x] T011 `ConfirmationCard.tsx` and its rendering in `chat.tsx` (yellow/green, holder buttons)
- [x] T012 Tag "On confirmation" in the lists + On confirmation chip/counts (designer, Incharge, Admin)

- [x] T012a Confirmations page (owner 2026-11-19): nav tab + count, list, detail with steps/buttons/Ask customer, + Create confirmation; button off the order panel

## Phase 3 — Pieces scope

- [x] T013 Raise with pieces: a -C shortfall entry (kind confirmation) with rows; sizes-only plain pieces
- [x] T014 `SfState.waiting`: no shortfall actions while its confirmation is open; then fix → approve → stages
- [x] T015 The row picker in the side bar (reuse the ShortfallForm rows), held rows marked
- [x] T016 Check: ready count / partial dispatch / merge with a -C entry

## Phase 4 — Lists polish

- [x] T017 `kind = 'shortfall'` in the shortfall lists, counts and faultStats (not the stage queues)
- [x] T018 Orders chip leaves out whole-held parts; All includes everything
- [x] ~~T019 Admin cancel~~ dropped (owner 2026-11-19: no cancel)
- [ ] T020 PROGRESS.md + memory
