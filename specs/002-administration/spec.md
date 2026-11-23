# Feature Specification: Administration

**Feature Branch**: `002-administration`
**Created**: 2026-10-20
**Status**: Draft
**Input**: User description: "Administration section in the Admin sidebar: staff users (username login, Incharge+Designer double role), last-admin safety, customers, categories with default routes, fabrics, size charts, price list, terms & conditions with version. Staff log in with username (email optional), passwords reset only by Admin."

**Reference**: `SESSION_HISTORY_AND_SPEC.md` §2, §6.2, §8, §9; feature 001 (accounts and roles); prototype staff look (tables + right detail panel), prototype customer tabs Price list / Sizing specs / Terms & conditions.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin manages staff accounts (Priority: P1)

Admin opens Administration → Users, sees every staff member in a table (name, username, role,
department/stage, status), opens one in the right detail panel, and can create a new staff
account, change role/department, disable/enable it and reset its password. New people then log in
at the staff login with their username and appear in their department's lists.

**Why this priority**: nobody except the first Admin can work until Admin creates their accounts.

**Independent Test**: as Admin create one user per role, log in as each, change a role, disable
one, reset a password; verify the last active Admin cannot be removed.

**Acceptance Scenarios**:

1. **Given** Admin on Users, **When** they create "bilal" as Filing Designer with a temporary
   password, **Then** Bilal can log in at the staff login and lands on My tasks.
2. **Given** a staff user, **When** Admin sets Filing Incharge + Filing Designer, **Then** the user
   gets the role switch from feature 001.
3. **Given** a staff user, **When** Admin disables them, **Then** they are logged out on their next
   page load and cannot log in; enabling restores access.
4. **Given** a staff user forgot their password, **When** Admin resets it, **Then** the old password
   stops working and the new temporary one works.
5. **Given** only one active Admin, **When** anyone tries to disable it or remove its Admin role, **Then** the action is refused with "At least one active Admin is required."
6. **Given** a mixed role that is not allowed (e.g. Admin + Cutting), **When** Admin saves,
   **Then** it is refused with the role rule message.

---

### User Story 2 - Admin manages categories, routes and fabrics (Priority: P1)

Admin maintains the category list customers pick from (name, active, order, default production
route Printing or Straight to Cutting) and the fabric list used in the order wizard.

**Why this priority**: mockup and order wizards (features 003, 005) and routing (006) read these.

**Independent Test**: add, rename, reorder, deactivate a category and change its route; add and
deactivate a fabric; the lists reflect changes immediately.

**Acceptance Scenarios**:

1. **Given** the seeded list, **When** Admin opens Categories, **Then** Jersey, Tank Top, Hoodie,
   Shorts, Tracksuit, Polo, Jacket, Compression Shirt, Socks appear in that order, all routed to
   Printing.
2. **Given** a category, **When** Admin deactivates it, **Then** it disappears from customer
   choices but stays on existing requests (requests keep the name they were made with).
3. **Given** two categories with the same name, **When** Admin saves, **Then** it is refused.

---

### User Story 3 - Admin publishes size charts, price list and terms for customers (Priority: P2)

Admin uploads size charts (name, short note, file), edits the price list rows (category, fabric,
price per quantity band) and edits the Terms & conditions text. Customers see them in the Sizing
specs, Price list and Terms & conditions tabs, laid out like the prototype.

**Why this priority**: customers need this information before requesting, but work can start
without it.

**Independent Test**: upload a chart, add price rows, publish new terms; log in as a customer and
see them in the three tabs; the terms version increases on each publish.

**Acceptance Scenarios**:

1. **Given** Admin uploads "Standard Slim fit" with a PDF, **When** a customer opens Sizing specs,
   **Then** the chart card shows with its note and can be opened, and the "Your size isn't
   listed?" callout is shown.
2. **Given** Admin publishes edited terms, **When** a customer opens Terms & conditions, **Then**
   the new text and its version number show; earlier versions are kept.
3. **Given** price rows, **When** a customer opens Price list, **Then** the table shows Category,
   Fabric, 1–49 pcs, 50–199, 200+ in Rs.

---

### User Story 4 - Admin sees customer accounts (Priority: P3)

Admin opens Administration → Customers to see every customer (club name, email, phone, sign-up
method, requests count, status) and can disable or enable a customer.

**Why this priority**: useful for support and abuse control; customers already self-serve.

**Independent Test**: create two customers, disable one; it cannot log in; enable restores it.

**Acceptance Scenarios**:

1. **Given** customers exist, **When** Admin searches by club, email or phone, **Then** matching
   rows show.
2. **Given** a disabled customer, **When** they log in, **Then** they see "Your account is
   disabled. Contact J&S."

### Edge Cases

- Username already taken (case-insensitive) → refused with a clear message.
- Admin disables or changes the role of their own account while other Admins exist → allowed, and
  they are moved to the right page or logged out on the next page load.
- Two Admins edit the same user at once → the last save wins; the table refreshes on save.
- A designer with open work is disabled → allowed; their work stays assigned and is visible to
  their Incharge (reassignment comes with features 004/006).
- Category renamed → existing requests keep the old name; new requests use the new name.
- Size chart file is not a PDF or image → refused; files over 20 MB → refused.
- Empty terms cannot be published.
- Price list with no rows → customer tab shows "Prices on request. Message the admin."

## Clarifications

### Session 2026-10-20

- Q: Must staff change a temporary password at first login? → A: No, staff keep the password Admin sets.
- Q: Can staff accounts be deleted? → A: No, disable only.
- Q: Which categories go straight to Cutting? → A: None for now; all default to Printing (Admin can change).
- Q: Are size charts, specs, price list and terms shared or per customer? → A: Per customer. Every customer has its own size charts, specs (patterns), price list and terms; a new customer starts empty. Admin manages them under Customers → <customer> → tabs Details · Size charts · Specs · Price list · Terms (same look as the other admin pages). Global Administration tabs are Users · Customers · Categories · Fabrics.

## Requirements *(mandatory)*

### Functional Requirements

**Access**

- **FR-001**: Only Admin MUST see and open Administration and its sub-pages (Users, Customers,
  Categories, Fabrics, Size charts, Price list, Terms). Every change is checked on the server.
- **FR-002**: Administration MUST use the staff app look: sub-tabs, table with filter chips and
  search, right detail panel with ‹ › ⤢ ✕.

**Staff users**

- **FR-003**: Admin MUST be able to create a staff user with name, username (unique,
  case-insensitive, 3–32 chars a–z 0–9 . _ -), optional email, role(s), department or stage and a
  temporary password.
- **FR-004**: Role rules from feature 001 MUST apply (one role, or Incharge + Designer of one
  department; department only for Incharge/Designer).
- **FR-005**: Admin MUST be able to change name, optional email, role(s) and department; changes
  apply on the user's next page load.
- **FR-006**: Admin MUST be able to disable and enable a user; disabling ends all their sessions.
- **FR-007**: Admin MUST be able to set or reset a staff password. Staff keep the password Admin
  gives them (no forced change at first login); staff cannot change it themselves in this feature.
- **FR-008**: Staff accounts MUST NOT be deleted, only disabled, so history always shows who did
  what.
- **FR-009**: The system MUST refuse any action that would leave zero active Admins (disable or
  role change) with "At least one active Admin is required."
- **FR-010**: Every Administration change MUST record who did it and when (shown in the user's
  detail panel history).

**Customers**

- **FR-011**: Admin MUST see all customers with club name, email, phone, sign-up method (Google /
  password), requests count, status, joined date; searchable by club, email, phone.
- **FR-012**: Admin MUST be able to disable and enable a customer (same effect as staff).

**Categories & fabrics**

- **FR-013**: Admin MUST manage categories: name (unique), active, sort order, default route
  (Printing / Straight to Cutting). Seed: Jersey, Tank Top, Hoodie, Shorts, Tracksuit, Polo,
  Jacket, Compression Shirt, Socks, all with default route Printing for now; Admin can change any
  route later.
- **FR-014**: Inactive categories MUST be hidden from customer choices but remain on existing
  requests.
- **FR-015**: Admin MUST manage fabrics: name (unique), active, sort order. Seed: Dri-fit 140gsm,
  Micro mesh, Light mesh, Heavy Lycra fleece, Polyzone, Fleece 320gsm, Not sure, suggest one.

**Customer information pages (per customer)**

- **FR-016**: Each customer MUST have their own size charts (name, note, file PDF/image ≤ 20 MB, shown/hidden,
  order); a new customer has none.
- **FR-016a**: Each customer MUST have their own specs (patterns): name, note, file (PDF, image, AI, DXF, ZIP,
  ≤ 20 MB), shown/hidden, order; a new customer has none.
- **FR-017**: The customer Sizing specs tab MUST show only that customer's shown size charts and specs as cards
  (name, note, open file) plus the callout "Your size isn't listed? Leave the chart empty on the request and our
  admin will contact you."; with none it shows "Nothing here yet."
- **FR-018**: Each customer MUST have their own price list rows (category, fabric, prices for 1–49, 50–199,
  200+ pieces in Rs, order); the customer Price list tab shows only their rows, or "Prices on request. Message
  the admin." when empty.
- **FR-019**: Each customer MUST have their own Terms & conditions with versions (publish = new version for that
  customer); the customer tab shows their latest version and number, or "Nothing here yet."; requests record the
  customer's version accepted (feature 003).
- **FR-019a**: Admin manages all of the above from Customers → <customer> with tabs Details · Size charts · Specs ·
  Price list · Terms; one customer's data is never visible to another customer.

### Key Entities

- **Staff user**: from feature 001 (name, username, optional email, roles, department, status) (the must-change-password flag stays
  unused).
- **Customer**: from feature 001 (club name, phone, email, status).
- **Category**: name, active, sort order, default route.
- **Fabric**: name, active, sort order.
- **Customer document**: customer, kind (size chart | spec), name, note, file, shown, sort order.
- **Price row**: customer, category, fabric, three band prices, sort order.
- **Terms version**: customer, version number, text, published by, published at.
- **Admin log entry**: who, when, what changed, on which record.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admin can create a working staff account in under 1 minute.
- **SC-002**: A disabled account loses access within one page load (100% in automated tests).
- **SC-003**: In no sequence of actions can the number of active Admins reach zero (automated test).
- **SC-004**: Changes to categories, fabrics, charts, prices and terms are visible to customers on
  their next page load.
- **SC-005**: Non-Admin roles are refused on 100% of Administration pages and actions.

## Assumptions

- Price bands are fixed (1–49, 50–199, 200+); prices in Rs, whole numbers.
- Requests count for customers shows 0 until feature 003 creates requests.
- Size chart files use the cloud settings folder (constitution storage routing: settings → cloud).
- Staff email is optional and used only for contact; login stays by username.
- Admin log keeps entries forever.
