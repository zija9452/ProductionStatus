# Contracts: 001 Foundation

## Pages (routes)

| Path | Access | Purpose |
|---|---|---|
| `/login` | public | Customer login / sign-up (prototype login screen + Phone / WhatsApp) |
| `/verify-email` | public | "Check your email", resend verification |
| `/reset-password` | public | Customer forgot/reset password |
| `/complete-profile` | customer, no profile yet | Club / company name + Phone / WhatsApp |
| `/staff/login` | public | Staff username + password, "Forgot password? Ask your admin." |
| `/portal/[tab]` | customer | tab ∈ mockup, order, status, price, sizing, invoices, terms |
| `/app/[...page]` | staff | Staff shell; pages per role below |
| `/app/office-folder` | staff (incharge, designer, admin) | Connect office folder spike (R10) |
| `/dev/ui` | development only | Building-block reference page |

Staff pages (`/app/...`), from `navFor(role, department)`:

| Role | Pages (first = default) |
|---|---|
| admin | overview, inbox, mockups, orders, shortfalls, with-customers, production, production/printing … production/packing, administration |
| incharge (mockup) | queue, designers, all |
| incharge (filing) | queue, shortfalls, designers, all |
| designer (mockup) | tasks, submitted |
| designer (filing) | tasks, shortfall-fixes, submitted |
| printing … packing | queue, shortfalls, completed |

Any other `/app` or `/portal` path for the active role → redirect to that role's default page.

## Better Auth endpoints (`/api/auth/*`)

| Endpoint | Used by | Rules |
|---|---|---|
| `POST sign-up/email` {name(clubName), email, password, phone} | customer | refuses staff emails; creates customer row; sends verification |
| `POST sign-in/email` | customer | refuses kind=staff; requires verified email |
| `GET sign-in/social?provider=google` | customer | never links/creates staff |
| `POST sign-in/username` | staff | only kind=staff, status=active |
| `POST sign-out` | all | |
| `POST send-verification-email`, `GET verify-email` | customer | |
| `POST request-password-reset`, `POST reset-password` | customer | link valid 1 hour |

Rate limit: sign-in endpoints 5 failures / 15 min per account + IP → 429 with friendly message.

## Server Actions

| Action | Input (zod) | Auth | Result |
|---|---|---|---|
| `completeProfile` | {clubName 2–120, phone E.164} | customer without profile | creates customer row → `/portal/mockup` |
| `switchActiveRole` | {role: incharge \| designer} | user with double role | sets `jns_active_role` cookie → that role's default page |

## Server guards (`src/lib/auth/guards.ts`)

- `requireUser()` → active user + session or redirect to the right login.
- `requireCustomer()` → user + customer row (else `/complete-profile`), verified email.
- `requireStaff(roles?: Role[], department?: Department)` → checks active role ∈ roles and
  department; else redirect to default page (pages) or throw `Forbidden` (actions).

## CLI

- `npm run seed:admin -- --username <u> --name <n>` → creates first Admin; exits 1 with
  "An admin already exists" if one exists.
