# Phase 2: Real Technical Interview Questions

Files 00–04 teach you to **explain your projects**. This file is the **next step**: the general technical questions interviewers ask every full-stack developer, whatever their projects are.

**Under every answer there is a 📌 line: where you used it in your own projects, and why.** Say the definition first, then the 📌 line. That is what makes your answer different from everyone else's.

**How to answer any technical question:**
1. **Define it** in one sentence.
2. **Give an example**, from your projects if you can.
3. **Say when you'd use it** (or not).

Example: "What is an index?" → "An index helps the database find rows fast, like the index of a book. In my POS system, I indexed barcode and date columns because we search them all the time. But indexes slow down writes a little, so I don't add them everywhere."

---

## 1. JavaScript

**Q: `var`, `let` and `const`, what is the difference?**
"`var` is function-scoped and old; avoid it. `let` and `const` are block-scoped. `const` can't be reassigned, but a `const` object can still be changed inside. I use `const` by default, and `let` only when the value changes."

📌 **In my project:** In the J&S portal, the linter rejects `var`, and almost everything is `const`. I use `let` only for counters or values that change in a loop.

**Q: `==` vs `===`?**
"`==` converts types before comparing, so `'5' == 5` is true. `===` compares value and type, so it's false. I always use `===`."

📌 **In my project:** In the J&S portal, a bug taught me why exact comparison matters: the "Main picture" badge compared two values that were both `undefined`, and `undefined === undefined` is true. So I now check that a value exists before comparing.

**Q: What is a closure?**
"A function that remembers the variables from where it was created, even after that outer function has finished. For example, a counter function that keeps its own count."

📌 **In my project:** In the J&S portal, my `useShare()` hook returns a `share()` function that remembers the photo cache and the busy state. That is a closure.

**Q: What is the event loop?**
"JavaScript runs one thing at a time. Slow work like network calls happens in the background, and when it finishes, its callback waits in a queue. The event loop runs the next callback when the main code is free. That's why JavaScript doesn't freeze while waiting."

📌 **In my project:** In the J&S portal, the share button had to open the share menu **in the same click**, so I download the photos **before** the click and keep them ready. If the code waits for a download first, the browser no longer sees it as the user's click and blocks it.

**Q: Promises and async/await?**
"A Promise is a value that will arrive later: it succeeds or fails. `async/await` is a cleaner way to write Promise code, so it reads top to bottom. I wrap it in `try/catch` to handle errors."

📌 **In my project:** Everywhere. In the J&S portal, server actions are `async` functions. In European Sports and AI Apparel, all FastAPI routes and database calls are `async`.

**Q: `Promise.all` vs `Promise.allSettled`?**
"`Promise.all` runs tasks in parallel and fails as soon as one fails. `allSettled` waits for all of them and tells you which succeeded and which failed."

📌 **In my project:** In the J&S portal, when sharing several photos, I download them in parallel with `Promise.all`, and if one fails, I show a clear message instead of sharing half of them.

**Q: What is `this`?**
"It's the object that called the function. Arrow functions don't have their own `this`; they use the one from outside."

📌 **In my project:** I write mostly functions and React hooks, so I rarely need `this`. Arrow functions avoid the common `this` mistakes.

**Q: `null` vs `undefined`?**
"`undefined` means a value was never set. `null` means someone set it to 'empty' on purpose."

📌 **In my project:** In the J&S portal's database, an empty optional field is `NULL`. In TypeScript, an optional value is `undefined`. The `Main picture` bug came from mixing up "not set" values.

**Q: What are `map`, `filter` and `reduce`?**
"`map` changes every item and returns a new array. `filter` keeps only the items that pass a test. `reduce` combines everything into one value, like a total."

📌 **In my project:** In the J&S portal, `filter` keeps only the pictures that have a URL before sharing, `map` turns rows into table cells, and `reduce` adds up quantities for the order totals.

**Q: Shallow copy vs deep copy?**
"A shallow copy, like `{...obj}`, copies only the top level, so nested objects are still shared. A deep copy, like `structuredClone(obj)`, copies everything."

📌 **In my project:** In React I always create a **new** array or object instead of changing the old one, for example `[...saved, ...moves]` in the J&S portal's chat sort. That is a shallow copy, and it's enough because I don't change the items inside.

**Q: What are debounce and throttle?**
"Debounce waits until the user stops, for example search after they stop typing. Throttle runs at most once per time period, for example on scroll."

📌 **In my project:** I'd use debounce on the search boxes in the J&S portal and European Sports, so the search runs when the user stops typing, not on every key. The same idea is in my offline sync: wait a moment for the internet to be stable, then sync.

---

## 2. TypeScript

**Q: Why TypeScript?**
"It catches mistakes before the code runs, like a wrong field name or a missing value. It also makes the editor's autocomplete much better. All my newer projects use strict mode."

📌 **In my project:** The J&S portal is TypeScript in **strict mode**, and so are the frontends of European Sports and AI Apparel. When I change a database column, the compiler shows me every place I must update.

**Q: `interface` vs `type`?**
"Both describe the shape of an object. `interface` can be extended and merged. `type` can also describe unions, like `'admin' | 'customer'`. I mostly use `type`."

📌 **In my project:** In the J&S portal, I use `type`, for example `type SharePhoto = { url: string; name: string }`, and union types for roles and statuses.

**Q: What are generics?**
"Types with a parameter, so one function works with many types but stays type-safe. For example, `function first<T>(list: T[]): T`."

📌 **In my project:** Drizzle and Zod in the J&S portal are full of generics: a Zod schema gives me the exact TypeScript type of a form, without writing it twice.

**Q: `any` vs `unknown`?**
"`any` turns type checking off. `unknown` means 'I don't know yet', and you must check it before you use it. `unknown` is safer."

📌 **In my project:** In the J&S portal, data from outside, like the offline sync requests, comes in as `unknown` and is checked with **Zod** before I use it.

**Q: What are utility types?**
"Built-in helpers like `Partial<T>` (all fields optional), `Pick<T, 'a'>` (only some fields), `Omit<T, 'a'>` (all except some) and `Record<K, V>`."

📌 **In my project:** In the J&S portal, I use `Pick` and `Omit` to build smaller types from the database row types, for example a list row that needs only a few fields.

---

## 3. React

**Q: What is the virtual DOM?**
"React keeps a copy of the screen in memory. When state changes, it compares the new copy with the old one, and updates only the parts of the real page that changed."

📌 **In my project:** This is why React is fast enough for the J&S portal's long order lists: when one order changes, only its row is updated on the page.

**Q: Props vs state?**
"Props come from the parent and are read-only. State belongs to the component and can change. When state changes, the component re-renders."

📌 **In my project:** In the J&S portal, the Share button gets the photos as **props**, and keeps its own **state**: whether it's busy.

**Q: Why do lists need a `key`?**
"So React knows which item is which when the list changes. Use a stable ID, not the array index, or React can mix up items when you add or remove one."

📌 **In my project:** In the J&S portal, every row, chat message and picture uses its database ID as the key, never the index, because messages are added and removed live.

**Q: Explain `useEffect` and its dependency array.**
"`useEffect` runs code after rendering. With `[]` it runs once; with `[id]` it runs when `id` changes. The function it returns is the cleanup, for example to remove a listener."

📌 **In my project:** In the J&S portal, an effect listens for Firebase change signals and refreshes the data, and its cleanup removes the listener when the page closes.

**Q: `useMemo` vs `useCallback`?**
"`useMemo` remembers a calculated **value**. `useCallback` remembers a **function**. Both are for performance, so I only use them when there's a real cost."

📌 **In my project:** In the J&S portal, I use `useMemo` to filter and search big order lists, so the search doesn't run again on every render.

**Q: What is `useRef`?**
"A box that keeps a value between renders without causing a re-render. Also used to reach a DOM element, like focusing an input."

📌 **In my project:** In the J&S portal, the Share button uses a ref with an IntersectionObserver, to start downloading photos as soon as the button scrolls into view.

**Q: What is prop drilling, and how do you avoid it?**
"Passing props through many levels that don't need them. You can avoid it with **context**, or a state library, or by restructuring components."

📌 **In my project:** In the J&S portal, the answer buttons are deep inside the revision card, but they need the card's pictures for Share. Instead of passing props through 4 levels, I used a **React context**, `SharePhotos`.

**Q: Controlled vs uncontrolled inputs?**
"Controlled: React state holds the value. Uncontrolled: the DOM holds it, and you read it when needed, for example with form data."

📌 **In my project:** The J&S portal's order forms are controlled, because the totals update while you type. Simple forms use form data with server actions.

**Q: How do you make a React app faster?**
"Avoid unnecessary re-renders, split big components, lazy-load heavy parts, paginate long lists, and measure first with the React DevTools profiler."

📌 **In my project:** In the J&S portal: pages show the first 50 rows, heavy work runs on the server, photos are downloaded early for sharing, and lists are memoised.

**Q: What are custom hooks?**
"My own functions that use hooks, to reuse logic. For example, in my portal, `useShare()` handles sharing photos, and both a button and a menu use it."

📌 **In my project:** In the J&S portal, `useShare()` contains all the sharing logic, and both the Share button and the chat menu use it.

---

## 4. Next.js

**Q: SSR, SSG and CSR?**
"**SSR**: the page is built on the server for each request, so it's always fresh. **SSG**: built once at build time, so it's very fast. **CSR**: built in the browser with JavaScript. Next.js lets me choose per page."

📌 **In my project:** The J&S portal mostly uses **server rendering**, because order data must be fresh and private. The Folder Sorter UI is a **static export**, because it's served from inside a `.exe`.

**Q: App Router vs Pages Router?**
"The App Router is the newer one: folders become routes, there are nested layouts, and components are Server Components by default. All my newer projects use it."

📌 **In my project:** The J&S portal uses the App Router, with route groups for customers, staff and auth, and a shared layout for each.

**Q: What is middleware / proxy in Next.js?**
"Code that runs before a request reaches the page. I've used it to check login and to redirect."

📌 **In my project:** In the J&S portal, `proxy.ts` checks the session and sends logged-out users to the login page. In AI Apparel, a proxy first limited the site to office IPs.

**Q: How does caching work in Next.js?**
"Next.js can cache data and pages, and you invalidate them with `revalidatePath` or `revalidateTag` after data changes. After a server action, I revalidate the pages that show that data."

📌 **In my project:** In the J&S portal, after an action like Approve, I revalidate the pages that show that order. I once had a bug where a cached page kept the menu open after logout, so logout now does a full page reload.

**Q: How do you handle environment variables?**
"Secrets stay on the server in `.env` files and are never committed. Only variables starting with `NEXT_PUBLIC_` reach the browser, so I never put secrets there."

📌 **In my project:** In all my projects, keys like the database URL, Cloudinary and Gemini keys are in `.env` files that are never committed. In AI Apparel, the Gemini keys stay in the cloud, never on the designers' PCs.

---

## 5. Node.js and APIs

**Q: What is REST?**
"A style of API where URLs are resources, like `/orders/5`, and HTTP methods are actions: GET reads, POST creates, PUT or PATCH updates, DELETE removes."

📌 **In my project:** European Sports' backend is a REST API: `/products`, `/customers`, `/invoices`, with GET, POST, PUT and DELETE. AI Apparel's local agent is also REST: `POST /jobs`, `GET /jobs/{id}`.

**Q: PUT vs PATCH?**
"PUT replaces the whole object. PATCH changes only the fields you send."

📌 **In my project:** In European Sports, updating a product's price only sends that field, which is PATCH-style.

**Q: Important HTTP status codes?**
"200 OK, 201 Created, 400 bad input, 401 not logged in, 403 logged in but not allowed, 404 not found, 409 conflict, 429 too many requests, 500 server error, 503 service unavailable."

📌 **In my project:** In AI Apparel's agent: **409** when a job is already running, **507** when the disk is almost full, **421** for a wrong Host header, and **503** when all AI keys are out of quota.

**Q: What is idempotency?**
"Doing the same request twice has the same result as doing it once. Very important for retries. In my offline sync, each action has an ID, so sending it twice never applies it twice."

📌 **In my project:** In the J&S portal's offline sync, a tablet may send the same action twice after a bad connection. Each action has its own ID, and the server applies it **only once**. In Folder Sorter, Undo can safely run again after a crash.

**Q: REST vs GraphQL?**
"REST has many fixed endpoints. GraphQL has one endpoint where the client asks for exactly the fields it needs. REST is simpler. GraphQL helps when many different screens need different data."

📌 **In my project:** All my projects use REST or Next.js server actions, because each screen's data is clear and simple. I would consider GraphQL for a public API with many different clients.

**Q: What is CORS?**
"A browser rule: a page can only call another domain's API if that API allows it. The server says which origins are allowed. In my AI project, the local agent only allows our website."

📌 **In my project:** In AI Apparel, the local agent on the designer's PC allows requests **only from our website**. Any other site is blocked.

**Q: How do you handle errors in an API?**
"Validate input first and return a clear 400. Catch unexpected errors, log the details with a reference ID, and send the user a simple message, never the stack trace."

📌 **In my project:** In the J&S portal, every server action is wrapped: the user sees a clear message or "Something went wrong (Ref: XXXXX)", and the full error goes to the log with the same Ref. In AI Apparel, the designer never sees AI or Gemini errors, only a simple message.

**Q: What is rate limiting?**
"Limiting how many requests one user or IP can make in a time window. It stops abuse and brute-force login attempts. I used it on the login API in my POS system."

📌 **In my project:** In European Sports, the login endpoint is rate-limited to stop password guessing.

**Q: WebSockets vs SSE vs polling?**
"Polling asks again and again, which is simple but wasteful. SSE: the server pushes updates one way. WebSockets: both sides talk freely, like chat. I used SSE for job progress, and Firestore signals instead of SSE when SSE kept our server awake."

📌 **In my project:** In AI Apparel, I use **SSE** for the job progress bar. In European Sports, SSE kept the cloud server awake and raised the bill, so I moved to **Firestore** signals. In the J&S portal, Firebase signals replaced timer-based polling.

---

## 6. Python and FastAPI

**Q: Why FastAPI?**
"It's fast, it supports async, it validates requests with Pydantic, and it writes the API documentation automatically."

📌 **In my project:** I used FastAPI three times: European Sports' backend, AI Apparel's cloud API and local agent, and Folder Sorter's local server.

**Q: What is Pydantic?**
"A library that validates data with Python type hints. If a request has the wrong type or a missing field, FastAPI returns a clear error automatically."

📌 **In my project:** In AI Apparel, the AI's output must match a Pydantic model, `GlobalGenerationPlan`, so the rest of the code can trust it. In European Sports, every request is validated with SQLModel, which is built on Pydantic.

**Q: async in Python?**
"`async def` functions can pause while waiting, for example for the database, so the server handles other requests meanwhile. It helps with I/O-bound work, not heavy CPU work."

📌 **In my project:** European Sports' backend is fully async with asyncpg, because many cashiers make bills at the same time and most of the time is spent waiting for the database.

**Q: What is dependency injection in FastAPI?**
"With `Depends()`, FastAPI gives a route what it needs, like the database session or the current user. It keeps routes clean and makes testing easier."

📌 **In my project:** In European Sports, routes get the database session for the right branch and the current user through `Depends()`, and role checks like `require_role(["admin"])` work the same way.

**Q: List vs tuple vs dict vs set?**
"A list is ordered and can change. A tuple is ordered and can't change. A dict maps keys to values. A set holds unique items with fast lookup."

📌 **In my project:** In Folder Sorter, a **dict** maps customer spellings to one name (`BIG KID`, `Big kid` → `Big Kid`), and a **set** holds the junk file names to skip.

**Q: What is a virtual environment?**
"A separate folder of packages for each project, so projects don't break each other. I use `uv` for it."

📌 **In my project:** Folder Sorter and AI Apparel use `uv`, so each project has its own packages, locked in `uv.lock`.

---

## 7. Databases and SQL

**Q: SQL vs NoSQL?**
"SQL databases have tables, fixed structure, relations and transactions, which suits orders and payments. NoSQL, like MongoDB or Firestore, has flexible documents and scales easily. I use Postgres for business data, and Firestore only for small live signals."

📌 **In my project:** All my business data is in **Postgres**: orders, stock and payments need relations and transactions. I use **Firestore / Firebase** only for small "something changed" signals.

**Q: What is a primary key and a foreign key?**
"A primary key uniquely identifies a row. A foreign key points to a row in another table, like `order.customer_id` pointing to a customer."

📌 **In my project:** In European Sports, every table has a UUID primary key, and for example `shop_orders.created_by` is a foreign key to `users`.

**Q: Types of JOIN?**
"INNER JOIN: only rows that match in both tables. LEFT JOIN: all rows from the left table, plus matches if any. RIGHT JOIN is the opposite. FULL JOIN: everything from both."

📌 **In my project:** In the J&S portal, orders are joined with customers and articles. For a pending-shipment report, a LEFT JOIN keeps orders that have no shipment yet.

**Q: WHERE vs HAVING?**
"WHERE filters rows before grouping. HAVING filters groups after `GROUP BY`, for example customers with more than 5 orders."

📌 **In my project:** For example, in European Sports' sales reports: WHERE picks a date range, GROUP BY groups by product, and HAVING would keep only products that sold more than a certain amount.

**Q: What is normalisation?**
"Organising tables so each fact is stored once, to avoid duplicate and conflicting data. Sometimes I denormalise a little for speed, like keeping a total on the order."

📌 **In my project:** In the J&S portal, customers, requests, articles and revisions are separate tables. But for flexible data, like a demand's up-to-5 pictures in European Sports, I used a JSONB column.

**Q: What is a transaction? What is ACID?**
"A group of changes that all succeed or all fail. ACID: **Atomic** (all or nothing), **Consistent** (rules always hold), **Isolated** (transactions don't see each other's half-done work), **Durable** (once saved, it stays saved)."

📌 **In my project:** In the J&S portal, an approval and its history line are saved in one transaction. In European Sports, a transfer between **two** databases can't be one transaction, so I **undo the first step** if the second fails.

**Q: What is an index, and what's the cost?**
"It makes reads fast, like a book index. The cost: extra storage, and slightly slower inserts and updates."

📌 **In my project:** In European Sports, I added indexes on the columns we search most, like barcode and dates. Unique constraints are indexes too: one attendance record per salesman per day.

**Q: What is the N+1 query problem?**
"Loading a list with one query, then running one more query for each item. 100 orders become 101 queries. The fix is a JOIN or one batched query. In my POS system I added a detector for it."

📌 **In my project:** In European Sports, I added a query profiler that detects N+1 patterns. In the J&S portal, all lists load in one call instead of one call per row.

**Q: How do you find a slow query?**
"Use `EXPLAIN ANALYZE` in Postgres to see the plan. If it's scanning the whole table, I usually add an index or rewrite the query."

📌 **In my project:** In European Sports, the query profiler logs slow queries. In the J&S portal, I check the page timing first, then the query.

**Q: What is a migration?**
"A versioned file that changes the database structure step by step, so every environment has the same schema."

📌 **In my project:** The J&S portal has **115 Drizzle migrations**. European Sports uses Alembic plus scripts that run on **both** branch databases.

**Q: Write SQL: the top 5 customers by total spending.**
```sql
SELECT c.name, SUM(o.total) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY spent DESC
LIMIT 5;
```

📌 **In my project:** This is the kind of query behind European Sports' sales reports and dashboard.

**Q: Write SQL: customers with no orders.**
```sql
SELECT c.*
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

📌 **In my project:** Useful for finding customers to follow up, or, in the J&S portal, approved mockups that never became an order.

---

## 8. Security

**Q: Authentication vs authorisation?**
"Authentication asks **who are you** (login). Authorisation asks **what are you allowed to do** (roles and permissions)."

📌 **In my project:** In the J&S portal, Better Auth does the login. Then every server action checks the role: a customer sees only their own orders, and a designer only their own tasks.

**Q: Session cookies vs JWT?**
"A session cookie holds an ID, and the server looks up the session, so it's easy to revoke. A JWT holds the user's data, signed, so the server doesn't need to look it up, but revoking it is harder. That's why I used short-lived JWTs with refresh-token rotation in my POS system."

📌 **In my project:** I've used both. The J&S portal uses **session cookies** (Better Auth). European Sports uses **JWT with refresh-token rotation and revocation**.

**Q: How should passwords be stored?**
"Never in plain text. Hash them with a slow algorithm made for passwords, like **Argon2** or **bcrypt**, with a salt."

📌 **In my project:** European Sports hashes passwords with **Argon2**. Better Auth in the J&S portal hashes them too.

**Q: What is SQL injection?**
"When user input is joined into a SQL string, so an attacker can run their own SQL. The fix is parameterised queries or an ORM."

📌 **In my project:** Drizzle (in the J&S portal) and SQLAlchemy (in European Sports) use parameters, so user input can never run as SQL.

**Q: What is XSS?**
"Cross-site scripting: an attacker gets their script to run on your page, for example through a comment. React escapes text by default; I also sanitise any HTML input."

📌 **In my project:** European Sports has an input sanitiser for text fields, and React escapes text in all my frontends.

**Q: What is CSRF?**
"A malicious site makes your browser send a request to another site where you are logged in. Protection: SameSite cookies and CSRF tokens."

📌 **In my project:** European Sports' backend has CSRF protection and security headers in a middleware. Next.js server actions in the J&S portal check the request's origin.

**Q: HTTPS, why?**
"It encrypts traffic between the browser and the server, so nobody in the middle can read or change it. Some features, like the share API, only work on HTTPS."

📌 **In my project:** All my sites run on HTTPS (Vercel, Cloud Run). The J&S portal's Share button only works on HTTPS.

---

## 9. Git

**Q: merge vs rebase?**
"Merge joins two branches and keeps the history as it happened, with a merge commit. Rebase moves your commits on top of the other branch, so the history is a straight line. I never rebase a branch others are using."

📌 **In my project:** I work mostly alone on these projects, so I use simple merges. In a team, I'd follow the team's rule.

**Q: How do you fix a merge conflict?**
"Open the conflicted files, decide which change to keep (or combine both), remove the markers, test, then commit."

📌 **In my project:** When two changes touch the same lines, I read both, keep what each one needs, and run the tests before committing.

**Q: What is a pull request?**
"A request to merge your branch, where teammates review the code before it goes into main."

📌 **In my project:** I mostly worked alone, so I reviewed my own diff before each commit. In a team, pull requests are where I'd expect my code to be reviewed.

**Q: How do you undo a bad commit?**
"If it's already pushed, use `git revert`, which adds a new commit that undoes it, so history stays safe. `git reset` is only for local commits nobody else has."

📌 **In my project:** In the J&S portal, when a library update broke the live reports, I went back to the working version, pinned it, and added a test.

---

## 10. System design basics

**Q: How would you design a URL shortener / an order system / a chat app?**
Use this order every time:
1. **Ask questions:** how many users? What is most important: speed, cost, or reliability?
2. **Main parts:** client, API, database, file storage, cache.
3. **Data model:** the main tables.
4. **Main flows:** what happens when a user does the main action.
5. **Scale:** caching, indexes, queues, more servers.
6. **Trade-offs:** say what you chose and why.

📌 **In my project:** For "an order system", I can describe the J&S portal: customer portal, staff app, Postgres, file storage, roles and a history table.

**Q: What is caching? Where would you cache?**
"Keeping a copy of data that's slow to get, so the next read is fast. In the browser, on a CDN, in Redis, or in memory. The hard part is **invalidation**: knowing when the copy is old."

📌 **In my project:** In European Sports, I used Redis for caching. In the J&S portal, each tablet keeps a copy of its pages for offline use, and it only downloads again when the server says something changed.

**Q: Horizontal vs vertical scaling?**
"Vertical: a bigger server. Horizontal: more servers behind a load balancer. Cloud Run scales horizontally by itself, and down to zero when idle."

📌 **In my project:** European Sports and AI Apparel run on **Cloud Run**, which adds instances under load and scales to **zero** when idle.

**Q: What is a queue, and why use one?**
"A list of jobs that workers take one by one. It handles slow work in the background, like rendering files or sending emails, so the user doesn't wait."

📌 **In my project:** In the J&S portal, offline actions wait in a queue on the tablet until the internet returns. In AI Apparel, render jobs run one at a time with a job lock.

**Q: How do you make a system reliable?**
"Retries with back-off, idempotent actions, timeouts, health checks, logs and alerts, and backups. And being able to roll back a bad deploy."

📌 **In my project:** European Sports: retry with back-off, structured logs, alerts. J&S portal: offline sync. Folder Sorter: a move log, so Undo works after a crash.

**Q: Monolith vs microservices?**
"A monolith is one app, simple to build and deploy, which is right for small teams. Microservices split it into small services that scale separately, but they're harder to run. I'd start with a monolith."

📌 **In my project:** The J&S portal is one Next.js app, a monolith, which is right for its size. AI Apparel is split into three parts, but only because Illustrator must run on the designer's PC.

---

## 11. AI and LLMs (very common now)

**Q: What is an LLM?**
"A large language model: a model trained on a lot of text to predict the next word. That lets it understand and write language."

📌 **In my project:** In AI Apparel, I use **Gemini** as the LLM, through the OpenAI Agents SDK.

**Q: What is a token?**
"A small piece of text, around 3–4 characters. Models are priced and limited by tokens."

📌 **In my project:** In AI Apparel, I estimated the AI cost from token prices: about $20–80 a month for 1,000 plans a day.

**Q: What is a prompt? What makes a good prompt?**
"The instructions you give the model. A good prompt is clear and specific, gives examples, says what **not** to do, and defines the output format."

📌 **In my project:** In AI Apparel, the prompt has numbered **critical rules**, for example "never invent colour values" and "never add or remove leading zeros from numbers", plus a worked example.

**Q: What is RAG?**
"Retrieval-Augmented Generation: first find relevant documents, for example with a vector search, then give them to the model with the question, so it answers from real data instead of memory."

📌 **In my project:** I haven't built RAG yet. My AI project gives the model the whole order sheet directly, because the data is small.

**Q: What are embeddings?**
"A list of numbers that represents the meaning of a text. Texts with similar meaning get similar numbers, so you can search by meaning."

📌 **In my project:** I haven't needed them yet. I'd use them for search by meaning, for example finding similar past orders.

**Q: What is hallucination, and how do you reduce it?**
"When the model says something confidently that isn't true. You reduce it with clear instructions, structured output, giving it real data (RAG), and checking the result with code. That's what I did in my AI project."

📌 **In my project:** In AI Apparel: strict rules in the prompt, a Pydantic **structured output**, and code that **overrides** the risky fields (sleeve type, logos) after the AI answers.

**Q: What is an agent? What is tool calling?**
"An agent is a model with a goal, instructions and **tools**: functions it can call, like searching or saving. The model decides which tool to call, the code runs it, and the result goes back to the model."

📌 **In my project:** In AI Apparel, the `Apparel Orchestrator Agent` turns the Excel sheet into a production plan. I deliberately gave it **no tools** that change files: code does that.

**Q: What is temperature?**
"It controls randomness. Low temperature gives stable, predictable answers. High gives more creative ones. For business data, I keep it low."

📌 **In my project:** In AI Apparel, the plan must be the same every time, so I want predictable answers, and the rules after the AI make the result stable.

---

## 12. Coding round (practise on paper or on screen)

They may give you a small problem. **Talk while you think**, because they want to hear how you think.

Steps:
1. Repeat the problem in your own words.
2. Ask about edge cases: empty input? duplicates? very large input?
3. Explain a simple solution first, then improve it.
4. Write the code, then test it with an example.

Practise these common ones (JavaScript or Python):
- Reverse a string. Check if a word is a **palindrome**.
- Find the **largest number** in an array, and the second largest.
- **Remove duplicates** from an array.
- Count how many times each word appears (use an object or dict).
- **Two Sum:** find two numbers that add up to a target (use a map: O(n)).
- **FizzBuzz.**
- Check if two words are **anagrams**.
- Flatten a nested array.
- Write a **debounce** function.
- Group a list of orders by customer.

**Big-O in one line each:**
- O(1): the same time for any size (looking up a key in a map).
- O(n): one loop over the data.
- O(n²): a loop inside a loop. Try to avoid it for big data.
- O(log n): halving every step (binary search).

---

## 13. Practice plan for this file (10 days, after the first 15)

| Day | Sections | Goal |
|---|---|---|
| **16** | 1 (JavaScript) | Say every answer out loud, then explain one with an example |
| **17** | 2 (TypeScript) and 3 (React), first half | Same |
| **18** | 3 (React), second half, and 4 (Next.js) | Connect each answer to your projects |
| **19** | 5 (Node and APIs) | Same |
| **20** | 6 (Python) and 7 (SQL). Write the two queries by hand. | Write SQL without help |
| **21** | 8 (Security) and 9 (Git) | Short, clear definitions |
| **22** | 10 (System design). Design an "order system" out loud for 10 minutes. | Use the 6-step order |
| **23** | 11 (AI and LLMs) | Answer AI questions calmly |
| **24** | 12 (Coding): solve 5 problems out loud, talking while you write | Think out loud |
| **25** | **Mock technical interview:** tell Claude "**technical interview**". | Mixed questions, no notes |

**Rule:** for each answer, **define it, give an example, say when to use it**. If you can connect it to one of your projects, the interviewer will remember you.
