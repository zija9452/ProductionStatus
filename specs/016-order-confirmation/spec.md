# Feature Specification: Order confirmation (whole part or picked pieces)

**Feature Branch**: `016-order-confirmation` (work continues on `014-sub-orders` until the owner says to branch)
**Created**: 2026-11-19
**Status**: Draft
**Input**: Owner, 2026-11-19: "confirmation bhi shortfall ki trha hon ge filing designer and filing incharge and admin k
pas, ya to puray order ki confirmation pr ruk jaye … ya phr order sheet me confirmation ho skti he … baki to pd me de
sken … jahn mil jaye whn merged ho jaye … har darje se guzre ga, seq by seq jese flow he" → agreed: a Filing Designer
asks a confirmation on the whole order part, or on picked pieces of its order sheet. The question goes up step by step
(Designer → Filing Incharge → Admin → customer, asked by Admin outside the app). The answer comes back the same way.
Picked pieces wait while the rest goes to production, and they rejoin like a shortfall.

## Context (today)

- A customer order is split into one part per article (OR-1001-1, -2 …; feature 014). Each part moves on its own: Admin → Filing Incharge → Filing Designer → Checker → Filing Incharge → production stages → Packing → Dispatch.
- Every part has an order sheet with one row per piece (or sizes only, with plain pieces).
- Chats are per pair: customer ↔ Admin, Admin ↔ Filing Incharge, Filing Incharge ↔ Filing Designer (and Admin ↔ designer once Admin sent work straight to one).
- Shortfalls (feature 008) take some pieces out of a part under their own number (OR-1001-1-S1). They go through Designing and/or the stages, and **merge** back into the part once both are at the same production stage. Packing can **partially dispatch** a part: the pieces still in an open shortfall go later.
- Today a designer with a doubt (a color, a style, a name on one row) writes in the chat. Nothing stops the part, nothing counts the open doubts, and the answer is lost in the chat.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Stop the whole part for a confirmation (Priority: P1)

Hifza (Filing Designer) is designing OR-1001-2 and does not know if the collar is navy or black. She opens **❓ Confirmation**, picks **Whole order**, writes the question and adds two pictures. The part shows **On confirmation**. She cannot upload and submit its files until the answer comes back.

**Why this priority**: color and style doubts affect every piece. A wrong guess means reprinting the whole part.

**Independent Test**: raise a whole-part confirmation on a part with the designer, check the part is locked and tagged, answer it, and check it unlocks.

**Acceptance Scenarios**:

1. **Given** a part with its Filing Designer, **When** she sends a Whole order confirmation with a question, **Then** the part is tagged "On confirmation", her Upload & submit is disabled with the reason shown, and the question reaches the Filing Incharge.
2. **Given** a whole-part confirmation is open, **When** the answer reaches the designer, **Then** the tag is gone, Upload & submit works again, and the question and answer stay in the part's record.
3. **Given** a whole-part confirmation is open, **When** the designer tries to send another Whole order confirmation on the same part, **Then** she is told one is already open (she may still write in the chat).

---

### User Story 2 - Hold only some pieces, the rest goes on (Priority: P1)

Row 7 of OR-1001-2's sheet says "Aly", but the customer said "Ali" on the phone. Hifza opens **❓ Confirmation**, picks **Some pieces**, ticks row 7 and writes the question. An entry **OR-1001-2-C1** (1 piece) is made and tagged "On confirmation". She designs and submits the other 19 pieces as usual, and they go to production.

**Why this priority**: one unclear row should not stop 19 good pieces. This is the owner's main point ("baki to pd me de sken").

**Independent Test**: raise a pieces confirmation, submit the part, and check the part goes to production with the held pieces marked as not to print. Then answer, give the file for the held pieces and check they go to production and rejoin.

**Acceptance Scenarios**:

1. **Given** a part with its designer, **When** she ticks some rows and sends, **Then** an entry `<part>-C<n>` is made with those pieces and the question, tagged "On confirmation". The pieces stay counted in the part, shown as held (like shortfall pieces) in the sheet preview and job sheet.
2. **Given** an open pieces entry, **When** the designer submits the part's files, **Then** the part moves on as usual without those pieces, and Printing sees them marked "On confirmation – do not print".
3. **Given** the answer has come back to the designer, **When** she gives the file for the held pieces, **Then** the entry goes to the Filing Incharge to approve and then to Printing, like a designing shortfall.
4. **Given** the entry and its part are at the same production stage, **Then** the entry merges into the part (the shortfall merge rule), and its pieces count with the part again.
5. **Given** the part reaches Packing before the entry, **Then** Packing can dispatch the ready pieces (partial dispatch), and the entry's pieces go out later when they arrive.
6. **Given** every piece of the part is ticked, **When** she sends, **Then** she is told to use Whole order instead.

---

### User Story 3 - The question goes up and the answer comes down, step by step (Priority: P1)

The question goes to the Filing Incharge. If the Incharge knows, they answer. If not, they pass it to Admin. Admin answers, or asks the customer outside the app and writes the answer. The answer then comes back the same way: Admin → Filing Incharge → Designer. Each person passes it on with one click and may add a note.

**Why this priority**: the owner asked for the same order of people as the rest of the flow ("har darje se guzre ga").

**Independent Test**: raise a confirmation, pass it to Admin, answer as Admin, and check it reaches the Incharge first, then the designer. At each step only the person holding it can act.

**Acceptance Scenarios**:

1. **Given** a confirmation with the Filing Incharge, **When** they answer, **Then** it goes back to the designer as Confirmed.
2. **Given** a confirmation with the Filing Incharge, **When** they pass it to Admin, **Then** Admin holds it.
3. **Given** a confirmation with Admin, **When** Admin writes the answer, **Then** it goes to the Filing Incharge (not straight to the designer), with Admin's answer shown.
4. **Given** Admin's answer is with the Filing Incharge, **When** they pass it on (optionally adding a note), **Then** it reaches the designer as Confirmed, and the hold clears (US1) or the pieces are free to design (US2).
5. **Given** a confirmation held by one person, **Then** nobody else can answer or pass it (they can see it and write in their chats).

---

### User Story 4 - Seen apart in chats and lists (Priority: P2)

In the chats along the way, a confirmation shows as a yellow card: "❓ CONFIRMATION · OR-1001-2-C1 · 1 piece (row 7)", with the question and pictures. The answer shows under it as a green card: "✓ CONFIRMED · Admin · 3:40 PM" with the answer. The Filing Designer, the Filing Incharge and Admin get an **On confirmation** chip with a count on their lists, and **All** includes these parts and entries.

**Why this priority**: people must see at a glance what is waiting for an answer. Normal chat messages stay as they are.

**Independent Test**: raise one of each kind and check the cards in each chat on the way, the chip counts at each person, and All.

**Acceptance Scenarios**:

1. **Given** an open confirmation, **Then** the chats it passed through show the yellow card. Pressing the card opens the confirmation.
2. **Given** it is answered, **Then** the green card with who and when shows under the yellow one.
3. **Given** open confirmations held by me, **Then** my list's **On confirmation** chip counts them and lists them. A part on whole-part confirmation shows the tag in every list.
4. **Given** the customer portal, **Then** nothing about confirmations shows to the customer.

### Edge Cases

- **Two open confirmations on one part**: allowed for different pieces. A piece already in an open confirmation or open shortfall cannot be ticked again. Only one Whole order confirmation can be open at a time, and while it is open no pieces confirmation can be raised (the whole part is already stopped).
- **All pieces ticked**: refused, use Whole order (US2-6).
- **Sizes-only sheet (no rows)**: the designer picks a size and a number of plain pieces, as in the shortfall form.
- **The answer changes the piece** (Ali → Aly): the customer's order sheet is not edited by this feature. The answer is shown with the held rows in the preview and job sheet, and the designer makes the file from the answer.
- **The part is reassigned to another designer** while a confirmation is open: the confirmation follows the part's current designer when the answer comes down.
- **The part or order is cancelled**: its open confirmations close as cancelled.
- **No cancel** (owner 2026-11-19): a confirmation asked by mistake is simply answered (e.g. "not needed"), which unlocks the part.
- **Test print running on the part**: no confirmation at all (owner 2026-11-19). The customer is asked directly through the test print itself. ❓ Confirmation is offered again once the test print is approved.
- **Deadline**: keeps running during a confirmation (owner 2026-11-19).
- **The Filing Incharge is also the designer** (Incharge + Designer): the question goes straight to Admin, since there is no chat with yourself. The answer comes back to them.
- **The part is no longer with the designer** (already submitted): ❓ Confirmation is not offered. Doubts after that go through the chat or a shortfall.
- **Pictures**: same file rules and size limits as chat attachments. Pictures removed before sending are deleted (the pending-upload rule, 2026-11-19).
- **Two people act at once** (Incharge passes it on while Admin answers): only the current holder's action succeeds. The other is told it has moved.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Filing Designer of an order part MUST be able to raise a confirmation while the part is with them, from "+ Create confirmation" on the **Confirmations** page (its own sidebar tab, owner 2026-11-19; not a button on the order panel): pick the order, then the side bar. The side bar has: scope (Whole order / Some pieces), the question (required), and pictures (optional).
- **FR-002**: For Some pieces, the designer MUST pick rows of the part's order sheet (or a size and quantity of plain pieces). Pieces already held by an open confirmation or open shortfall cannot be picked, and picking every piece is refused.
- **FR-003**: A Whole order confirmation MUST stop the part: tag "On confirmation" and Upload & submit disabled with the reason, until it is confirmed or cancelled. The part does not change holder.
- **FR-004**: A Some pieces confirmation MUST create an entry numbered `<part code>-C<n>` (n counts per part) holding those pieces. The part can be submitted and produced without them. Its preview and job sheet mark them "On confirmation – do not print".
- **FR-005a**: The side bar has "Send to": the Filing Incharge (default) or Admin (owner 2026-11-19). The button reads "Send to Incharge" or "Send to Admin". Sent to Admin, it goes in the Admin ↔ designer chat, and Admin's answer comes straight back to the designer.
- **FR-005**: A confirmation MUST move one step at a time, held by one person: Designer → Filing Incharge → (optional) Admin. The holder can **answer** (at the Incharge or Admin step) or **pass it up** (Incharge → Admin).
- **FR-006**: An answer MUST come back one step at a time: Admin → Filing Incharge → Designer. Each step passes it on with an optional note. It becomes Confirmed by itself when it reaches the designer, so the designer has nothing to press (owner 2026-11-19).
- **FR-007**: Once confirmed, a whole-part hold MUST clear. A pieces entry MUST go to its designer to give the file, then to the Filing Incharge to approve or send back, then to Printing and on through the stages like a designing shortfall.
- **FR-008**: A pieces entry MUST merge into its part when both are at the same production stage (the shortfall rule). While open, its pieces MUST NOT count as ready to dispatch, so Packing dispatches the rest as a partial dispatch.
- **FR-009**: Each chat a confirmation passes through MUST show it as a yellow ❓ CONFIRMATION card (code, scope, pieces, question, pictures), with the answer as a green ✓ CONFIRMED card (who, when, answer). Other messages are unchanged.
- **FR-010**: The Filing Designer, Filing Incharge and Admin lists MUST have an **On confirmation** chip counting the open confirmations they hold. **All** includes them, and parts on a whole-part confirmation show the tag in every staff list.
- **FR-011**: Every step MUST be recorded in the confirmation's history (who, what, when, note) and notified to the next holder through the existing bell.
- **FR-012**: No cancel (owner 2026-11-19): a confirmation always ends with an answer. Cancelling a part or order cancels its open confirmations.
- **FR-012a**: Admin holding the question sees ✓ Answer and ↪ Ask customer. Ask customer forwards the question and its pictures to the customer chat as a plain message. Pictures go up with the question at every step.
- **FR-012c** (owner 2026-11-19): **two-person talks, never a group.** Designer ↔ Filing Incharge, Incharge ↔ Admin, Admin ↔ customer. Each person sees only the talks they are in; Admin sees only confirmations asked of Admin. The Incharge asks Admin in their own words (prefilled with the designer's), and replies to the designer in their own words (prefilled with Admin's answer). No status or progress shown. Called "Confirmation", not chat.
- **FR-012b**: The **Confirmations** page (Filing Designer, Filing Incharge, Admin) lists them with Open / Confirmed / All and a search. A row opens the question, every step, the answer, the holder's buttons and "Open order". The sidebar count is the open ones waiting on me.
- **FR-013**: The customer portal MUST NOT show confirmations, their tag or their chip.
- **FR-014**: Only the current holder can act, and a step on a confirmation that has already moved MUST be refused with a clear message.
- **FR-015**: While a part's test print is running, ❓ Confirmation MUST NOT be offered (the test print asks the customer directly).

### Key Entities

- **Confirmation**: belongs to one order part. Has a scope (whole / pieces), the question, pictures, the current holder (designer, Filing Incharge, Admin), direction (asking / answering), status (open, confirmed, cancelled), the answer with who and when, and a code (`<part>-C<n>`) for a pieces entry.
- **Confirmation piece**: a held piece of a pieces entry: its order sheet row (or size and plain quantity) and label, like a shortfall piece.
- **Confirmation history**: each step with who, from, to, note and time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A designer raises a confirmation in under 1 minute (open the side bar, pick the scope, write, send).
- **SC-002**: 100% of parts on a whole-part confirmation cannot be submitted until it is answered or cancelled.
- **SC-003**: With a pieces confirmation open, the rest of the part reaches Printing without waiting, and Packing can dispatch it before the held pieces.
- **SC-004**: Each of the three roles sees the exact count of confirmations they hold on their list chip, with no double counting (a part is not also counted under Orders while held whole, as with test prints).
- **SC-005**: For any confirmation, its record shows who asked, every hand-over and the final answer.

## Assumptions

- Only the Filing Designer raises a confirmation (owner 2026-11-19). The Incharge and Admin answer or pass it on.
- Admin asks the customer outside the app (phone/WhatsApp) or in the normal customer chat, and writes the answer. The customer never sees the confirmation itself.
- "Whole order" means this one part (OR-n-k), not the customer's other parts.
- The deadline does not pause.
- The order sheet itself is not edited. The answer is recorded and shown with the held pieces.
- A pieces entry after confirmation follows the designing-shortfall path (designer file → Filing Incharge approve → Printing), without the Checker.

## Out of Scope

- Confirmations raised by production stages, the Checker or the Incharge.
- Customer answering in the portal.
- Editing the order sheet from the staff side.
- Pausing the deadline.
