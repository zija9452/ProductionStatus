# Feature Specification: Customer Mockup Request

**Feature Branch**: `003-mockup-request`
**Created**: 2026-10-20
**Status**: Draft
**Input**: "Customer mockup request wizard: details, designs and categories, review, submit locked request" — `SESSION_HISTORY_AND_SPEC.md` §4.1, §9; prototype "Mockup request" tab (`wizard()`, `step0`, `step1`, `step3`, `reqTable`, `detail()`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Customer sends a mockup request (Priority: P1)

From the portal tab "Mockup request" the customer presses "+ New mockup request" and goes through
2 steps (stepper: 1 Designs & categories · 2 Review; changed 2026-10-24, the Details step was dropped):
1. **Designs & categories**: Request title at the top, then Designs numbered Design 1, Design 2… each with any number of files
   (artwork, logo, crest, sponsor; any type, up to 100 MB each) and a short label; "+ New design".
   Active categories are always shown as chips ("+ Jersey"; added ones "✓ Jersey ×2") under the hint "Tap a product to add it…"; tapping adds one more card (changed 2026-10-24, was a hidden "+ Category" picker); each category card has a Design dropdown with a
   small thumbnail of the chosen design, Notes (Optional), and optional files for that category only.
   No fabric, colors or sizes. No Duplicate button. Overall notes (Optional) at the bottom.
2. **Review**: title, designs with file counts, category table (Category, Design), the lock warning
   "After you submit, this request is locked and can't be edited." and "I accept the Terms & conditions".
Submit creates the request with code MR-xxxx, shows it in the customer's list with status "Received",
and opens the request page.

**Why this priority**: every job at J&S starts with a mockup request.

**Independent Test**: as a customer, create a request with 2 designs and 3 categories, submit, see
it in the list and on its page; reopen to confirm it cannot be edited.

**Acceptance Scenarios**:

1. **Given** step 1 with an empty title, **When** Continue, **Then** "Add a title for this request."
2. **Given** step 2 with no category, **When** Continue, **Then** "Add at least one category."
3. **Given** categories but no design or category file and no overall notes, **When** Continue,
   **Then** "Add at least one design file, or write overall notes, so our designers know
   what to make."
4. **Given** review without the T&C tick, **When** Submit, **Then** "Accept the Terms & conditions to
   submit."
5. **Given** a valid request, **When** Submit, **Then** it gets the next MR code, status Received, and
   the customer's current Terms version is recorded on it.
6. **Given** Jersey and Hoodie both use Design 1, **When** reviewing, **Then** both show Design 1 and
   the design's card says "Used by: Jersey, Hoodie".

---

### User Story 2 - Customer follows their mockup requests (Priority: P1)

The "Mockup request" tab lists the customer's own mockup requests (ID, Title, Categories, Status pill)
like the prototype. A row opens the request page: eyebrow "Mockup request · MR-xxxx", title, status
pill, lock note "Submitted and locked. Need a change? Send a message to the admin below.", categories
table, and a Progress timeline (Received → Mockup design → Awaiting your approval → Approved).

**Why this priority**: customers must see that their request arrived and where it is.

**Independent Test**: submit two requests; both appear newest first; another customer sees neither.

**Acceptance Scenarios**:

1. **Given** two customers, **When** each opens Mockup request, **Then** each sees only their own.
2. **Given** a submitted request, **When** opened, **Then** no field can be edited.

---

### User Story 3 - Admin receives the request (Priority: P2)

A new request appears for Admin in Mockups (and Inbox with reason "New request") as a table row with
the green MR code, customer, title, categories and "● Now with Admin". The row opens the detail panel
showing the customer's designs, category list and notes. (Forwarding and the rest of the mockup
workflow are feature 004.)

**Independent Test**: customer submits; Admin sees it in Mockups and Inbox with the right fields.

### Edge Cases

- Leaving the wizard: the draft is kept on the device until submit or Cancel (refresh does not lose it).
- Removing a design used by categories: those categories move to Design 1; the last design cannot be removed.
- A design file over 100 MB → refused with "Files must be 100 MB or smaller."
- Upload fails or internet drops → the file shows an error with Retry; Submit waits until all uploads finish.
- Double click on Submit → one request only.
- A category deactivated by Admin while the customer is in the wizard → submit still accepted with the
  name chosen (stored as snapshot).
- Customer has no Terms yet → the T&C line links to "Terms & conditions" and shows "No terms published
  yet"; submit is still allowed with terms version empty.
- Codes are never reused, even when submits happen at the same moment.

## Clarifications

### Session 2026-10-20

- Q: Does the mockup request ask for size charts or patterns (prototype step "Sizing")? → A: No
  (spec §4.1, decision log #8: no sizing step for mockups); the stepper shows 2 steps.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Customers MUST be able to start a mockup request from the Mockup request tab.
- **FR-002**: The wizard MUST have 2 steps (Designs & categories with the title first and overall notes last, Review) with the prototype
  stepper, Cancel, Back, Continue and "Submit mockup request" buttons and the error box.
- **FR-003**: Designs MUST be numbered Design 1, 2, … in order; each holds any number of files of any
  type up to 100 MB each and an optional short label.
- **FR-004**: Categories MUST come from the active category list; the same category may be added more
  than once; each category has a design, optional notes and optional own files.
- **FR-005**: Validation exactly as acceptance scenarios 1–4.
- **FR-006**: Files MUST upload straight from the browser to cloud storage (not through the app
  server), with progress, and be stored under that customer's folder.
- **FR-007**: Submit MUST create the request, its designs, category items and file records in one go,
  assign the next MR code (MR-1001, MR-1002, …), set status Received / with Admin, record the
  customer's latest terms version, and lock the request.
- **FR-008**: The customer list and request page MUST match the prototype and show only that
  customer's requests.
- **FR-009**: Admin MUST see new requests in Mockups and Inbox (table + detail panel with designs,
  files, categories, notes).
- **FR-010**: A history entry "Customer → Admin · Submitted" MUST be written on submit.
- **FR-011**: The draft MUST survive a page refresh on the same device.

### Key Entities

- **Request**: code, type (mockup), customer, title, notes, holder (admin), revision 0, sends-back 0,
  locked, terms version, submitted time.
- **Design**: request, number (1, 2…), label.
- **Request item**: request, category (id + name snapshot), design number, notes.
- **File**: request, scope (design | item), design number or item, storage provider + key, name, type, size.
- **History entry**: request, time, from, to, action, note, actor.

## Success Criteria *(mandatory)*

- **SC-001**: A customer can submit a 2-design, 3-category request in under 5 minutes (excluding upload time).
- **SC-002**: 100% of submitted requests are visible to Admin and to no other customer (automated test).
- **SC-003**: No request can be edited after submit (automated test on server actions).
- **SC-004**: Wizard, list and request page match the prototype labels and layout in review.

## Assumptions

- Messages ("Message admin about this request") and approval actions arrive with feature 004.
- Mockup codes start at MR-1001.
- File links are signed and expire after 1 hour.
