# Tasks: Admin notifications bell (009 part 1)

- [x] T001 Notification text rules + tests `src/lib/domain/notifications.ts`
- [x] T002 Table `notification_read` (user_id, history_id, read_at); migration 0017
- [x] T003 Server signal writer (Firestore REST, service-account JWT, no package) `src/lib/realtime/signal.ts`; call after commits that reach Admin
- [x] T004 Queries + server actions: my notifications, mark read, mark all read
- [x] T005 Staff bell (Admin only): dropdown list, Firestore onSnapshot on `signals/admin` + 60 s fallback, refresh page data on signal
- [x] T006 Inbox opens `?open=CODE`
- [x] T008 Customer bell: rules + tests, audience-aware queries, portal actions, shared `NotificationBell`, per-customer signal (no stage updates)
- [ ] T007 tsc, lint, unit (done: 206 pass); manual check with two browsers (pending)
