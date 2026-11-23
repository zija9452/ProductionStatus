# Feature 009 (part 1): Admin notifications bell

Owner asks (2026-10-26): "admin me koi notification nhi he, k koi msg aye to dikhe, koi bhi req aye to". Chosen: bell + list, updates instantly (Firestore signal).

## Scope
- Admin (active role Admin) sees a **Notifications** bell at the top of every staff page, with an unread count.
- A notification is every request event that reaches Admin's inbox (history row `to_label = 'Admin'`):
  - New mockup / order request (Submitted)
  - Customer message
  - Customer replied / Customer requested changes
  - Ready for review (Approved by Incharge, mockup and order)
- List: newest first, last 30 days, max 30 rows. Each row: request code, customer, what happened, when; unread rows highlighted.
- Click a row: it becomes read and the Inbox opens with that request's panel (`/app/inbox?open=CODE`).
- "Mark all read".
- Instant: when such an event commits, every open Admin screen refetches the bell, the sidebar counts and the current list without a page reload. Fallback check every 60 s if Firestore is unreachable.

## Customer bell (added 2026-10-26)
- Same bell in the customer portal; only the customer's own requests. Click opens `/portal/<type>/<code>`.
- Events: mockup sent for approval ("Your mockup is ready for approval"), J&S message ("J&S sent you a message"), J&S question, order dispatched.
- **No production stage updates** (owner: production runs on the office server; customers get no stage status). Dispatch note is hidden (staff-only).
- Signal id per customer is opaque: `c_` + HMAC(customer id), so Firestore holds no customer id.

## Out of scope (later parts of 009)
- Email (Resend), other staff roles' bells, Overview tiles, customer order status tab.

## Rules
- Neon is the only source of truth. Notifications are derived from `request_history`; read state per user in `notification_read`.
- Firestore holds only `signals/admin = { ts }`: no data, no user info. Browser can read, only the server writes (service account, Firestore REST). Rules: `signals/*` read true, write false.
- Signal write is best-effort after the DB transaction commits; it never fails the user's action. Missing Firebase env = no signal, bell still works by the 60 s check.
- Notifications caused by the viewer themself are not shown.

## Acceptance
- [ ] Customer submits a mockup → open Admin screen shows bell count +1 within a few seconds, no reload.
- [ ] Customer sends a message → bell +1, row "Customer message"; click opens Inbox with that request selected and the count drops.
- [ ] Mark all read → count 0.
- [ ] Non-admin staff roles see no bell.
- [ ] Admin sends a mockup / message → customer bell +1 instantly; production stage moves never notify the customer.
- [ ] Firebase env removed → actions still succeed; bell updates on the 60 s check.
