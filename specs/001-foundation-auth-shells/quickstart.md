# Quickstart: 001 Foundation

## Prerequisites

- Node.js LTS (npm included)
- Neon project (copy the pooled connection string)
- Google OAuth client (Google Cloud Console → Credentials → OAuth client ID, Web);
  redirect URI `http://localhost:3000/api/auth/callback/google` (+ the Vercel URL later)
- Resend API key (verified sending domain, or the Resend test sender while developing)

## Environment (`.env.local`)

```env
DATABASE_URL=postgres://...neon.tech/neondb?sslmode=require
BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
RESEND_API_KEY=...
EMAIL_FROM="J&S Sportswear <portal@yourdomain>"
```

## Run

```powershell
npm install
npm run db:migrate
npm run seed:admin -- --username admin --name "Admin"
npm run dev
```

- Customer: http://localhost:3000/login
- Staff: http://localhost:3000/staff/login
- UI blocks (dev only): http://localhost:3000/dev/ui

## Tests

```powershell
npm test        # Vitest: lib/domain (roles, nav, access matrix, phone)
npm run test:e2e    # Playwright: sign-up, login, role access
```

## Office folder check (on an office laptop, Chrome/Edge)

1. Create folder `\\srv-1\F\JNS Portal`.
2. Log in as staff → open `/app/office-folder` → "Connect office folder" → pick
   `\\srv-1\F\JNS Portal` (type the path in the picker's address bar).
3. Expect "Connected · test file written and read".
4. If the picker refuses the network path: map it as a drive
   (`net use J: "\\srv-1\F\JNS Portal" /persistent:yes`) and pick `J:\` instead. Record the result
   in research.md R10.
