# Feature Specification: Per-article sub-orders with On hold

**Feature Branch**: `014-sub-orders`
**Created**: 2026-11-06
**Status**: Draft
**Input**: Owner, 2026-11-06: "do jersey hen in me dono approved ho gyi, ab customer ne order form me short ka bhi dena
he order, ek jo abhi pending me he … jb admin k pas order jaye to pta ho use k ye hold pr he abhi … orders alg alg
chlein yr, ek me hi sb kch ye weird lg rha he" → agreed: one customer order is split into one sub-order per article
(OR-1001-1, -2, -3); an article whose design is not approved can be ordered now and its sub-order waits **On hold**
until the design is approved; mockups stay as they are (articles already move on their own inside one MR).

## Context (today)

- A mockup request (MR) holds several articles. Each article is designed, revised and approved on its own (feature 013). The customer can add articles to a submitted MR with "+ Add article".
- An order (OR-1001) is placed from **approved** articles only. Every article has its own order sheet (one Excel or a filled form).
- The whole order moves as one through Admin → Filing → Printing → Transfer → Cutting → Stitching → Finishing → Packing → Dispatch.
- Printing and the later stages work article by article in the factory. Today the system still tracks them as one order.
- A customer who wants a matching kit now (jerseys approved, short still in design) cannot order the short with them.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - One order becomes one sub-order per article (Priority: P1)

The customer places an order with three articles (Jersey Home, Jersey Away, Short). On submit, the order gets its number
OR-1001 and three sub-orders: **OR-1001-1** Jersey Home, **OR-1001-2** Jersey Away and **OR-1001-3** Short. Each one
carries its article's picture, fabric and sizes sheet. Each sub-order moves through the stages on its own: Filing can
pass OR-1001-1 to Printing while OR-1001-2 is still being filed. Labels, lists, Excel downloads and the order page say
the sub-order number and "from MR-1001 · A2".

**Why this priority**: this is the base of the feature. Holding one article (US2) only works when articles move as
separate sub-orders.

**Independent Test**: place an order with 2 approved articles; see OR-…-1 and OR-…-2 in Admin's Inbox; pass only -1 to
Filing; -2 stays with Admin.

**Acceptance Scenarios**:

1. **Given** a customer picks 3 approved articles and gives each its sheet, **When** they submit, **Then** one order OR-n is made with sub-orders OR-n-1, OR-n-2 and OR-n-3 in the order the articles were picked, each with its own sizes and total pieces.
2. **Given** OR-n-1 and OR-n-2 are both with Filing, **When** the Filing Incharge passes OR-n-1 to Printing, **Then** OR-n-2 stays with Filing, and each sub-order shows its own stage.
3. **Given** an order with a single article, **When** it is submitted, **Then** it still has one sub-order OR-n-1, so every sub-order looks the same on labels and lists.
4. **Given** the customer opens OR-n on their side, **When** the page loads, **Then** they see one order with its parts listed, each part with its article picture and its status.

---

### User Story 2 - Order an article whose design is not approved yet (Priority: P1)

In "Choose mockups", the customer also sees the articles of their MRs that are still being designed, marked **"⏳ Design
pending"**. They can tick such an article and give its sizes sheet like any other. On the Review step and on the order
page, that part says "⏳ On hold until you approve the design". On submit, its sub-order is created **On hold**.

**Why this priority**: this is the owner's main ask (order the kit now; the short follows when approved).

**Independent Test**: with Jersey approved and Short in design in the same MR, order both; OR-n-1 goes to Admin's Inbox,
and OR-n-2 is On hold.

**Acceptance Scenarios**:

1. **Given** MR-1001 has A1 and A2 approved and A3 being designed, **When** the customer opens "Choose mockups", **Then** A3 shows with its latest picture (or its reference picture when there is none yet) and a "⏳ Design pending" badge, and it can be ticked.
2. **Given** the customer ticked A1 and A3, **When** they reach Review, **Then** A3's part shows "⏳ On hold until you approve the design", and the page says that the delivery date counts from the last approval.
3. **Given** they submit, **When** the order is saved, **Then** OR-n-1 (A1) is with Admin as usual, and OR-n-2 (A3) is On hold.
4. **Given** an article that has never been sent to the customer (just added with "+ Add article"), **When** the customer opens "Choose mockups", **Then** it is offered as "⏳ Design pending" too.

---

### User Story 3 - Admin sees held sub-orders apart, and cannot start them (Priority: P1)

A held sub-order is **not** in Admin's Inbox, because there is nothing to do on it yet. In the Orders list, the parts of
one order are grouped under it. A held part is greyed and has an "⏳ On hold · design not approved" pill. A chip
**"⏳ On hold (n)"** lists only held parts. Opening a held sub-order shows a yellow banner: "On hold · the design is not
approved yet · MR-1001 · A3 (Short) · with <who has the design now>", with a link to the MR. Its sheet and sizes can be
viewed and downloaded. Every button that moves it on is disabled and says why.

**Why this priority**: without this, a held part can be started by mistake, or it clutters the Inbox.

**Independent Test**: with OR-n-2 On hold, Admin's Inbox does not list it; Orders → "On hold (1)" lists it; its page shows
the banner, and "Pass to Filing" is disabled.

**Acceptance Scenarios**:

1. **Given** OR-n-2 is On hold, **When** Admin opens the Inbox, **Then** OR-n-2 is not there, and the Inbox count does not include it.
2. **Given** Admin opens Orders, **When** the list shows OR-n, **Then** OR-n-1 and OR-n-2 are grouped under OR-n with their own stages, and OR-n-2 is greyed with its On hold pill.
3. **Given** Admin opens OR-n-2, **When** the page loads, **Then** the banner names MR-1001 · A3 and who has its design now (e.g. "with the designer"), and the move buttons are disabled with the reason "Design not approved".
4. **Given** someone tries to move a held sub-order anyway (e.g. an old open tab), **When** the server gets the move, **Then** it is refused with "This part is on hold until its design is approved."

---

### User Story 4 - Approval releases the held sub-order by itself (Priority: P1)

When the customer approves the design of an article that has held sub-orders (or Admin records the approval), each of
those sub-orders leaves On hold by itself. It takes the approved Rev's picture, enters Admin's Inbox like a new order,
and Admin's bell says "OR-1001-3 · design approved, ready to start".

**Why this priority**: closes the loop. Otherwise someone has to remember to start the held part.

**Independent Test**: approve A3 on the customer side; OR-n-2 appears in Admin's Inbox with the bell; its banner is gone.

**Acceptance Scenarios**:

1. **Given** OR-n-2 is On hold for MR-1001 · A3, **When** the customer approves Rev 2 of A3, **Then** OR-n-2 is released: it is with Admin, its picture is Rev 2, and the bell rings.
2. **Given** Admin records a phone approval of A3, **When** it is saved, **Then** OR-n-2 is released the same way.
3. **Given** the customer asks for changes on A3 instead, **When** that is saved, **Then** OR-n-2 stays On hold.

---

### User Story 5 - The order stays one order for the customer, dispatch and invoice (Priority: P2)

The customer and the office still think of OR-1001 as one order. The customer's order page lists its parts with their
status, e.g. "2 in production · 1 waiting for your approval", and a button on the held part takes them to the design to
approve. By default, dispatch waits until every part is packed, then the whole order is dispatched together. Admin can
choose to dispatch the packed parts early, with a note. The invoice is for OR-1001 with its parts as lines.

**Why this priority**: keeps one kit and one bill. The parts can still run without this story at first.

**Independent Test**: with OR-n-1 packed and OR-n-2 still printing, the order shows "Waiting for 1 part" and is not
offered for normal dispatch; Admin's "Dispatch packed parts now" asks for a note.

**Acceptance Scenarios**:

1. **Given** OR-n-1 is packed and OR-n-2 is not, **When** Admin opens dispatch, **Then** OR-n shows "Waiting for 1 part (OR-n-2 · Printing)".
2. **Given** all parts are packed, **When** Admin dispatches, **Then** every part is dispatched together under OR-n.
3. **Given** Admin chooses "Dispatch packed parts now" and writes a note, **When** it is saved, **Then** only the packed parts are dispatched, the rest keep going, and the note is in the history.
4. **Given** the customer's order page, **When** a part is On hold, **Then** it shows "⏳ Waiting for your approval" with "Review design →", which goes to that article in the MR.

---

### Edge Cases

- **The customer never approves.** A held part stays On hold. Admin can cancel the held sub-order with a note. The other parts are not affected.
- **The design changes again after the order** (the customer asks changes on A3 while OR-n-2 is held). The part stays held, and the approved Rev at release time is the one used.
- **An approved article is reopened after its sub-order started** (After approval → Reopen). The running sub-order keeps the Rev it started with, as today. Nothing is held again.
- **Two held parts of the same article** (two orders both include A3). Approval releases both.
- **The article is removed or the MR is cancelled.** Held parts of it are flagged to Admin ("design will not come") so Admin can cancel them with a note.
- **Old design articles ("+ Old design").** They have no MR design to wait for, so they are never held.
- **Add-on orders.** Only delivered articles can be ordered, so no part is held. They are split into parts the same way.
- **Shortfalls and test prints** belong to the sub-order they happened in (OR-n-2), not to the whole order.
- **Orders placed before this feature.** They stay as they are (one order, no parts) and keep working.
- **Many parts.** An order can have as many parts as articles picked, up to 50. Numbering never reuses a number in the same order.
- **A double click on submit** makes the order and its parts once.

## Requirements *(mandatory)*

### Functional Requirements

**Splitting**
- **FR-001**: On submit, the system MUST create one order (OR-n) and one sub-order per picked article, numbered OR-n-1, OR-n-2, … in the order the articles were picked.
- **FR-002**: Each sub-order MUST hold its own article picture, fabric, sizes sheet, piece count, stage, history, test print state and shortfalls.
- **FR-003**: Each sub-order MUST move through the order stages on its own. Every existing move (assign, pass on, send back, test print, shortfall, complete stage) MUST act on one sub-order.
- **FR-004**: Every place that shows an order to staff (Inbox, lists, production board, labels, Excel download, sidebar counts) MUST show sub-orders with their number, article and "from MR-x · Ak".

**Held parts**
- **FR-005**: "Choose mockups" MUST offer the customer's not-yet-approved articles of their MRs, marked "⏳ Design pending", next to the approved ones. Approved ones come first in each MR.
- **FR-006**: A sub-order made from a not-approved article MUST be created **On hold**, linked to that MR article.
- **FR-007**: A held sub-order MUST NOT be in any Inbox or work list, and MUST NOT be counted in their numbers.
- **FR-008**: The server MUST refuse every move of a held sub-order, except Admin cancelling it with a note.
- **FR-009**: The Orders list MUST group sub-orders under their order, grey held ones with an "⏳ On hold · design not approved" pill, and offer an "⏳ On hold (n)" chip.
- **FR-010**: A held sub-order's page MUST show a banner naming the MR article and who has its design now, with a link to the MR.

**Release**
- **FR-011**: When an article is approved (by the customer, or recorded by Admin), every held sub-order of that article MUST be released in the same step. It goes to Admin like a new order, with the approved Rev as its picture, and Admin's bell says "OR-n-k · design approved, ready to start".
- **FR-012**: Changes asked on a held article MUST keep its sub-orders held.

**One order outside**
- **FR-013**: The customer MUST see one order OR-n with its parts and each part's status. A held part MUST link to its design for approval.
- **FR-014**: The Review step and the order page MUST say that the delivery date counts from the last design approval when a part is held.
- **FR-015**: By default, dispatch MUST wait for every part to be packed. Admin MAY dispatch the packed parts early with a note.
- **FR-016**: Orders placed before this feature MUST keep working unchanged.

**UI**
- **FR-017**: New screens follow the owner's rules: few choices for the customer, flat UI (no rounded corners, no boxes inside boxes), and short labels.

### Key Entities

- **Order (OR-n)**: what the customer placed, with its deadline, notes, terms and customer. It groups its parts. It is used for dispatch and invoice.
- **Sub-order / part (OR-n-k)**: one article of an order. It has its picture, fabric, sizes sheet, stage, history, test print and shortfalls. It is On hold or active.
- **Hold**: a part waiting for the design approval of one MR article. It is released when that article is approved, or cancelled by Admin.
- **MR article (MR-x · Ak)**: the mockup article a part comes from. Its approval releases held parts.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A customer can order a kit with one design still pending in one go, in about the same time as an order without held parts (no extra steps beyond ticking it).
- **SC-002**: 0 held parts can be moved into production before their design is approved.
- **SC-003**: A held part reaches Admin's Inbox within seconds of the design approval, without anyone acting.
- **SC-004**: Admin can tell in one look, from the Orders list, which parts of an order are running and which are on hold.
- **SC-005**: Every factory label and list names exactly one article per sub-order, so no two articles of one order are mixed up in printing or cutting.

## Assumptions

- Sub-order numbers always have the "-k" suffix, also for one-article orders (one look on labels).
- The article order in the wizard (as picked) sets the numbers. Approved and held articles share the numbering.
- The customer adds a new design to the team through "+ Add article" on the MR (already built). The order wizard has no "new article" button (few choices). Once added, the article shows as "⏳ Design pending".
- Dispatch is together by default, and Admin can override it with a note. The invoice stays per order. Invoice details are out of scope beyond grouping.
- Delivery-date wording is a message only. No automatic deadline change.
- Mockups are not split. Articles are already independent inside one MR.

## Out of Scope

- Splitting mockups into separate MRs.
- Partial dispatch rules beyond "together by default, Admin may dispatch packed parts early".
- Price or invoice changes per part.
- Moving already placed (pre-feature) orders into parts.
