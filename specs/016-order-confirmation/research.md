# Research: Order confirmation (016)

All findings are from reading the current code (2026-11-19), not from memory.

## R1. How to hold picked pieces

- **Decision**: a pieces confirmation also makes a **shortfall row** (`shortfall`) with a new `kind = 'confirmation'`, code `<part>-C<n>`, `at = 'designer'`, its pieces in `shortfall_piece` (with `rowNo`). It does nothing until it is confirmed.
- **Rationale**: every piece mechanic already lives on shortfalls:
  - an open shortfall's qty is not "ready" to ship (`shortfallSql` / `readyOf`, `src/lib/requests/shipments.ts:17-24`), so partial dispatch works;
  - its rows show as held in the order preview (`shortfallRowsOf`, `sheetMarks`);
  - a row already in an open one cannot be picked again (`openPiecesOf`, `validateRows`);
  - after the file it goes designer "fix" → Incharge "approve" → Printing (`moveShortfall`, `sfActionsFor`);
  - it merges when it meets the order (`mergeArrivals`, `mergeTarget`), and the stage lists already show it.
  Re-building these for a new entity would copy about 500 lines and two code paths for the same pieces.
- **Alternatives**: (a) a separate pieces entity with its own production path: rejected, it duplicates merge, dispatch and stage lists. (b) Plain shortfall with "Confirmation" as the mistake department: rejected, it would count in the mistake reports (FaultBars) and show in the Shortfall chips.

## R2. The question/answer chain

- **Decision**: a new `confirmation` table holds the chain for both scopes: scope, question, pictures, `holder` (designer | incharge | admin), `dir` (ask | answer), status (open | confirmed | cancelled), the answer with who and when, and `shortfall_id` for the pieces scope. Only pure functions in `lib/domain/confirmation.ts` decide the next step (Constitution IV).
- **Rationale**: the chain is not a production move. Putting it on `request.at` would take the part away from the designer (the owner wants it to stay), and putting it on the shortfall would mix "asking" with "making".
- **Alternatives**: a flag on a chat message (the 2026-11-18 idea): rejected, it cannot hold pieces or a step-by-step holder.

## R3. Whole-part hold

- **Decision**: no column on `request`. "On hold for confirmation" means an open `confirmation` with scope `whole` exists for the part. The designer's `submit` is refused on the server while one is open (`work-actions` order move), and the button is disabled with the reason.
- **Rationale**: one source of truth, nothing to keep in sync. The part keeps `at = 'designer'`, so the deadline keeps running (`deadlineOpen` only stops for client/client_q), as the owner wants.
- **Alternatives**: a new holder `on_confirmation`: rejected, it would hide the part from the designer's list and pause nothing useful.

## R4. Chat cards

- **Decision**: add a nullable `confirmation_id` to `request_message`. Each step writes one message in the chat of the two people involved, using the existing channels:

  | Step | Channel |
  |---|---|
  | Designer → Incharge | `incharge_designer` |
  | Incharge → Admin | `admin_incharge` |
  | Admin → Incharge | `admin_incharge` |
  | Incharge → Designer | `incharge_designer` |

  `chat.tsx` renders a message with `confirmation_id` as the yellow ❓ card, or the green ✓ card for an answer step.
- **Rationale**: the chats already exist per pair and the owner wants it seen there. The card is only the look of a message; the state stays on `confirmation`.

## R5. Bells and history

- **Decision**: every step writes a `request_history` row with new kinds (`confirmation_asked`, `confirmation_passed`, `confirmation_answered`, `confirmation_confirmed`, `confirmation_cancelled`) and `to_label` = the next holder's label. The bells already ring on `to_label` (`lib/domain/notifications.ts`). A `confirmation_history` table is not needed: request history plus the chat messages are the record.
- **Rationale**: same pattern as every other move. Constitution IV (history in the same transaction).

## R6. Lists and chips

- **Decision**:
  - `ListFilter`/`pageWhere` get an "on confirmation" test: `exists open confirmation held by <holder>`, or for the part's tag, `exists open whole`.
  - WorkList gets an **On confirmation** chip with a count, on pages that count.
  - The Orders chip leaves out parts on a whole confirmation (as with test prints, 2026-11-19).
  - Shortfall lists, counts and FaultBars filter `kind = 'shortfall'`. Stage lists keep both kinds: after confirmation a -C entry is real work at the stages, and its code tells it apart.
- **Rationale**: same chip pattern as Test print / On hold / Shortfall.

## R7. Pictures

- **Decision**: chat-style cloud upload with the pending tag (`createStaffMessageUpload`, 2026-11-19 sweep). The files are kept on the `confirmation` row (jsonb `DraftFile[]`, as `shortfall.fix_files`) and shown on the card.

## R8. Customer

- **Decision**: nothing in the portal reads `confirmation`. `request_message` rows with `confirmation_id` are only in staff channels, which the customer never sees (`channelsFor`). Constitution X (notify the customer on every status change) does not apply: no customer-facing status changes (see Complexity Tracking).
