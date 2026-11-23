# Data model: Order confirmation (016)

One migration (`0094_order_confirmation.sql`), additive only.

## New enums

- `confirmation_scope`: `whole`, `pieces`
- `confirmation_status`: `open`, `confirmed`, `cancelled`
- `confirmation_dir`: `ask` (going up), `answer` (coming down)

## New table `confirmation`

| column | type | notes |
|---|---|---|
| id | uuid pk | |
| request_id | uuid → request (cascade) | the order part |
| scope | confirmation_scope | |
| shortfall_id | uuid → shortfall (cascade), null | pieces scope: its -C entry |
| question | text not null | required, ≤ 2000 |
| files | jsonb DraftFile[] default [] | pictures (cloud) |
| holder | holder enum (`designer`/`incharge`/`admin` only) | who must act now |
| dir | confirmation_dir default `ask` | |
| answer | text default '' | the last answer text (each step's note is in its chat card) |
| answered_by | text → user (set null), null | who wrote the answer |
| answered_at | timestamptz null | |
| asked_by | text → user (set null) | the designer |
| status | confirmation_status default `open` | |
| created_at, closed_at | timestamptz | |

Indexes: `(request_id, status)` and `(status, holder)` for the chip counts.

Rule (server + unique partial index `where scope='whole' and status='open'` on `request_id`): at most one open whole per part.

## Changed

- `shortfall.kind text not null default 'shortfall'` (`'shortfall' | 'confirmation'`). Existing rows stay `shortfall`.
- `request_message.confirmation_id uuid → confirmation (set null), null`: the message is a confirmation card.
- `HISTORY_KINDS` (+ `withKinds`): `confirmation_asked`, `confirmation_passed`, `confirmation_answered`, `confirmation_confirmed`, `confirmation_cancelled`.

## State machine (`lib/domain/confirmation.ts`, pure, unit tested)

```
ask:    designer ──raise──▶ incharge ──pass_up──▶ admin
          (Incharge+Designer raises straight to admin)
answer: incharge ──answer──▶ designer                (dir=answer reaches designer ⇒ status=confirmed)
        admin ──answer──▶ incharge ──pass_down──▶ designer ⇒ confirmed
cancel: admin, any open, note required ⇒ cancelled
```

- `confirmationActions(actor, c)` → which of `answer | pass_up | pass_down | cancel` this user may press.
- `nextStep(c, action)` → `{ holder, dir, status }`.
- `canRaise(part, actor)`: part `type='order'`, `at='designer'`, `designerId=actor`, test print `none|approved`, no open whole.
- `validatePieces(rows, picked, openRows)`: reuses `validateRows` (part = "All"), refuses every row ticked.

## Pieces entry (`shortfall` with kind `confirmation`)

| step | values |
|---|---|
| created with the confirmation | `kind='confirmation'`, code `<part>-C<n>` (n = count of this part's confirmation entries + 1), `at='designer'`, `designerId` = the part's designer, `found_at='designer'`, `mistake_dept=''`, `reason` = the question, pieces with rowNo |
| while the confirmation is open | `sfActionsFor` returns nothing for it (new `waiting` in `SfState`) |
| once confirmed | `fix` (designer, files) → Incharge `approve`/`back` → Printing … → `mergeArrivals` (unchanged) |
| cancel by Admin | the confirmation is cancelled; the entry stays open and becomes workable (the designer designs it as the sheet says) |
