# Project 2: European Sports (POS + Warehouse System)

Short, strong sentences, so they are easy to say and they sound confident.
Every claim here is true for this project, so you can defend it when they ask follow-up questions.

---

## 1. The 30-second answer: "Tell me about this project"

> "I built a **complete point-of-sale and inventory system** for European Sports, a sportswear business with **two shops and a warehouse**.
> It handles the whole business: **billing, stock, vendors, customers, payments, pricing and reports**.
> The backend is a **Python FastAPI** service on **Google Cloud Run**, and the frontend is **Next.js** on Vercel.
> Each branch has **its own database**, and stock can move between them.
> It is **live**, and the staff use it every day to run the business."

---

## 2. The 2-minute walkthrough (one day in the shop)

1. **Stock in:** "When goods arrive from a vendor, staff enter them as a **batch**. The system adds freight and cartage to each item's cost, and **suggests the selling price** automatically."
2. **Barcodes:** "Then it **prints barcode labels** straight to a Zebra label printer, from the browser."
3. **Selling:** "At the counter, the cashier scans the barcode and makes a **walk-in invoice**. Stock goes down automatically."
4. **Custom orders:** "For team orders, staff make a **quotation**, then a **customer invoice**. The system calculates prices by quantity tier, dye pricing, rush charges and minimum-order charges."
5. **Payments:** "Customers upload **payment proof**, and cashiers record **cash deposits** with bank slips. Managers can share the proof on WhatsApp in one tap."
6. **Between branches:** "If one shop runs out, staff make a **stock transfer** to the other branch."
7. **Reports:** "Managers see live dashboards with charts, sales views, and **Excel and PDF reports**."

---

## 3. The specification (in numbers)

| Area | What to say |
|---|---|
| **Backend** | Python, **FastAPI**, fully **async** (async SQLAlchemy / SQLModel, asyncpg) |
| **Frontend** | **Next.js 16**, React 19, TypeScript, Tailwind CSS, SWR, Chart.js |
| **Database** | **PostgreSQL on Neon**, **one database per branch**, with Alembic migrations |
| **Size** | About **80,000 lines of code** (≈39k Python, ≈42k TypeScript), **38 data models**, **43 API routers**, **20 services**, **30+ dashboard pages** in 3 app areas: shops, warehouse and invoices |
| **Security** | JWT with **refresh-token rotation and revocation**, **role-based access** (Admin, Cashier, Employee), **Argon2** password hashing, **rate limiting**, input sanitisation, **audit log** |
| **Real-time** | **Firestore** signals for live badges, like new shop orders and attendance |
| **Hardware** | Barcode labels in **ZPL**, printed to a Zebra printer through **QZ Tray** |
| **Files** | Cloudinary for product images and payment slips |
| **Documents** | PDF (WeasyPrint) and Excel (openpyxl) reports |
| **Infrastructure** | **Docker**, Docker Compose, **Terraform**, **Google Cloud Run**, Vercel |
| **Observability** | **Structured JSON logs with correlation IDs**, metrics, tracing, alerting, a **query profiler with N+1 detection** (OpenTelemetry, Prometheus, Sentry) |
| **Reliability** | **Retry with back-off** for database connections, security headers, CSRF protection, **gzip compression**, database indexes |
| **External APIs** | Cricket and football APIs for **tournament schedules** (twice a day, plus "Sync now") |
| **Data migration** | Python scripts that **moved all products and stock from the old system** into the new one |

---

## 4. Advanced features (say these with confidence)

These are the parts that make this more than a normal CRUD app:

1. **Multi-branch architecture.** "Each shop has its own database. The API picks the right database for every request. So one branch's data can never mix with the other's."
2. **Landed-cost batch costing.** "Freight, cartage and markup are entered once per batch, and the system spreads them over every item to calculate the true cost and the selling price."
3. **A rule-based pricing engine.** "Prices depend on quantity tiers, dye options, rush orders, kit discounts and team minimum-order charges. The rules are **configurable from the dashboard**, so the business can change prices **without any code change**."
4. **Direct hardware printing.** "The browser sends ZPL commands to a thermal barcode printer through QZ Tray, with no print dialog."
5. **Cost-optimised real-time updates.** See Story 1. It is the best story in this project.
6. **Secure authentication.** "Short-lived access tokens, rotating refresh tokens, revocation on logout, and rate limits on login to stop brute-force attacks."
7. **Audit trail.** "Critical actions are logged: who did what, and when."
8. **Consistency across two databases.** "A database transaction cannot cover two databases. So for shop-to-shop transfers, if the receiving branch fails, I **reverse the sending side in the same request**. For warehouse-to-branch transfers, I mark the invoice **pending**, and only mark it **done** when the branch succeeds; a failure can be **retried**. A transfer is applied in both places, or in neither."
9. **Smart batch barcodes.** "A batch barcode is the product barcode plus the vendor code plus the batch number, like 690001998-001-001. Any scanner, in any branch, finds the product from it, even if that branch has never seen the batch."
10. **Product mirroring.** "When a product is created in one branch, it is **copied to the other branches** with the same barcode and stock zero. So **one label scans in every shop**."
11. **Tournament-driven stock planning.** "The system pulls **upcoming cricket and football tournament dates** from sports APIs, twice a day. The shop sees which tournaments are coming and stocks the matching jerseys early."
12. **DTF print costing.** "For hoodie and jacket logos, the system **lays out every print on a roll** of fixed width, measures the roll length used, and charges it in half-metre steps."
13. **Team-based orders.** "One order can hold several teams. Minimum-order charges are calculated **per team**, across all its categories, with rules for dye pieces."
14. **Shop orders with approval.** "Shops request stock or custom pieces with up to 5 photos. A manager approves or rejects, then tracks it: pending, in production, delivered."
15. **Salesman attendance.** "Check-in and check-out per day, one record per person per day, enforced by a **unique constraint** in the database."

### The full module list (if they ask "what else?")

| Area | Modules |
|---|---|
| **Sales** | Walk-in invoice, quotation, customer invoice, customer orders, duplicate bill, refunds and refund records |
| **Stock** | Stock in, stock adjust, batches, shop-to-shop transfer, stock order, warehouse stock |
| **Catalogue** | Products, brands, categories, customer categories, ideal pricing, rush pricing, DTF pricing, price modifiers |
| **People** | Customers, vendors, salesmen, salesman attendance, users and roles (admin, cashier, employee, order booker) |
| **Money** | Customer payments, payment proofs, cash deposits with bank slips, vendor payments and history, expenses, daily cash |
| **Warehouse** | Its own dashboard, invoices, customers, vendors, batches, payments and sales view |
| **Planning** | Demand list, shop orders and approval, tournaments |
| **Reports** | Live dashboard with charts, sales view, PDF and Excel exports |

---

## 5. Problem stories (Problem → Cause → Fix → Result)

**Story 1: Cutting the cloud bill (your strongest story)**
> "Our Google Cloud Run bill was **unexpectedly high**. I checked Cloud Monitoring and the logs. The server **never scaled down to zero**. It stayed on 24 hours a day.
> The cause was **Server-Sent Events**: every open dashboard kept a connection open, so the server could never sleep.
> I **replaced SSE with Firestore signals**. Now the browser listens to Firestore, not to our server.
> **Result:** the server goes idle between real requests, the timeout warnings stopped, and the badges still update instantly."

**Story 2: Two branches, one codebase**
> "The business opened a second shop. They wanted the data **fully separate**, but the same software.
> I gave each branch **its own database**, and the backend chooses the database from the logged-in user's branch.
> Then I built **stock transfer** between branches: the sending shop's stock goes down, the receiving shop's stock goes up, and both appear in the reports."

**Story 3: Moving from the old system**
> "The old system had thousands of products and stock records. I wrote **Python scripts to extract the data, map it, and import it**, and then **verification scripts** to compare stock, item by item, so nothing was lost."

**Story 4: Pricing rules that change often**
> "The manager changed the pricing rules many times: minimum-order charges, dye rates, kit discounts. Instead of changing code every time, I **moved the rules into settings pages**. Now the manager updates prices themselves."

**Story 5: Keeping two databases consistent**
> "When stock moves from one branch to another, two different databases change. A normal transaction cannot cover both.
> So I designed it carefully: the sending side commits first. If the receiving side fails, the code **reverses the sending side** straight away. For warehouse transfers, the invoice stays **pending** until the branch succeeds, and staff can **retry**.
> **Result:** stock is never lost or counted twice."

**Story 6: One barcode that works everywhere**
> "Each shop has its own database, but customers and staff expect one label to scan in every shop. I built **product mirroring**: a new product is copied to the other branches with the same barcode. Then I designed **batch barcodes** that still contain the product barcode, so a scanner can always find the product, even without the batch."

---

## 6. Questions and answers

### About the project

**Q: What problem does it solve?**
"The business ran on an older system and manual records. Stock was often wrong and pricing was done by hand. Now billing, stock and pricing are automatic, and the owner sees live numbers for both shops and the warehouse."

**Q: Why FastAPI?**
"It is fast, async, and it validates every request with Pydantic. It also generates **OpenAPI documentation** automatically, which made frontend work easier."

**Q: Why async?**
"A POS system has many cashiers at the same time, and most of the work is waiting for the database. With async, one server handles many requests while it waits, so it needs fewer resources."

**Q: Why one database per branch, and not a branch column?**
"The owner wanted the branches **completely separate**: separate data, separate backups, and no risk of mixing. Separate databases give strong isolation. The trade-off is that cross-branch reports need to read two databases, and I handled that in the backend."

**Q: How does authentication work?**
"Login returns a short-lived access token and a refresh token. When the access token expires, the refresh token gets a new one, and the old refresh token is **rotated**, so it cannot be used again. On logout, the tokens are **revoked**. Passwords are hashed with **Argon2**."

**Q: How do you stop someone from guessing passwords?**
"**Rate limiting** on the login endpoint. After too many attempts, the requests are blocked for a while."

**Q: How do you print barcodes from a website?**
"Browsers cannot talk to printers directly. I used **QZ Tray**, a small program on the shop computer. The backend generates **ZPL**, the Zebra printer language, and the browser sends it to QZ Tray, which prints the label."

**Q: How do you deploy?**
"The backend is a **Docker** image on **Google Cloud Run**, so it scales up with traffic and down to zero when idle. The frontend is on **Vercel**. The databases are on **Neon**."

**Q: What is landed cost?**
"The real cost of an item after transport. If a batch costs 100,000 and freight is 5,000, the freight is shared across the items. The system does this automatically and suggests the selling price with the markup."

**Q: How do you keep data consistent across two databases?**
"I can't use one transaction, so I use a **compensating action**: if the second step fails, I undo the first. Where an undo is not safe, I use a **pending status with retry**. This is the same idea as the Saga pattern in microservices."

**Q: How do you find slow queries?**
"I added a **query profiler** that measures query time and detects the **N+1 problem**, where code runs one query per row in a loop. I also added **database indexes** on the columns we search most."

**Q: How do you debug production problems?**
"Logs are **structured JSON**, and every request has a **correlation ID**. So I can follow one request through all its log lines. For the cloud bill problem, I used **Cloud Monitoring metrics** to find the cause."

**Q: What happens if the database connection drops for a moment?**
"Database calls use **retry with back-off**: they wait a little and try again, a few times, before failing. Short network problems don't break the cashier's bill."

**Q: How do you work with external APIs?**
"The tournament sync calls cricket and football APIs twice a day. It only stores schedule dates and **upserts** them, so running it twice doesn't create duplicates. Each source's last run status is saved, so the admin sees if a source failed."

**Q: What would you improve?**
"An **offline mode for walk-in bills**, so the shop can still sell when the internet goes down. I already planned it with a PWA and IndexedDB. I would also add more automated tests."

### Questions about having two projects

**Q: Which project are you most proud of?**
"Both, for different reasons. European Sports taught me **backend, cloud and cost optimisation**. The Production Status portal taught me **complex workflows and offline sync**. Together they cover the full stack, from hardware printing to the cloud."

**Q: You used Python here and TypeScript there. Why?**
"I choose the tool for the job. FastAPI was strong for a large API with many models. For the production portal, Next.js server actions kept everything in one TypeScript codebase. I am comfortable in both."

**Q: Did you use AI?**
"Yes, as a coding assistant. But I made the design decisions with the business owner, I tested in the real shops, and I can explain every part."

---

## 7. Strong words (use them naturally)

These make you sound professional. Use them only where they are true, and they are true for this project.

| Instead of… | Say… |
|---|---|
| "I made" | "I **designed and built**" / "I **architected**" |
| "it's fast" | "it's **async and scalable**" |
| "I fixed the bill" | "I **reduced cloud costs** by **diagnosing** the root cause" |
| "two shops" | "a **multi-branch** system with **isolated databases**" |
| "it calculates price" | "a **configurable pricing engine**" |
| "it's used" | "it's **in production** and used **daily**" |
| "I checked logs" | "I **investigated** with **Cloud Monitoring** and logs" |
| "safe login" | "**token rotation**, **rate limiting** and **role-based access control**" |
| "moved data" | "I **migrated** the legacy data and **verified** it" |
| "undo if it fails" | "a **compensating transaction**" |
| "same product in all shops" | "**product mirroring** across branches" |
| "it tries again" | "**retry with exponential back-off**" |
| "I can follow a request in logs" | "**structured logging with correlation IDs**" |

**A powerful closing line:**
> "In short, I don't just write features. I understand the business, I find the real cause of problems, and I build systems that people use every day."

---

## 8. Practice this file (5 days)

| Day | Task | Goal |
|---|---|---|
| **1** | Sections 1 and 2 out loud, 10 times. Record yourself. | Explain the project without reading |
| **2** | Story 1 (cloud bill). Tell it 5 times in your own words. | Your strongest story, told calmly |
| **3** | Stories 2–6 (two or three today, the rest tomorrow). | Problem → Cause → Fix → Result |
| **4** | Finish the stories. Read section 4 (advanced features) out loud. | Know what makes it special |
| **5** | Section 6, all the questions, especially "Why one database per branch?" | Explain a trade-off |

Then tell Claude: **"interview me about European Sports"**.
