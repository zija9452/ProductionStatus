# Project 1: J&S Production Status Portal

Short, simple sentences, so they are easy to say out loud.

---

## 1. The 30-second answer: "Tell me about your project"

> "I built a **production tracking portal** for J&S Sportswear.
> Before this, they tracked orders on AppSheet and WhatsApp. It was hard to know where an order was.
> In my app, a customer sends a mockup request or an order. Then the order moves step by step: design, filing, printing, cutting, stitching, packing, and dispatch.
> At every step, everyone can see **who has the order now**.
> I built it with **Next.js, React, TypeScript and Postgres**. It also works **offline** on factory tablets."

Practise this one until you can say it without reading. Most interviews start here.

---

## 2. The 2-minute walkthrough (follow one order through the app)

1. **Customer:** "The customer logs in and creates a mockup request. They pick products like jersey or shorts, and upload their logo."
2. **Mockup team:** "The admin forwards it to the Mockup Incharge. The incharge assigns a designer. The designer uploads the mockup. The incharge checks it."
3. **Approval:** "The customer approves each article, or asks for changes. Every change is saved as a new revision: Rev 0, Rev 1, and so on."
4. **Order:** "After approval, the customer places an order with sizes and quantities."
5. **Filing:** "The filing team makes the print files. They can also print a test print for the customer to approve."
6. **Production:** "Then the order goes to production. There are stages: Printing, Transfer, Cutting, Stitching, Finishing, Packing."
7. **Shortfalls:** "If a worker makes a mistake, they report a **shortfall**: which size, which part, and whose mistake. It gets remade and joins the order again."
8. **Dispatch:** "At the end, the order is shipped. The admin can track it with the **FedEx API**, and download **PDF and Excel reports**."

---

## 3. The specification (in numbers)

| Area | What to say |
|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript in strict mode, Tailwind CSS |
| **Database** | Neon Postgres with the Drizzle ORM. About **45 tables** and **115 migrations** |
| **Login** | Better Auth. Separate logins for customers and staff, with roles like Admin, Incharge, Designer and Production |
| **Files** | Cloudinary for images and design files |
| **Live updates** | Firebase sends a small "something changed" signal, and the app then refreshes. Cheaper than asking the server every few seconds |
| **Offline** | A PWA (installable web app). Data is saved on the tablet with IndexedDB (Dexie), and a **Sync** button sends it to the server when the internet is back |
| **Reports** | PDF (pdfmake) and Excel (exceljs) reports for pending orders and shipments |
| **Email** | Resend |
| **Validation** | Zod checks every form and server action |
| **Testing** | Vitest with **831 unit tests**, plus Playwright browser tests |
| **Process** | Spec-driven: **18 feature specs**, each with a spec, a plan and a task list, written before the code |
| **Hosting** | Vercel |

---

## 4. Four problem stories (interviewers love these)

Pattern for each story: **Problem → Cause → Fix → Result.**

**Story 1: Offline sync**
> "Factory tablets lose Wi-Fi often. So I made the staff screens work offline. When a worker presses Complete, the action is saved on the tablet. When the internet comes back, it syncs automatically. I also handled conflicts. For example, if a colleague already finished the same step, the app does not do it twice."

**Story 2: Saving database cost**
> "We use Neon's free plan, so every request matters. At first, the app downloaded all pages every 15 minutes. I changed it to ask one small question first: *did anything change?* If not, it downloads nothing. If nobody uses the app for 15 minutes, it sends no background requests at all."

**Story 3: The wrong message order in chat**
> "In the chat, 'Every article is approved' showed **before** the approval itself. Both rows were saved in one database transaction, so they had exactly the same timestamp. I added a tie-break rule: when the times are equal, the system message always comes after the action."

**Story 4: The time zone bug**
> "Vercel's server uses UTC time, but our users are in Pakistan. So the server and the browser showed different times, and React gave a hydration error. I fixed it by always formatting dates in the Asia/Karachi time zone."

---

## 5. Questions and answers

Keep answers short: 3–5 sentences is enough. If they want more, they will ask.

### A. About the project

**Q: What problem does your project solve?**
"The factory tracked orders on AppSheet and WhatsApp. Nobody knew exactly where an order was, and mistakes were lost. My app shows every order's stage, who has it now, and every mistake that needs a redo."

**Q: Who uses it?**
"Customers, the admin, the mockup team, the filing team, and the production staff: printing, cutting, stitching, finishing and packing. Each role sees only its own work."

**Q: How many users, how much data?**
"Around 20 staff accounts, plus the customers. Thousands of orders over time. The database has about 45 tables."
(Give real numbers only if you know them; it is fine to say "around".)

**Q: Walk me through the database design.**
"The main table is the request. A request can be a mockup or an order. A request has articles, like jersey or shorts. Each article has revisions. Orders have sizes and quantities. There is a history table, so every step is recorded: who did what, and when. Shortfalls have their own table, linked to the order."

**Q: How does a request move between teams?**
"Each request has a 'now with' field: which role and which person has it. When someone presses Forward, Approve or Send back, the server checks their role, updates 'now with', and writes a history row. All of this happens in one transaction, so it is never half done."

**Q: Why do you need transactions?**
"If the app updates the order but fails to write the history, the data is wrong. A transaction means all changes succeed together, or none of them happen."

**Q: How does offline mode work?**
"The app is a PWA. Each staff member's pages are saved on the tablet in IndexedDB. If there is no internet, a button like Complete saves the action in a queue on the tablet. When the internet comes back, the queue is sent to one API, /api/sync. The server applies the actions of one order together, all or nothing."

**Q: What if two people do the same thing offline?**
"The server checks the current state first. If a colleague already did that step, the action is marked done, not done twice. If the admin took the order back, the user sees a calm 'needs attention' message, and the admin gets a notification."

**Q: How do live updates work?**
"When data changes, the server writes a small signal to Firebase. The open browsers listen to that signal and refresh only what changed. This is better than polling, where the browser asks the server every few seconds, because it costs fewer database calls."

**Q: How do you store files?**
"Images and design files go to Cloudinary. The database only keeps the file's link and details. Large files are uploaded from the browser directly, with a signed upload, so they do not pass through my server."

**Q: How do you handle errors?**
"Technical errors never show on the screen. The user sees a clear message, or 'Something went wrong' with a reference code. The full error goes to the server log with the same code, so I can find it quickly."

**Q: What would you improve if you had more time?**
"More offline actions, like file uploads. Better automatic browser tests. And moving file storage from Cloudinary to Cloudflare R2 when we need more space, because it is cheaper."

### B. Technical (React / Next.js)

**Q: What is the difference between a Server Component and a Client Component?**
"A Server Component runs on the server. It can read the database directly and sends finished HTML. A Client Component runs in the browser, and is needed for clicks, state and effects. I keep most pages on the server and use client components only for interactive parts."

**Q: What are Server Actions?**
"They are functions that run on the server, but I can call them from a form or a button. I do not need to write a separate API. In my app, every action checks the user's session and role, and validates the input with Zod."

**Q: What is useState and useEffect?**
"useState keeps a value that can change, like an open menu. When it changes, the component re-renders. useEffect runs code after rendering, for example to listen to an event or start a timer, and it can clean up after itself."

**Q: What is a hydration error?**
"The server sends HTML, and React in the browser attaches to it. If the browser renders something different, for example a different time, React shows a hydration error. I had this with time zones and fixed it by using the same time zone on both sides."

**Q: What is React context?**
"A way to pass data to deep components without passing props through every level. I used it to give the share button the list of pictures."

### C. Technical (database, security, general)

**Q: What is an ORM? Why Drizzle?**
"An ORM lets me write database queries in TypeScript instead of raw SQL strings. Drizzle is close to SQL, it is light, and it gives full type safety. It also makes migrations: files that change the database step by step."

**Q: What is a migration?**
"A file that changes the database structure, like adding a column. Migrations run in order, so every database, test or live, has the same structure."

**Q: What is an index?**
"Like the index of a book. It helps the database find rows fast without reading the whole table. I add them on columns I search or filter on often."

**Q: How does login work in your app?**
"I use Better Auth. After login, the user gets a session cookie. On every page and every action, the server reads the session and checks the role. Passwords are hashed, never stored as plain text."

**Q: Authentication vs authorization?**
"Authentication asks: who are you? That is login. Authorization asks: what are you allowed to do? For example, a designer cannot approve an order."

**Q: How do you protect against SQL injection?**
"I never build SQL by joining strings with user input. Drizzle uses parameters, so input is always treated as data, not code."

**Q: How do you use Git?**
"I commit small, clear changes. I check the diff before committing. Before risky changes I make a branch. The project deploys to Vercel from GitHub."

**Q: How do you debug a problem?**
"First I reproduce it. Then I find the cause, not just the symptom. For example, when the 'Main' picture badge kept jumping, I found the code compared two empty values, and empty equals empty. I fixed the comparison and checked the other places that used the same pattern."

---

## 6. Practice this file (5 days)

| Day | Task | Goal |
|---|---|---|
| **1** | Section 1, the 30-second answer. Out loud 10 times, then 5 times without looking. | Say it without reading |
| **2** | Section 2, the walkthrough. Open the real app and explain each screen out loud. | Whole flow in about 2 minutes |
| **3** | Section 4, the 4 stories. Tell each one 3 times in your own words. | Problem → Cause → Fix → Result |
| **4** | Section 5A, project questions. | Answer without long stops |
| **5** | Sections 5B and 5C, technical questions. Explain them as if to a friend who doesn't code. | Simple words for hard ideas |

Then tell Claude: **"interview me about JNS"**.
