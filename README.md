# J&S Sportswear · Production Status Portal

Next.js 16 (App Router) · Tailwind CSS · Neon + Drizzle · Better Auth.
Spec and prototype: `SESSION_HISTORY_AND_SPEC.md`, `prototype/prototype.html`. Features: `specs/`.

## Setup

```powershell
npm install
copy .env.example .env.local   # fill in the values
npm run db:generate
npm run db:migrate
npm run seed:admin -- --username admin --name "Admin"
npm run dev
```

- Customers: http://localhost:3000/login
- Staff: http://localhost:3000/staff/login
- UI blocks (dev only): http://localhost:3000/dev/ui

## Tests

```powershell
npm test           # unit tests (domain rules)
npm run test:e2e   # browser tests, uses the installed Chrome
```
