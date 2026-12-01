# FedEx live tracking — plan

Status (2026-12-01): **FedEx tracking built, tested (sandbox + 22 unit tests), not deployed yet. Production keys pending.**

How it works now:
- `src/lib/tracking/`: `types.ts` (our 5 steps), `fedex.ts` (FedEx client, code → step, all FedEx details), `format.ts`
  (times shown as the local time where the scan happened, same on any server), `index.ts` (courier name → tracker,
  10-minute in-memory cache, `trackingPage`).
- Customer: clicks the tracking number on the order page → `/portal/track/SH-…` (own shipments only), Back button.
- Staff (Shipment/Admin): clicks the tracking number in the shipment side panel → Tracking opens in the panel
  (`shipmentTracking` action), with "All FedEx details". No scan history anywhere (owner).
- FedEx is asked only when tracking is opened; nothing is saved in the database (migration 0112 added status columns,
  0113 dropped them again).
- Add UPS/DHL: a file like `fedex.ts` and one line in `TRACKERS`.
- Tests: `tests/unit/tracking.test.ts`.

## Pending (in order)

- [x] Put the sandbox keys in `.env.local`
- [x] Build tracking with sandbox keys
- [x] Test against the sandbox (token, track, save, cache all OK)
- [ ] Company agrees → their admin creates the production project, gives only API Key + Secret
- [ ] Swap to production keys, `FEDEX_ENV=production`

---

## 1. What is done on developer.fedex.com

| Step | Choice made |
|---|---|
| Login | Own fedex.com login (the company didn't share its account) |
| Why API access | Ship, track and manage **my own** shipments (not integrator/provider) |
| Product | **Basic Integrated Visibility** (formerly Track API), the free one |
| Not chosen | Advanced Integrated Visibility (both: **paid**, monthly fee), and all others |
| Test account | Country **Pakistan** → FedEx gave a sandbox test account **740980114** |
| Terms | License agreement ✅, "I am not a vendor…" ✅ (internal tool, not resold) |
| Test URL | `https://apis-sandbox.fedex.com` |
| Production | **Disabled**, not requested yet. Don't click "Request Production Keys" until the company agrees |

## 2. Keys (never in code, never in chat)

Add to `.env.local` (and the names, empty, to `.env.example`):

```
FEDEX_API_KEY=
FEDEX_SECRET_KEY=
FEDEX_ACCOUNT_NUMBER=740980114
FEDEX_ENV=sandbox            # sandbox | production
```

- Secret Key: on the project page, click the eye icon to show it.
- The sandbox API Key was pasted in chat once. That's low risk (test key, no secret), but you can regenerate it on the portal if you want to be safe.
- Production keys are different keys. Replace both when going live.

## 3. How the FedEx API works (simple)

1. **Get a token** (like a gate pass, valid about 1 hour):
   `POST {base}/oauth/token`, form body `grant_type=client_credentials&client_id=<API key>&client_secret=<Secret key>`
   → `access_token`, `expires_in`.
2. **Track**: `POST {base}/track/v1/trackingnumbers`, header `Authorization: Bearer <token>`, body:
   ```json
   { "includeDetailedScans": true,
     "trackingInfo": [ { "trackingNumberInfo": { "trackingNumber": "123..." } } ] }
   ```
   One call can carry several numbers (limit per the docs, about 30).
3. `{base}` = `https://apis-sandbox.fedex.com` (sandbox) or `https://apis.fedex.com` (production).

> These paths and fields are from memory. **Check them against the Basic Integrated Visibility docs before coding.**
> The product has quotas and rate limits (see FedEx "Quotas and Rate Limits Guide").

## 4. What the app has today

- A shipment saves `courier` (text, from the Couriers list) and `trackingNo`. See `src/lib/db/schema/shipment.ts`.
- Shipments are saved in `src/app/(staff)/app/shipment-actions.ts` (`saveShipment`).
- The customer sees `date · pieces · courier · Tracking <no>` in `src/components/requests/Dispatches.tsx`.
- No live status yet. The login panel (`src/components/auth/AuthFrame.tsx`) correctly says "tracking number", not "live tracking".

## 5. Build plan (for implementation)

1. **FedEx client** `src/lib/couriers/fedex.ts` (server only): reads env, gets and caches the token until it expires, `track(numbers[])` → simple result `{ trackingNo, status, statusText, lastEvent, lastPlace, lastAt, deliveredAt, eta }`.
2. **Save the last status** on the shipment (new columns or a small `shipment_tracking` table: status, last event, checked at, delivered at). Migration with Drizzle.
3. **When to ask FedEx** (to stay under the rate limits):
   - only shipments whose courier is FedEx and that aren't delivered yet,
   - and that weren't checked in the last ~1–2 hours (cache),
   - stop checking once delivered.
4. **Show it**: in `Dispatches.tsx`, next to the tracking number, show the status ("In transit · Lahore · 30 Nov") and a link to fedex.com tracking.
5. **Errors**: if FedEx is down, the keys are missing or the number isn't found, show the tracking number as today and log the error. Never break the page.
6. **Turn off by env**: no `FEDEX_API_KEY` → feature off, app works as today.

### Questions to decide before coding
- How do we know a shipment is FedEx? Match the courier name ("FedEx"), or add a "carrier type" to the Couriers list (cleaner, and ready for DHL/TCS later)?
- Refresh: only when someone opens the order, or also a background job (e.g. every few hours)?
- Who sees it: customer portal only, or staff too?

### Acceptance checks
- [ ] Sandbox mock number shows a status on the order page
- [ ] Wrong/unknown number → tracking number still shown, no crash
- [ ] Keys removed → page works as before
- [ ] Delivered shipment isn't sent to FedEx again
- [ ] Opening the page twice within the cache time → only one FedEx call
