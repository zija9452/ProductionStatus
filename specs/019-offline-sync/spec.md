# Feature Specification: Offline sync for staff accounts (AppSheet style)

**Feature Branch**: `019-offline-sync` (work stays on `main`, as for earlier features)
**Created**: 2026-12-02
**Status**: Draft
**Input**: User description: "Offline sync for all staff accounts (not customers), AppSheet style, per OFFLINE_SYNC_PLAN.md section 2b. Goal: when the internet goes, staff (Admin, Incharge, Designer, Checker, Camera, Shipment, Shipment pictures, and the production stages Printing, Transfer, Cutting, Receiving, Stitching, Finishing, Packing) see no internet error. Screens look and work the same, and the UI updates at once (optimistic). Actions wait in an IndexedDB pending list (outbox) and are sent automatically when the internet returns, in order and exactly once (op id). Sync is per account, not per page: one pending list and one local copy per signed-in account. The AppSheet-style Sync button in the top bar shows the pending count, a "Syncing…" state and "Last sync: x ago"; tapping it sends everything now and refreshes all of that account's data. Approach B: every screen reads from the account's local copy (IndexedDB), which is refreshed in the background while online (only changes), so going offline is invisible. Local copy: the account's work page (Admin Inbox, each stage's queue, Incharge Inbox, Checker Inbox, Camera Test prints, Shipments, To photograph, Designer My tasks) keeps ALL items; every other page/tab keeps its first 50 (same order as the screen). Text only, no pictures/files; budget ≤ 5 MB per account and < 200 ms to open a screen from the local copy on the SM-T510 tablet. Security: no encryption; store no secrets (passwords, tokens, prices, customer phones); clear the local copy and outbox on sign-out or when a different user signs in. Conflict rules: accept almost everything. Duplicate or double tap = saved once. A colleague at the same stage already completed it = success with the note "Already completed by <name>" (dynamic, works for 1 or many tablets per stage). An Admin list item (e.g. a machine) removed while offline = accept with the old value. Only two rare real conflicts: (1) Admin added a shortfall to an order at Packing while Packing was offline → the order stays in Packing and the worker gets a calm message; (2) Admin took a test-print order back (TP change accepted, or the customer approved an earlier Rev) while a stage was offline → "both kept": the order stays with Admin, the offline work is saved in the order history with its time, Admin is notified, and the worker sees a calm "Taken back by Admin" in the Sync menu. Keep the current test-print change logic (allowed during production). Phase 1: all staff get the Sync button, pending list, local-copy screens with no error pages, and an offline stage Complete (with the Printing/Transfer/Finishing forms). Later phases add other offline actions one by one (shortfall, fabric use, designer actions), with uploads last. The sync endpoint is a fixed route handler (Server Action IDs change per deploy). No new packages (idb-keyval already installed; hand-written service worker)." Owner (2026-12-02): "best practice ko use krte hue krn he" (build it the best-practice way). *Note: the input's "no new packages / idb-keyval / hand-written service worker" is superseded by plan research R3/R4 (Dexie + Serwist, as the constitution names).*

## Background

The factory's Wi-Fi drops from time to time. Today every staff screen needs the server: when the internet goes, a
page shows an error and a pressed button fails, so workers panic and stop. Google AppSheet (used before) keeps a copy
of the data on the device, lets people keep working, and sends their changes later with a Sync button. Owner
(2026-12-01/02): the same here for every staff account, without AppSheet's slow sync: the screens must look and work
the same with or without internet, and the work done offline must reach the server by itself, once, when the internet
returns. The server stays the final word on every order. Decisions and the code review behind the conflict rules are
in `OFFLINE_SYNC_PLAN.md` section 2b.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A stage worker keeps working when the internet goes (Priority: P1)

The Cutting tablet loses Wi-Fi. The worker sees the same Cutting queue as before, opens an order, presses Complete;
the order leaves the queue at once, as it does online. The Sync button shows "1" waiting. When Wi-Fi returns, the
order moves on to Receiving by itself, once, and the count goes back to 0.

**Why this priority**: It is the owner's main goal ("employees must not panic") and the production floor is where
work stops today.

**Independent Test**: On a stage tablet, switch Wi-Fi off, complete two orders (one with the Printing form on the
Printing account), close and reopen the app, switch Wi-Fi on: both orders are at the next stage once each; history
says when each was done and that it was done offline.

**Acceptance Scenarios**:

1. **Given** a stage account that was online at least once, **When** the internet goes, **Then** its screens keep showing the last data with no error page, and a small "Offline · updated HH:MM" sign shows the age of the data.
2. **Given** a stage account offline, **When** the worker presses Complete (filling the Printing / Transfer / Finishing form where that stage needs it), **Then** the order leaves the list at once and the Sync button's count goes up by 1.
3. **Given** actions waiting, **When** the app is closed and reopened (or the tablet restarts) while still offline, **Then** the actions and the data are still there.
4. **Given** actions waiting, **When** the internet returns, **Then** they are sent by themselves in the order they were done, and each one is applied exactly once.
5. **Given** an order's history after an offline Complete, **When** anyone opens it, **Then** it shows the time the worker pressed Complete and the time it reached the server ("Done offline at 10:32 · synced 11:05").
6. **Given** a worker taps Complete twice quickly, or the same action is sent twice because the connection dropped mid-send, **Then** the order moves once.

---

### User Story 2 - Sync button for every staff account (Priority: P1)

Every staff account (not customers) has an AppSheet-style Sync button in the top bar: it shows how many actions are
waiting, spins with "Syncing…" while working, and its menu shows "Last sync: x ago". Tapping Sync sends everything
waiting and refreshes all of that account's data at once.

**Why this priority**: It is how people see that their work is safe and how they force an update; it is also the
online-only refresh the owner first asked for.

**Independent Test**: As Admin, Designer and a stage account: tap Sync online → "Syncing…" then "Last sync: just now"
and changed data shows; offline with 2 actions waiting → badge "2"; Wi-Fi on → badge clears without tapping.

**Acceptance Scenarios**:

1. **Given** any staff account, **When** it opens any staff page, **Then** the Sync button is in the top bar; a customer account never shows it.
2. **Given** nothing waiting, **When** the user taps Sync online, **Then** all of that account's data is refreshed (not only the open page) and "Last sync" becomes "just now".
3. **Given** actions waiting, **When** the user opens the Sync menu, **Then** it lists them (what, which order, when) with their state: waiting, sending, done, or needs attention.
4. **Given** the user is offline, **When** they tap Sync, **Then** it says calmly "No internet · N waiting, will send by itself" and nothing breaks.
5. **Given** a sync is running, **When** the user taps Sync again, **Then** no second sync starts.

---

### User Story 3 - Every staff screen opens without internet (Priority: P1)

Admin, Incharge, Designer, Checker, Camera, Shipment and Shipment-pictures accounts keep a copy of their work too.
Offline, their screens open and show the last data in the same layout; things that truly need the server say so
calmly in place ("Needs internet") instead of an error page.

**Why this priority**: The owner widened the scope to every staff account; an error page anywhere is the panic the
feature removes.

**Independent Test**: For each staff role, open its pages online once, go offline, open each page again from the menu:
every page shows its last data, no error page; "Load more", search beyond the copy, pictures not seen before and
uploads show "Needs internet".

**Acceptance Scenarios**:

1. **Given** an account's work page (Admin Inbox, each stage's queue, Incharge Inbox, Checker Inbox, Camera Test prints, Shipments, To photograph, Designer My tasks), **When** opened offline, **Then** it shows **all** its items as last seen.
2. **Given** any other page or tab of that account, **When** opened offline, **Then** it shows its **first 50** rows in the same order as online.
3. **Given** an order detail opened offline, **When** the order is in the copy, **Then** its details and history show; pictures are kept only as links: a picture that cannot load shows a calm "No internet connection · picture will show when online" box in its place, and it loads by itself when the internet returns (owner 2026-12-02).
4. **Given** an action not yet available offline (phase 1: everything except the production actions of FR-002), **When** the user tries it offline, **Then** the button says "Needs internet" and nothing is lost or half-saved.
5. **Given** the internet is back, **When** the background refresh finishes, **Then** screens update in place without a page reload and without losing what the user is typing.

---

### User Story 4 - Rare conflicts are handled calmly and nothing is lost (Priority: P2)

While a tablet was offline someone else changed the same order. The server decides: almost always the offline action
is simply accepted; in two rare cases it is not applied, but the work is still recorded and the right people are told.

**Why this priority**: Rare, but if handled wrongly it ships incomplete orders or makes the wrong design.

**Independent Test**: Reproduce each row of the conflict table below with two sessions (one offline) and check the
order's place, its history, the worker's Sync menu and Admin's notifications.

**Acceptance Scenarios**:

1. **Given** a colleague at the same stage already completed the order, **When** the offline Complete arrives, **Then** it counts as done (✅), the order is not moved again, and history notes "Already completed by <name>" with the offline form data kept.
2. **Given** Admin removed a list item (e.g. a machine) the offline form used, **When** the action arrives, **Then** it is accepted with the old value.
3. **Given** Admin added a shortfall to an order at Packing while Packing was offline, **When** Packing's offline Complete arrives, **Then** the order stays in Packing, and the worker sees "Admin added a shortfall · wait for the missing pieces" under "Needs attention".
4. **Given** Admin took a test-print order back (change accepted, or customer approved an earlier Rev) while a stage was offline, **When** that stage's offline Complete arrives, **Then** the order stays where Admin put it, the stage's work is saved in its history with the time ("Printing completed offline at 10:10 · not applied, taken back by Admin"), Admin gets a notification, and the worker sees "Taken back by Admin".
5. **Given** an item under "Needs attention", **When** the worker has read it, **Then** they can dismiss it; it stays in the order's history.

---

### User Story 5 - The device copy stays private and correct (Priority: P2)

Tablets are shared and stay signed in. The copy on the device holds only what that account sees on screen, belongs
to that one account, and is removed when someone else signs in.

**Why this priority**: Security and correctness; a wrong account's actions must never be sent.

**Independent Test**: Sign in as Cutting, go offline, complete one order, sign out → the copy and pending list are
gone (with a warning first if anything was waiting); sign in as another user → nothing of Cutting's is shown or sent.

**Acceptance Scenarios**:

1. **Given** the device copy, **When** inspected, **Then** it holds no passwords, sign-in tokens, prices or customer phone numbers.
2. **Given** actions are waiting, **When** the user taps Sign out, **Then** they are warned "N actions not sent yet" and may Sync first; if they sign out anyway (or online is impossible) the items are dropped and this is said clearly.
3. **Given** a different user signs in on the device, **When** the app starts, **Then** the previous account's copy and pending list are deleted before anything is shown.
4. **Given** the session expired while offline, **When** the internet returns, **Then** nothing is sent, the pending list is kept, and the user sees "Sign in again to send N waiting"; after the same user signs in, sending resumes.

---

### User Story 6 - More actions offline, one by one (Priority: P3, later phases)

After phase 1, the other staff actions join the same pending list one phase at a time, each with its own server check
and the group rule (FR-015a). Owner (2026-12-02): "ye bhi kro" — all of these are in this feature, in this order:
1. **Filing / Mockup Designer**: Submit, ask a confirmation, revision drafts (text parts; files come with uploads).
2. **Checker**: Checked, Send to Incharge.
3. **Incharge**: Assign, Send on; **confirmations**: pass up to Admin, pass down to the designer, ask Admin again.
4. **Admin work actions**: approve / review articles, forward, decide change requests, reopen, deadline change, cancel held part; **confirmations**: answer, ask the customer, record the customer's answer, pass down. A confirmation already moved or answered by someone else meanwhile = counts as done + shown in the bell (accept + notify).
5. **Fabric use** (fetch sizes) and **Shipment** (create / save shipment, dispatch; one shipment = one group).
6. **Chat messages** (staff and to customer): queued, sent in order; never conflict.
7. **Uploads**: photos and files queued on the device (picture size limited) and sent when online; print files to the
   office share go as soon as the office network is reachable.
8. **New order** (Admin): filled offline, shown as "New order · code after sync"; code, customer email and files
   are sent when online (needs 7).

Stays online only (owner 2026-12-02): **Administration settings** (users, passwords, categories, machines, prices).

**Why this priority**: Owner's phasing: phase 1 removes the panic everywhere; each later action is a small, testable
addition.

**Independent Test**: Per added action, the same offline → online test as User Story 1.

**Acceptance Scenarios**:

1. **Given** a new offline action is added, **When** it is used offline and synced, **Then** it follows the same rules: once only, in order, accepted unless one of its listed conflicts applies.

### Edge Cases

- **First use without internet** (never online on this device/account): a calm "Connect once to download your work" screen, not an error.
- **Very old copy** (offline for hours): the "updated HH:MM" sign stays visible; nothing is hidden.
- **Two waiting actions on the same order**: cannot happen in phase 1, because a completed order leaves the list at once; the server would still apply only the first.
- **New orders sent by others while offline** do not appear until the internet returns (by nature).
- **App update while actions are waiting**: they are still sent correctly after the update.
- **Device storage cleared by the system or by hand**: waiting actions are lost; the app asks the device to keep its data and Admin can see per account when it last synced.
- **Server error or slow server** (not a refusal): the action stays waiting and is retried later, waiting a little longer each time; it is never marked failed for a network reason.
- **Order moved by an Admin to an unexpected stage** (not one of the two conflicts): treated as "Needs attention" with a plain reason; nothing is applied.
- **Weak connection that drops mid-send**: the action may arrive twice; it is applied once.
- **Packed / Shipment group rules** (order parts dispatched together) apply at sync time exactly as online.

## Requirements *(mandatory)*

### Functional Requirements

**Scope**
- **FR-001**: Every staff account (Admin, Incharge, Designer, Checker, Camera, Shipment, Shipment pictures, Printing, Transfer, Cutting, Receiving, Stitching, Finishing, Packing) MUST get the offline behaviour; customer accounts MUST NOT.
- **FR-002**: Phase 1 offline actions MUST be every button a production stage has (owner 2026-12-02: "PD has only Complete and Shortfall"): (a) Complete an order, including the Printing, Transfer and Finishing forms; (b) Complete ("next") a shortfall card at the stage, with the same forms; (c) Report a shortfall (pieces, part, reason, whose mistake). Every other action MUST show "Needs internet" while offline (FR-020).
- **FR-002a**: A shortfall reported offline MUST show at once in the stage's Shortfall tab as "New shortfall · code after sync"; its code is given by the server when it syncs.
- **FR-002b**: The same rules as online MUST apply on the device before queueing (e.g. Packing cannot Complete an order that has an open shortfall, including one reported offline), so the worker is never shown something the server will refuse for that reason.

**Local copy (per account)**
- **FR-003**: The system MUST keep one copy of data per signed-in account on the device, covering every screen that account uses.
- **FR-004**: The account's work page MUST keep all its items; every other page or tab MUST keep its first 50 rows in the same order as shown online.
- **FR-004a** (owner 2026-12-02, "in future there will be 1000+ orders"): Admin's device MUST also keep a short **summary of every order** (code, customer name, article, stage, key dates; no prices/phones) so offline search finds any order; it is refreshed with only the orders changed since the last refresh, and orders removed on the server are removed from it. Full details stay limited to FR-004 + orders Admin opened; other results show "Needs internet" when opened.
- **FR-005**: The copy MUST be text only: pictures and files are kept as links, never downloaded for offline (owner 2026-12-02). It MUST stay within 5 MB per account (to be measured; see research R10).
- **FR-005a**: A picture that cannot load (offline, or its link expired) MUST show "No internet connection · picture will show when online" in its place, never a broken image; when the internet returns, the page gets fresh links and the pictures load by themselves.
- **FR-006**: While online, the copy MUST be refreshed in the background (on app open, when the app comes back to the front, on the existing "something changed" signals, and on Sync), fetching only what changed where possible.
- **FR-007**: Online and offline screens MUST look and work the same: online they show live data, offline they show the saved copy with the pending actions applied on top; online changes MUST appear without a page reload.
- **FR-008**: When offline the top bar MUST say "Offline", and the Sync menu MUST show how old the data is ("Last sync: 20 minutes ago (10:20 AM)"); owner 2026-12-02: the time stays inside the menu, not in the top bar.
- **FR-009**: The copy MUST NOT hold passwords, sign-in tokens, prices or customer phone numbers.
- **FR-010**: The copy and the pending list MUST be deleted when the account signs out or a different user signs in on the device.
- **FR-011**: The app MUST ask the device to keep its stored data (not clear it under storage pressure).

**Pending list and sync**
- **FR-012**: An offline action MUST update the screen at once and be added to the account's pending list with a unique id, the account, the order, what the worker saw (its stage) and the time pressed.
- **FR-013**: The pending list MUST survive closing the app and restarting the device.
- **FR-014**: The system MUST send waiting actions by itself when the internet returns, when the app opens or returns to the front, and on a regular interval while any are waiting; and immediately when the user taps Sync.
- **FR-015**: Actions MUST be sent in the order they were done; only one sync may run at a time per device.
- **FR-016**: The server MUST apply each action at most once, using its unique id; a repeat returns the first result.
- **FR-017**: The server MUST run the same checks as the online action (role, stage, forms) and be the final word.
- **FR-018**: A network or server failure MUST leave the action waiting and retry later with a growing wait; only a server refusal moves it to "Needs attention".
- **FR-019**: The sync entry point MUST keep working across app updates (actions saved before an update are still accepted after it).
- **FR-020**: Actions not available offline MUST say "Needs internet" in place; nothing may be half-saved.
- **FR-021**: When the session has expired, sending MUST stop, the list MUST be kept, and the user MUST be asked to sign in again; items MUST only ever be sent for the account that created them.

**Sync button**
- **FR-021a** (owner 2026-12-02 asked how counts work): the badge counts **actions** waiting, one per button press, like AppSheet (shortfall + Complete on #205 = 2). The menu lists them **grouped by order** ("#205 · Shortfall, Complete · waiting"). A network failure never changes the count; the actions just stay waiting. Actions refused by a rule leave the count and show as an amber "1 needs attention" line, with **Send again** and **Remove** (Remove keeps the record in the order history).
- **FR-022**: Every staff account MUST have a Sync button in the top bar showing the number of waiting actions, a "Syncing…" state, and in its menu "Last sync: x ago" and the list of waiting / needs-attention actions.
- **FR-023**: Tapping Sync MUST send all waiting actions and refresh all of the account's data (not only the open page).

- **FR-015a** (owner 2026-12-02): Offline actions on the **same order** (its shortfall reports + its Complete) MUST travel as **one group, all or nothing**: the server applies the whole group together, or none of it. If any part is refused, nothing of the group is applied, the order comes back into the worker's list with the group under "Needs attention" and the reason; the worker fixes or removes the part and sends again. Other orders' actions keep going.
  **General rule (owner 2026-12-02: "isi trha sb me ho")**: this applies to every account and every later phase. A group is everything done offline on one order **and the things hanging on it** (its shortfalls, its confirmations, its articles); for Shipment, a group is one shipment (all the orders in it). Examples: production = shortfall + Complete; Filing Designer = confirmation asked + order submitted; Incharge = assign + send on; Checker = checked + sent to Incharge; Admin = approve / reopen + forward.

**Conflict rules (server)**
- **FR-023a**: Shortfall reported offline: order no longer at the stage → not applied, calm reason; a reason or person removed from the lists meanwhile → accepted with the old value; the same pieces already reported by a colleague → counts as done ("Already reported by <name>"); more pieces than are still free (Packing, after a shipment) → not applied, "Only N pieces are left".
- **FR-023b**: Shortfall card completed offline: same rules as an order Complete (FR-024…028); merged into its order or cancelled by Admin meanwhile → counts as done / calm "Cancelled by Admin".
- **FR-024**: A colleague at the same stage already completed the order → the action counts as done; the order is not moved again; history notes "Already completed by <name>" with the offline form data. Works for any number of devices per stage.
- **FR-025**: A list item used by the offline form (e.g. a machine) removed meanwhile → accepted with the old value.
- **FR-026**: Order at Packing got a shortfall meanwhile → not applied; order stays at Packing; worker told "Admin added a shortfall · wait for the missing pieces".
- **FR-027**: Test-print order taken back by Admin meanwhile → not applied ("both kept"): order stays where Admin put it; the offline work is saved in its history with the time pressed; Admin is notified; worker told "Taken back by Admin".
- **FR-028**: Any other case where the order is no longer where the worker saw it → not applied; plain reason under "Needs attention"; recorded in history.
- **FR-029**: Online behaviour of every existing action, including the test-print change rules, MUST stay as it is today.

**Observability**
- **FR-030**: Each offline-applied action MUST be visible in the order history with the time pressed and the time synced; Admin MUST be able to see per account when it last synced and how many actions were refused.

### Key Entities

- **Local copy**: per account, per page/tab: the rows shown on screen (text fields only) and when they were last refreshed.
- **Pending action**: unique id, account, kind (phase 1: stage Complete), order code, stage seen, form data, note, time pressed, state (waiting / sending / done / needs attention), reason.
- **Applied action record (server)**: the unique id, who, kind, order, result, time pressed, time synced; used to answer repeats with the first result.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With the internet off, 100% of staff pages opened from the menu show data or a calm "Needs internet" note; 0 error pages.
- **SC-002**: A worker can complete an order offline in the same number of taps as online.
- **SC-003**: After the internet returns, waiting actions reach the server within 30 seconds without anyone tapping Sync.
- **SC-004**: In repeat tests (double tap, dropped connection, resend after update), every offline action is applied exactly once: 0 duplicates, 0 lost.
- **SC-005**: A screen opens from the device copy in under 0.2 seconds on the production tablet (Samsung SM-T510).
- **SC-006**: The device copy stays at or under 5 MB per account.
- **SC-007**: Tapping Sync online with nothing waiting finishes in under 3 seconds on the factory Wi-Fi.
- **SC-008**: After sign-out or another user's sign-in, 0 rows of the previous account remain on the device.
- **SC-009**: All existing automated tests still pass (online behaviour unchanged).

## Assumptions

- Each staff device was online at least once after sign-in (to download its copy).
- Tablets keep their 30-day session; Admin signs workers in.
- Local data is protected by the kiosk lock and by storing no secrets; encryption is not used (owner 2026-12-02: the key would sit on the same device).
- "First 50" follows each list's existing order and paging.
- The existing "something changed" signals keep driving instant refresh while online; the regular interval is a fallback.
- Pictures and files are not stored offline (links only). A picture the browser still happens to have from a recent view may show; otherwise the "No internet connection" box shows.
- One tablet per stage today; more later (rules already work for many).

## Out of Scope (phase 1)

- Customer portal offline.
- Offline actions other than the production ones in FR-002: later phases of this feature (User Story 6), one by one.
- Never offline (owner 2026-12-02): Administration settings.
- Working on a device that has never been online for that account.
