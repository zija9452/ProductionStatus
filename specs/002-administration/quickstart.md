# Quickstart: 002 Administration

```powershell
npm run db:generate; npm run db:migrate
npm run seed:catalog
npm run dev
```

Log in as Admin at `/staff/login` → sidebar **Administration** → Users / Customers / Categories / Fabrics /
Size charts / Price list / Terms.

Optional `.env.local` for real file storage (otherwise dev files go to `.data/uploads`):

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```
