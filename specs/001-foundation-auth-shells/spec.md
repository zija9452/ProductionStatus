# Feature Specification: Foundation — Accounts, Roles, Departments and App Shells

**Feature Branch**: `001-foundation-auth-shells`
**Created**: 2026-10-20
**Status**: Draft
**Input**: User description: "Foundation of the J&S Production Status Portal: authentication, roles, departments and the two app shells. Use the full feature description in section '2. Feature 001: Foundation' of SPECKIT_COMMANDS.md. Read SESSION_HISTORY_AND_SPEC.md §1, §2, §3 and match the prototype's login screen, customer portal layout and staff app layout."

**Reference**: `SESSION_HISTORY_AND_SPEC.md` §1–§3 and `prototype/prototype.html` (login, customer portal, staff app). The prototype wins on any visual detail, except the demo-only controls this spec removes.

## Clarifications

### Session 2026-10-20

- Q: How do staff log in? → A: Username + password; email optional; only Admin resets staff passwords.
- Q: Can a new customer submit requests right after sign-up? → A: Yes, immediately after sign-up (and email verification for password accounts); no Admin approval; Admin can deactivate.
- Q: Which details are collected at customer sign-up? → A: Club/company name, email, password + required phone/WhatsApp number (owner-approved addition to the prototype form).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Customer creates an account and reaches the portal (Priority: P1)

A club or company visits the portal, creates an account with Google or with club/company name,
email and password, verifies the email (password route only), and lands in the customer portal:
logo, left tab list (Mockup request · Order request · Order status · Price list · Sizing specs ·
Invoices · Terms & conditions) and a notification bell top right. Later visits use "Log in".

**Why this priority**: customers are the source of every request; nothing else works without them.

**Independent Test**: create a new customer by each method, verify, log out, log back in, and see
the portal shell with all seven tabs (tab contents may be placeholders in this feature).

**Acceptance Scenarios**:

1. **Given** a new visitor on the login screen, **When** they choose "Continue with Google" and
   approve, **Then** a customer account is created, they enter Club / company name and Phone /
   WhatsApp once, and land on the portal's first tab.
2. **Given** a new visitor, **When** they enter club/company name, email and password and press
   "Create account", **Then** they are told to verify their email and cannot enter the portal until
   they click the verification link.
3. **Given** a customer who signed up with a password, **When** they later use "Continue with
   Google" with the same email, **Then** they enter the same account (no duplicate customer).
4. **Given** a logged-in customer, **When** they press Logout, **Then** they return to the login
   screen and portal pages are no longer reachable.

---

### User Story 2 - Staff member logs in and sees only their own workspace (Priority: P1)

A staff member with an account created by Admin logs in on the staff login page and lands on the staff app: dark left
sidebar with the J&S logo, their name and role, nav items with counts for their role only, and a
Logout button. Admin's sidebar includes Production with indented stage sub-items (Printing,
Transfer, Cutting, Stitching, Finishing, Packing). Each role lands on its own default page, using
the same nav labels as the prototype.

**Why this priority**: every internal workflow depends on correct role and department access.

**Independent Test**: seed one user per role, log in as each, and confirm the sidebar items,
default page and blocked pages match the role table below.

**Acceptance Scenarios**:

1. **Given** an Admin, **When** they log in, **Then** the sidebar shows Overview, Inbox, Mockups,
   Orders, Shortfalls, With customers, Production (+ six stage sub-items) and Administration, and
   they land on Overview.
2. **Given** a Mockup Incharge, **When** they log in, **Then** they see Waiting for me, Designers,
   All mockup work, and cannot open any order or filing page even by typing its address.
3. **Given** a Filing Incharge, **When** they log in, **Then** they see Waiting for me,
   Shortfalls, Designers, All filing work, and cannot open any mockup page.
4. **Given** a Mockup or Filing Designer, **When** they log in, **Then** they see My tasks
   (+ Shortfall fixes for Filing Designers) and Submitted by me.
5. **Given** a production user (e.g. Cutting), **When** they log in, **Then** they see
   "Cutting queue", Shortfalls and Completed only.
6. **Given** a Filing Incharge who is also a Filing Designer, **When** they switch the sidebar
   role to "Designer", **Then** they see My tasks, Shortfall fixes and Submitted by me, and
   switching back shows the Incharge pages; they never see Mockup pages.
7. **Given** any staff user, **When** they try to open the customer portal or another role's
   page, **Then** access is refused and they are sent to their own default page.

---

### User Story 3 - Shared look and building blocks match the prototype (Priority: P2)

Both shells and all later screens use the prototype's look: J&S theme (orange→yellow gradient,
near-black), dark mode, the prototype fonts, gradient primary buttons, status pills, AppSheet-style
tables (no images, green order codes), right-side detail panel (‹ › ⤢ ✕, Esc closes), filter chips
(All / Mockups / Orders), search box, "● Now with …" status line and toast messages.

**Why this priority**: later features reuse these blocks; building them once keeps every screen
identical to the prototype.

**Independent Test**: a reference page renders each block next to the prototype; a reviewer
confirms they match in light and dark mode and at phone width.

**Acceptance Scenarios**:

1. **Given** the staff app, **When** a table row is clicked, **Then** the detail panel opens on the
   right; ‹ › move to previous/next row, ⤢ expands to full page, ✕ or Esc closes it.
2. **Given** the device is in dark mode, **When** any screen opens, **Then** the dark theme from
   the prototype is used.
3. **Given** a phone-width screen, **When** the staff app opens, **Then** the sidebar collapses to
   a horizontal nav as in the prototype and nothing scrolls sideways.

---

### User Story 4 - First Admin exists from day one (Priority: P2)

The owner can create the first Admin account once, without any sign-up screen for staff, so that
Admin can create everyone else (feature 002).

**Why this priority**: staff cannot sign themselves up; someone must exist to create them.

**Independent Test**: on an empty system, run the one-time setup, log in as that Admin.

**Acceptance Scenarios**:

1. **Given** an empty system, **When** the one-time Admin setup runs, **Then** one Admin account
   exists and can log in.
2. **Given** an Admin already exists, **When** the setup runs again, **Then** no second account is
   created silently and the owner is told an Admin already exists.

### Edge Cases

- A staff member's email is used to "Create account" on the customer login: the system MUST NOT
  create a customer account for a staff email; it tells them to log in instead.
- A customer tries Google with an email that is not verified by Google: no account is linked.
- A user is deactivated while logged in: their next page load or action logs them out and shows
  "Your account is disabled. Contact J&S."
- A user's role or department changes while logged in: the new access applies on their next page
  load; pages of the old role are refused.
- Wrong password 5 times in a row: further attempts for that account are slowed down for 15 minutes.
- Verification link expired or used twice: a clear message and a "Resend verification email" action.
- Forgot password: customers get an email reset link (valid 1 hour); staff are told to ask Admin.
- Two customers with the same club name: allowed (email is the unique identity).
- A Google-only customer tries to log in with a password: they are told to use Google or set a
  password through "Forgot password".
- The demo-only prototype controls (Customer/Internal toggle, "Signed in as (demo)" dropdown,
  "Reset demo" button, fake browser bar, demo names) never appear anywhere.

## Requirements *(mandatory)*

### Functional Requirements

**Accounts & login**

- **FR-001**: Customers MUST be able to create an account with Google, or with club/company name,
  email and password, from a login screen that matches the prototype (logo, "J&S Sportswear"
  brand, Continue with Google, "or", fields, "Create account", "Already have an account? Log in").
  Sign-up fields: Club / company name, Email, Phone / WhatsApp, Password (Phone / WhatsApp is the
  one owner-approved field added to the prototype form).
- **FR-001a**: Customers who sign up with Google MUST complete a one-time "Club / company name +
  Phone / WhatsApp" step before entering the portal. Customers can edit name and phone later.
- **FR-002**: Email/password accounts MUST verify their email before entering the portal.
- **FR-003**: The same email through Google and password MUST resolve to one account.
- **FR-004**: The system MUST allow exactly one account per customer (club/company); team
  accounts are out of scope.
- **FR-004a**: A new customer account MUST be usable immediately (after email verification for
  password accounts); there is no Admin approval step. Admin can deactivate any customer.
- **FR-005**: Staff accounts MUST NOT be self-registered; they are created only by Admin
  (feature 002) or the one-time first-Admin setup.
- **FR-006**: Staff MUST log in from a separate staff login page with username + password (no
  "Create account", no Google, no self-service password reset) with the same J&S look. The customer login page never shows staff
  options; a staff account trying the customer page is sent to the staff login.
- **FR-007**: All users MUST be able to log out. Customers MUST be able to reset a forgotten
  password by email and resend a verification email. Staff passwords are reset only by Admin
  (feature 002); the staff login page shows "Forgot password? Ask your admin."
- **FR-007a**: Staff usernames MUST be unique (case-insensitive); staff email is optional.
- **FR-008**: Repeated failed logins MUST be rate-limited (5 failures → 15-minute slowdown).
- **FR-009**: Deactivated users MUST be unable to log in and MUST lose access on their next
  request.

**Roles & departments**

- **FR-010**: Every account MUST have one role: Customer, Admin, Mockup Incharge, Mockup
  Designer, Filing Incharge, Filing Designer, Printing, Transfer, Cutting, Stitching, Finishing or
  Packing. The only allowed double role is Incharge + Designer of the SAME department
  (Mockup Incharge + Mockup Designer, or Filing Incharge + Filing Designer). No other combination
  is allowed.
- **FR-010a**: A user with the double role MUST see a role switch in the sidebar ("Incharge" /
  "Designer"); the sidebar items, default page and counts follow the selected role, and the
  choice is remembered on that device. Such a user appears in their department's designer list and
  can assign work to themselves.
- **FR-011**: Incharge and Designer roles MUST belong to exactly one department: Mockup or Filing.
- **FR-012**: Access MUST be enforced on the server for every page and action: customers only
  their own data; Mockup staff never see orders, filing work or filing designers; Filing staff
  never see mockups or mockup designers; production users only their stage; Admin sees all.
- **FR-013**: A blocked page MUST redirect the user to their own default page, never show data.

**Shells & navigation**

- **FR-014**: The customer portal shell MUST show the logo, the seven tabs in prototype order and a
  notification bell with unread count.
- **FR-015**: The staff shell MUST show a dark sidebar with logo ("J&S Staff · Production status"),
  the logged-in user's name and role (in place of the prototype's demo dropdown), nav items with
  counts built only from that user's role/department, and Logout.
- **FR-016**: Sidebar items and default page per role MUST be:
  - Admin: Overview (default), Inbox, Mockups, Orders, Shortfalls, With customers, Production with
    sub-items Printing · Transfer · Cutting · Stitching · Finishing · Packing, Administration.
  - Mockup Incharge: Waiting for me (default), Designers, All mockup work.
  - Filing Incharge: Waiting for me (default), Shortfalls, Designers, All filing work.
  - Mockup Designer: My tasks (default), Submitted by me.
  - Filing Designer: My tasks (default), Shortfall fixes, Submitted by me.
  - Production stage user: "<Stage> queue" (default), Shortfalls, Completed.
- **FR-017**: Pages whose content belongs to later features MUST render their prototype heading
  and an empty state, so navigation is complete from day one.
- **FR-018**: The demo-only prototype controls MUST NOT exist (see Edge Cases).

**Shared building blocks**

- **FR-019**: Theme MUST match the prototype tokens in light and dark mode, with the prototype
  fonts.
- **FR-020**: Reusable blocks MUST be provided and match the prototype: primary/secondary/ghost
  buttons, pills, AppSheet-style data table, right detail panel (‹ › ⤢ ✕, Esc), filter chips,
  search box, "● Now with …" status line with colored dot, toast, empty state, page heading with
  eyebrow.
- **FR-021**: Layouts MUST work from phone width to desktop without sideways page scroll.

**Setup**

- **FR-022**: A one-time setup MUST create the first Admin and refuse to create a second silently.
- **FR-023**: PIN login for shared factory devices is OUT of scope here; it ships with offline
  mode (feature 010).

### Key Entities

- **User**: a person who logs in; name, email, verified flag, status (active/disabled), role(s)
  (one, or Incharge + Designer of one department), department (Mockup/Filing, only for
  Incharge/Designer), login methods (customers: email via Google and/or password; staff: unique username +
  password, optional email).
- **Customer**: the club/company behind one customer user; club/company name, contact email,
  phone/WhatsApp (required).
- **Session**: a logged-in browser of a user; ends on logout, expiry or deactivation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new customer can create an account and reach the portal in under 2 minutes
  (Google) or under 4 minutes including email verification.
- **SC-002**: For each of the 12 roles, 100% of other roles' pages are refused in an automated
  access test (no data leak in any direction).
- **SC-003**: A side-by-side review against the prototype finds no differences in labels, order of
  sidebar items, colors or fonts for the login screen and both shells.
- **SC-004**: A deactivated user loses access within one page load.
- **SC-005**: Zero demo-only controls are present in any screen.

## Assumptions

- Admin may have more than one user (several admins allowed).
- Session lifetime: 30 days for customers and staff, renewed daily while used (owner 2026-11-26: production
  departments use tablets that Admin signs in once; was 12 hours for staff).
- Tab and page contents (wizards, lists, actions) are delivered by features 002–009; this feature
  ships headings and empty states only.
- Notification bell shows a count but real notifications arrive in feature 009.
- Customer portal and staff app share one web address; the role decides which shell opens.
- Password rules: at least 8 characters.
- Phone numbers are stored in international format with country code (default +92).
