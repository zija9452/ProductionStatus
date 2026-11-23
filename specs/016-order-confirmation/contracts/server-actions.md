# Server actions: Order confirmation (016)

All are in `src/app/(staff)/app/confirmation-actions.ts`. Each one calls `requireStaff()`, re-validates with zod, checks the role, department and holder on the server, and returns `FlowResult` (`{ ok: true } | { ok: false, error }`).

| action | input | who | does | errors |
|---|---|---|---|---|
| `confirmationFormData(code)` | part code | its Filing Designer | sheet rows (with held rows marked), `canRaise` and the reason if not | null when not allowed |
| `createConfirmationUpload(f)` | code, fileName, mime, size | its Filing Designer | pending cloud upload (same as chat) | size / not allowed |
| `raiseConfirmation(i)` | code, scope, question, files[], rows[] (pieces) or size+qty (sizes-only) | its Filing Designer, part `at=designer` | in one transaction: the confirmation, a -C shortfall entry with pieces (pieces scope), a chat card, a history row → Incharge (or Admin) | "One confirmation for the whole order is already open." · "Write the question." · "Choose the pieces." · "Every piece is ticked — choose Whole order." · "A piece is already on confirmation or in a shortfall." · "Not while the test print is running." · moved |
| `moveConfirmation(i)` | id, action (`answer`/`pass_up`/`pass_down`/`cancel`), note | the current holder (Admin for cancel) | the next step from `nextStep`, conditional update `where status='open' and holder=<old> and dir=<old>`, chat card, history row; on reaching the designer: confirmed | "Write the answer." (answer) · "Write why it is cancelled." (cancel) · "This confirmation has moved. Refresh and try again." |

Changed:
- **Order `submit`** (designer, `work-actions`): refused with "Waiting for a confirmation on the whole order." while an open whole confirmation exists.
- **`moveShortfall` / `sfActionsFor`**: no actions on a confirmation entry while its confirmation is open.
- **`listRequestPage` / `moreRequests`**: page filter `conf: true` (my held confirmations) and the counts `conf`. Orders (`tp: false`) also leaves out parts with an open whole.
- **Shortfall lists / counts / `faultStats`**: `kind = 'shortfall'`, except the stage queues (both kinds).
