# English: Interview Kit for the Production Status Portal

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

## 5. Likely questions, with short answers

**Q: Why Next.js?**
"Next.js puts the server code and the UI in one project. Server actions made forms simple, and Vercel deploys it easily."

**Q: Why Postgres and not MongoDB?**
"Orders, articles, revisions and production stages are connected to each other. That is relational data, so SQL fits it better. Postgres also gives me transactions."

**Q: How do you handle security?**
"Every server action checks the session and the user's role. A customer can only see their own orders. A designer only sees their own tasks. I check this on the server, not only in the UI."

**Q: What was the hardest part?**
"Offline sync. When two people change the same order, you have to decide who wins, and you must never do an action twice."

**Q: How did you test it?**
"I wrote unit tests for the business rules, more than 800 of them, and browser tests with Playwright for the main flows."

**Q: Did you use AI?**
"Yes, I used Claude Code as a coding assistant. But I wrote the specs, made the decisions with the owner, tested everything, and I understand the code."
(Be honest here. They will ask follow-up questions, so be able to explain each story in your own words.)

---

## 6. How to practise

1. **Day 1–2:** Read section 1 out loud 10 times. Record yourself on your phone and listen.
2. **Day 3–4:** Say the 2-minute walkthrough while you look at the real app.
3. **Day 5:** Learn the 4 stories, one a day is fine.
4. **Then:** Ask Claude "interview me": one question at a time, answer in English, get grammar corrections.

**Speaking tips**
- Short sentences: "I built X. It does Y." Better than one long sentence.
- Forgot a word? Say "**let me explain it simply**" and go slowly. That is fine in an interview.
- Say "**I**", not "we", for the parts you built yourself.
