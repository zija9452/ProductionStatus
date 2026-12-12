# Feature Specification: Sample request (SR-), from request to dispatch

**Feature Branch**: `020-sample-request` (work on `main` until the owner says to branch)
**Created**: 2026-12-12
**Status**: Draft
**Input**: Owner, 2026-12-12 (in order):
- "mjhe sample bnwana he field , sample me customer pas sample order ka tab ho , whn se wo ref pic de ske or text box de do , k wo jitni bhi info dalna chahe bs , koi category nhi … isi trha admin bhi sample order create kr ske , then wo sample order admin pas aye ga approval k liye … flow mockup jesa hoga , mockup approve k bd order place nhi kre ga … same flow order jesa hoga us ka , admin pas aya then incharge , then designer then checker , then again incharge then production me or agy ka flow , or id Sample ki hi dalen gi in pr"
- "sample bnta q he … koi customer he old or us ko specs change krwane hen sizes waghera to bnta he ya new customer … mjhe category product and style add krna he ye kese krun gi , or kb ?"
- "is me bhi new and purane dono ho skty hen" (an old customer's sample can be on an existing style or a new one)
- "1. several , 2. yes , 3. jb sample k liye hoga to sample se pehle on krenge tb hi to sample me aye ga na"
- "wo lazmi den ge sample approved to product catalog k liye hm den ge lazmi spec or on kren ge usi customer k liye … phr mockup bne ga , or ye admin hi bnaye ga k kitne mockup bnwane hen sample k … wapis aye ga admin pas … admin khud approve kr de … order bna le jese M size ka , chahe to customer ko sent kr den , then wo order flow se guzre ga pura"
- "1. no in sample , 2. ye admin decide kre ga inv pr , tm bna dena inv me amount dal dena , admin chahe ga to discount me dal de ga ise , 3. yes its necessary"

## Context (today)

- A customer sends a **mockup request** (MR-…) with articles, styles and pictures. It goes Admin → Mockup Incharge → Mockup Designer → Incharge → Admin → customer, who approves each article.
- The customer then places an **order** (OR-…) from approved designs, with sizes and fabric. Each product becomes an order part (OR-n-k) that goes Admin → Filing Incharge → Filing Designer → Filing Checker → Incharge → Printing → Transfer → Cutting → Stitching → Finishing → Packing → Shipment.
- A style is on for a customer only while that customer has a size spec for it (spec 017, 2026-12-08). The portal shows only the styles that are on.
- Invoices take each part's price from the customer's price list (product + style + fabric); Admin can give a discount.

## Why a sample

A sample is a trial piece made before a real order:
- for a **new customer**, whose specs are not settled yet, or
- for an **old customer** who wants to change specs (sizes, fit…).

It can be on a style the customer already has (Admin notes what changes) or on a new style.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Customer or Admin sends a sample request (Priority: P1)

A customer opens a new **Sample request** tab in the portal, adds reference pictures and writes whatever they want in one text box, and sends it. There are no categories, articles, styles or sizes to fill. Admin can do the same for a customer with **+ New sample** (for example after a phone or WhatsApp talk). The request gets its own number, **SR-00001**, and arrives with Admin.

**Why this priority**: Nothing else can happen without a request; it is also useful alone (Admin sees every sample asked for).

**Independent Test**: Send a request from the portal and one from Admin; both appear in Admin's Samples list with an SR number, the pictures and the text.

**Acceptance Scenarios**:

1. **Given** a signed-in customer, **When** they add 3 pictures and a note and press Send, **Then** a request SR-n is made, Admin sees it, and the customer sees it in their list as "With J&S".
2. **Given** a customer with no pictures and an empty note, **When** they press Send, **Then** it is refused with "Add a picture or write what you need."
3. **Given** Admin, **When** they choose a customer and send a sample with a note, **Then** the request belongs to that customer and the customer sees it in their portal.

---

### User Story 2 - Admin approves, asks or declines (Priority: P1)

Admin reads the request and either **asks a question** (the customer answers in the request's chat), **declines** it with a reason, or **approves** it. To approve, Admin lists the **products** the sample needs (one or more), each as Category → Product → Style, chosen from the styles that are **on** for that customer. Before that, Admin gives that customer the style's **size spec** and switches the style on (in the customer's Catalog tab, as today). Admin can write, for each product, what is different (e.g. "chest 2 inches bigger").

**Why this priority**: The approval turns a free-text wish into the exact products the designers and production need.

**Independent Test**: Approve a request with two products; the sample shows two products. Try a style that is off for the customer: it is not offered.

**Acceptance Scenarios**:

1. **Given** a request with Admin, **When** Admin asks "Which colour?", **Then** it goes to the customer, and their answer brings it back to Admin.
2. **Given** a request, **When** Admin declines it with a reason, **Then** it is closed, the customer sees "Declined" and the reason, and nothing else can be done on it.
3. **Given** a customer with one style on, **When** Admin approves, **Then** only that customer's switched-on styles can be picked, and at least one product is required.

---

### User Story 3 - The sample's design goes through the mockup flow (Priority: P1)

After approval, the sample's products go through the **mockup flow as today**: Admin → Mockup Incharge → Mockup Designer → Incharge → Admin, with revisions, chats and pictures. Back with Admin, Admin either **approves the design** for the customer, or **sends it to the customer**, who approves each product or asks for changes. When every product is approved, the sample shows **Design approved**. The customer is **not** asked to place an order.

**Why this priority**: The design must be agreed before anything is made.

**Independent Test**: Take an approved request through Incharge and Designer back to Admin, approve it as Admin, and see "Design approved" with no order button for the customer.

**Acceptance Scenarios**:

1. **Given** an approved sample, **When** Admin forwards it, **Then** it is with the Mockup Incharge and appears in their list as SR-n with a **Sample** tag.
2. **Given** the designer's revision approved by the Incharge, **When** it reaches Admin, **Then** Admin can approve it directly or send it to the customer.
3. **Given** the customer asked for changes, **When** they send them, **Then** the sample goes back to Admin, as a mockup does.

---

### User Story 4 - Admin makes the sample order and it goes through production (Priority: P1)

With the design approved, Admin presses **Make sample order** and, for each product, enters the **pieces and sizes** (e.g. 1 × M) and the **fabric** (required). Each product becomes a part, **SR-n-1, SR-n-2 …**, that goes through the **full order flow**: Admin → Filing Incharge → Filing Designer → Filing Checker → Incharge → Printing → Transfer → Cutting → Stitching → Finishing → Packing → Shipment. There is **no test print** for a sample. Every screen, job sheet and label shows the SR number and a **Sample** tag.

**Why this priority**: This is where the sample is actually made and sent.

**Independent Test**: Make a sample order with 1 × M in one fabric, move it through every stage to dispatch; its number stays SR-n-1 and no test print option appears.

**Acceptance Scenarios**:

1. **Given** a sample with its design approved, **When** Admin makes the sample order without a fabric, **Then** it is refused with "Choose the fabric."
2. **Given** a sample part with the Filing Incharge, **When** they look at the actions, **Then** there is no "Test print" action.
3. **Given** a sample part packed, **When** Shipment dispatches it, **Then** the customer sees it as dispatched with its tracking, like an order.

---

### User Story 5 - Billing, lists and reports (Priority: P2)

A sample part is **invoiced like an order part**: its price is filled from the customer's price list (product + style + fabric) and Admin may give a discount or change the amount on the invoice. Admin has a **Samples** list (all SR requests with where each one is). Reports count samples **separately** from orders.

**Why this priority**: Needed to charge and to see the work, but the sample can be made without it.

**Independent Test**: Dispatch a sample part and create an invoice: the line shows SR-n-1 with the price-list amount; a report shows it under Samples, not Orders.

**Acceptance Scenarios**:

1. **Given** a dispatched sample part, **When** Admin creates the customer's invoice, **Then** it can be added with its price-list amount, and Admin can give a discount.
2. **Given** no price for that product/style/fabric, **When** it is added to an invoice, **Then** the amount is empty and Admin must type it, as with orders.
3. **Given** the reports page, **When** Admin views counts, **Then** samples are shown on their own line.

---

### Edge Cases

- A style is switched off for the customer after approval: the sample keeps the products it already has (names are kept on the sample), but no new product with that style can be added.
- Admin declines a request after questions: it closes; the customer can send a new one.
- The customer asks for changes after Admin sent the design: back to Admin, as for mockups.
- A sample part has a shortfall in production (missing or damaged pieces): handled exactly like an order part's shortfall (SR-n-1-S1).
- A customer has no switched-on styles: Admin cannot approve until Admin gives a size spec and switches one on; the approval screen says so.
- A sample is never turned into an order and never asked to be ordered; a later real order is a normal OR- order.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The customer portal MUST have a **Sample request** tab with: reference pictures (many, same size limit as mockups) and one free text box. Sending needs at least a picture or some text. It MUST also list the customer's own samples and where each one is.
- **FR-002**: Admin MUST be able to create a sample request for any customer (**+ New sample**) with the same two fields.
- **FR-003**: Each sample MUST get its own number **SR-00001**, counting separately from MR and OR. Its parts are **SR-n-k**. The SR number MUST be the only number shown on every step, list, job sheet, label, shipment and invoice; no MR or OR number is made for a sample.
- **FR-004**: A new sample MUST arrive with Admin, who can **Ask** (to the customer, answered in the chat), **Decline** (with a reason; closes it) or **Approve**.
- **FR-005**: To approve, Admin MUST add one or more **products**, each Category → Product → Style, picked only from styles that are **on** for that customer (which already needs that customer's size spec), with an optional note of what changes.
- **FR-006**: An approved sample MUST follow the existing **mockup flow** (forward, assign, revisions, back, chats, files), each product approved on its own. Admin MUST be able to approve the design directly or send it to the customer to approve or ask for changes.
- **FR-007**: When every product's design is approved, the sample MUST show **Design approved** and MUST NOT offer the customer an order.
- **FR-008**: Only Admin MUST be able to **make the sample order**, giving for each product the pieces per size (at least one piece) and the **fabric (required)**, from the fabrics on for that customer.
- **FR-009**: Each sample part MUST follow the existing **order flow** to dispatch (Admin → Filing Incharge → Filing Designer → Filing Checker → Incharge → Printing → Transfer → Cutting → Stitching → Finishing → Packing → Shipment), including chats, confirmations and shortfalls.
- **FR-010**: Samples MUST NOT have a **test print** at any point.
- **FR-011**: Every staff screen that lists or shows a sample MUST show a **Sample** tag next to its SR number.
- **FR-012**: A sample part MUST be invoiceable like an order part, with its price filled from the customer's price list; Admin may give a discount or change the amount.
- **FR-013**: Admin MUST have a **Samples** list (search by SR number, customer, title; filter by where it is).
- **FR-014**: Reports MUST count samples separately from orders.
- **FR-015**: Notifications and emails that exist for mockups and orders (questions, design sent, dispatched) MUST also work for samples, naming them "Sample SR-n".
- **FR-016**: Existing mockups, orders, invoices and reports MUST be unchanged.

### Key Entities

- **Sample request**: one customer's request; number SR-n, pictures, note, who made it (customer or Admin), status (with Admin, question, declined, design, design approved, in production, dispatched).
- **Sample product**: one product of an approved sample: category, product, style (names kept), Admin's change note, its design revisions and approval.
- **Sample part**: the made piece(s) of one sample product: SR-n-k, pieces per size, fabric; moves through filing and production like an order part, and can be invoiced.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A customer can send a sample request in under 1 minute (pictures + text, nothing else to fill).
- **SC-002**: A sample can go from request to dispatch with every step showing the same SR number, and no MR or OR number appears anywhere for it.
- **SC-003**: 100% of samples skip test print; no test print action is ever offered on a sample.
- **SC-004**: Admin can find any sample by its SR number in the Samples list in under 10 seconds.
- **SC-005**: After this feature, all existing order, mockup, invoice and report checks still pass unchanged.

## Assumptions

- The customer sees their sample's questions, design revisions and dispatch in the portal, as with mockups and orders.
- Sample parts are numbered SR-n-1, SR-n-2 … in product order, like order parts.
- A sample is one-off: it has no add-on orders, no kits and no "old design" option.
- Prices come from the existing customer price list; there is no separate sample price list.
- Who may act at each stage (roles and departments) is the same as for mockups and orders.

## Out of scope

- Turning a sample into a real order automatically (a later order is a normal OR- order).
- A separate sample price list.
- Test prints for samples.
