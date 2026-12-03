# Quickstart: try offline sync (019)

## Setup
```bash
npm install            # adds dexie, @serwist/next, @serwist/cli, serwist, esbuild (dev)
npm run db:migrate     # 0114_offline_op
npm run build && npm start   # the service worker is built after next build; use a production build to test offline
```
Dev mode keeps the service worker off (`SerwistProvider disable` in development) so hot reload is not cached.

## Manual check (Chrome desktop, then the SM-T510 tablet)
1. Sign in as a stage account (e.g. Cutting). Open the queue once. Sync menu shows "Last sync: just now".
2. DevTools → Network → **Offline** (tablet: Wi-Fi off).
3. Reload the page → same queue, small "Offline · updated HH:MM" sign, no error page.
4. Open another menu page (Completed) → shows its rows.
5. Open an order → details show → **Complete** → order leaves the list, Sync badge "1".
6. Close the tab / restart tablet, reopen → still "1", order still hidden.
7. Back **Online** → within 30 s badge clears; order is at the next stage; its history says
   `Done offline at … · synced …`.
8. Double check exactly-once: repeat step 5 with DevTools "Slow 3G" and kill the network mid-send → order moved once.

## Conflict checks (two browsers: A = stage tablet offline, B = Admin online)
- Colleague: two Cutting sessions; A offline completes #X; B completes #X online; A online → ✅ "Already completed by …".
- Packing + shortfall: A = Packing offline completes #Y; B (Admin) creates a shortfall on #Y; A online →
  "Admin added a shortfall · wait for the missing pieces", #Y still at Packing.
- Taken back: A = Printing offline completes test-print #Z; B accepts a TP change on #Z; A online →
  "Taken back by Admin", #Z with Admin, history has the offline note, Admin's bell rings.

## Automated
```bash
npm test               # vitest: lib/domain/outbox.ts, syncOutcome, backoff, sync route
npm run test:e2e       # playwright: context.setOffline(true) flows above
```
