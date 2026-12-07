# Project 4: AI Apparel Order Generator

This is your **AI project**, and right now interviewers ask about AI more than anything else. It is also your most **technically deep** project: AI, cloud, a local agent, and automation of Adobe Illustrator.

---

## 1. The 30-second answer: "Tell me about this project"

> "In a sportswear company, designers get **one jersey mockup** and an **Excel sheet** with every player's name, number and size.
> Then they copy the design by hand for every player, onto every pattern piece (front, back, sleeves, collar), for every size, and export hundreds of print files. It is slow, and mistakes are easy.
> I built an **AI-powered order generator** that does this automatically.
> An **AI agent** reads the order sheet and makes a **production plan**, and then a local program drives **Adobe Illustrator** to build every piece and export the print-ready files."

---

## 2. The 2-minute walkthrough (one order, start to finish)

1. **Upload:** "The designer opens the website and attaches three things: the **Excel order sheet**, the **pattern file** and the **mockup file**. They tick options, like full-button jersey or hoodie."
2. **AI planning (cloud):** "Only the Excel and the options go to the cloud, about **200 KB**. An **AI agent**, Gemini through the **OpenAI Agents SDK**, turns the sheet into a **structured production plan**: which piece, which size, which name and number, and how many copies."
3. **Checking the plan:** "Then my own code **checks and corrects the plan with fixed rules**: sleeve type, logos, accessories, and removing duplicate pieces. The AI coordinates, but the important decisions are rule-based."
4. **Rendering (designer's PC):** "The plan goes to a **local agent** on the designer's own computer. The large design files, about **139 MB**, **never leave the PC**. The agent drives **Illustrator**, which places the design on every pattern piece, adds names and numbers, and matches the design across the seams."
5. **Live progress:** "The website shows **live progress** while it works."
6. **Download:** "At the end, the designer downloads a **ZIP** with the Illustrator files and a **300 DPI JPG for every piece**, organised by size."

---

## 3. The specification (in numbers)

| Area | What to say |
|---|---|
| **Architecture** | **Three parts**: website on **Vercel**, planning API on **Google Cloud Run**, and a **local agent** on each designer's PC |
| **AI** | **OpenAI Agents SDK** with **Gemini** (through its OpenAI-compatible endpoint), **structured output** with a Pydantic schema |
| **Backend** | Python, **FastAPI**, pandas and openpyxl for Excel, Docker |
| **Frontend** | **Next.js 16**, React 19, TypeScript |
| **Automation** | Python controls Illustrator through **Windows COM** (pywin32), and runs a large **ExtendScript (JSX)** engine inside Illustrator |
| **Size** | About **20,000 lines** of Python and JSX (the Illustrator engine alone is **13,000+ lines**), plus about **6,400 lines** of TypeScript |
| **Live updates** | **Server-Sent Events** for job progress |
| **Reliability** | **Rotation across several API keys** when one runs out of quota, a single-job lock, chunked rendering with **resume**, crash-safe status reads |
| **Security** | Cloud API key with constant-time compare; local agent with a **pairing token**, loopback-only, **Host header check** against DNS rebinding, locked CORS, path traversal protection |
| **Delivery** | A **one-click installer** that installs Python itself, plus **automatic, hash-verified updates** of the Illustrator script |
| **Output** | 300 DPI CMYK print files, matched across seams to **0.5 mm** |

---

## 4. The advanced parts (say these with confidence)

1. **AI as the coordinator, not the renderer.** "The language model understands the messy Excel sheet and makes a plan. But drawing must be **exact**, so the drawing is done by **deterministic code**, not by AI. AI is good at understanding, and code is good at precision."
2. **Structured output.** "The agent must return JSON that matches a **Pydantic schema**: size groups, parts, quantities and text replacements. So the rest of the system can trust the format."
3. **Guardrails after the AI.** "I don't let the model guess the important things. For example, it never decides long versus short sleeves, or adds logos. My code sets those from the Excel columns and the user's checkboxes **after** the plan is made. The prompt also forbids inventing colours."
4. **Hybrid cloud and local architecture.** "Only small data goes to the cloud. The heavy files stay on the designer's PC, where Illustrator is. That is **faster, cheaper and more private**."
5. **A secure local agent.** "A website talking to a program on your own computer is a security risk. So the agent only listens on **localhost**, needs a **pairing token**, **checks the Host header** to stop DNS-rebinding attacks, and only accepts requests from our website."
6. **Geometry: seam matching.** "When a jersey is sewn, the design must continue across the seams, from the sleeve into the body, and from the front to the back. The Illustrator engine **measures the seam positions** and aligns the design, then checks it to within half a millimetre."
7. **Auto-updates that can't break a job.** "When I change the Illustrator script, every designer gets it automatically before their next job. It is **hash-verified**, swapped **atomically**, the old version is kept as a backup, and it never updates in the middle of a job."
8. **Large jobs.** "Big orders are rendered in **chunks**, so one file doesn't get too big, and a stopped job can **resume** where it stopped."

---

## 5. Problem stories (Problem → Cause → Fix → Result)

**Story 1: Keeping the AI reliable (your best AI story)**
> "At first, the AI made the whole plan, and sometimes it was wrong. For example, it chose the wrong sleeve type, or invented colour values.
> I realised the model should only do what it is good at: **understanding** the sheet.
> So I wrote **strict rules in the prompt**, forced **structured JSON output**, and moved every exact decision, like sleeves, logos and accessories, into **normal code that runs after the AI**.
> **Result:** the plans became predictable, and when something is wrong, I can find it in code, not in a prompt."

**Story 2: The 139 MB problem, choosing the architecture**
> "The first version ran everything on one computer. To share it with all designers, the obvious idea was to upload everything to the cloud. But the design files are about **139 MB per job**, and **Illustrator can't run on a cloud server**.
> So I **split the system**: the website and the AI planning in the cloud, and a **local agent** on each designer's PC that does the rendering.
> **Result:** only about 200 KB goes to the cloud, the private design files never leave the office, and the cloud cost stays tiny."

**Story 3: The slow export, finding the real cause**
> "One job took **two hours**, while a similar job took **14 minutes**. Everyone assumed my code was slow.
> I measured it: same DPI, even smaller panels, but **five times slower per megapixel**. I compared the two mockup files byte by byte, and checked the machine.
> The cause was not the code: it was an **11-year-old Illustrator version** with a **known export bug** that Adobe fixed in a later version, plus a PC with almost **no free memory**, and a mockup full of heavy image masks.
> **Result:** we didn't waste time rewriting working code, and we knew exactly what to upgrade."

**Story 4: Free-tier limits**
> "The AI ran on free-tier API keys, and when the daily quota ran out, the designers were blocked.
> I added **automatic key rotation**: if one key fails because of quota, the system tries the next one, and remembers which key worked. If all are used up, the designer sees a clear message, never a technical error."

**Story 5: Security that failed in one day**
> "I first locked the website to the office's IP addresses. It **broke the next morning**, because the office internet changed its public IP.
> I learned that **IP addresses are not identity**. So I planned a move to **Google sign-in** instead."
(It's fine to say it's planned. Interviewers like it when you learn from a failure.)

---

## 6. Questions and answers

**Q: Why use AI here at all? Couldn't you just parse Excel?**
"Every customer's sheet is a little different: different column names, extra notes, special instructions in plain words. Fixed parsing breaks on these. The AI understands the **intent**, and then my code applies exact rules."

**Q: What is an AI agent?**
"A language model with **instructions**, a **goal**, and often **tools**. It doesn't just answer a question. It takes an input, reasons about it, and produces a structured result that the next step can use. In my project, the agent's output is the production plan."

**Q: Why the OpenAI Agents SDK with Gemini?**
"The SDK gives a clean structure: agents, instructions, structured output and runners. Gemini offers an **OpenAI-compatible endpoint**, so I could use the SDK with a fast, low-cost Gemini model."

**Q: How do you stop the AI from making things up?**
"Three ways. **Clear rules** in the instructions, like never inventing colour values. **Structured output** with a schema. And **deterministic post-processing**: my code fixes or overrides the fields where a guess would be dangerous."

**Q: How much does the AI cost?**
"The planning step is small, one call per order. With a light model, I estimated around **20 to 80 dollars a month at 1,000 plans a day**."

**Q: How does Python control Illustrator?**
"Through **Windows COM**, using pywin32. Python opens Illustrator, then runs a large **ExtendScript** file inside it. The script does the actual work: it places designs, replaces names and numbers, matches seams, and exports files."

**Q: Why Server-Sent Events for progress?**
"Progress goes in one direction only, from the server to the browser. SSE is simpler than WebSockets for that, and the browser reconnects by itself."

**Q: How is the local agent secured?**
"It only listens on **127.0.0.1**, so nothing on the network can reach it. Every request needs a **pairing token**, compared in **constant time** to prevent timing attacks. It **checks the Host header**, which blocks **DNS-rebinding** attacks, and CORS only allows our website."

**Q: What is DNS rebinding?**
"A trick where a malicious website makes your browser think its domain is 127.0.0.1, so it can talk to programs on your own computer. Checking the Host header stops it."

**Q: How do designers install it?**
"They right-click one script and choose 'Run with PowerShell'. It installs Python if needed, installs the packages, and sets the agent to **start at login**. No command line knowledge is needed."

**Q: How did you test it?**
"Mostly with **real orders**. I also wrote many **probe and comparison scripts**, for example to compare my exported JPGs against manual exports, find seam lines, and check colours."

**Q: What is not finished yet?**
"Google sign-in for the website, and a known bug where a plain sleeve can get too many copies in the plan. I have **diagnosed and reproduced** it, and documented the fix."
(Being honest about open issues sounds professional.)

---

## 7. Strong words

| Instead of… | Say… |
|---|---|
| "I used AI" | "I built an **LLM-powered agent** with **structured outputs**" |
| "AI makes a plan, code draws" | "**AI for orchestration, deterministic code for rendering**" |
| "I fix the AI's answer" | "**deterministic post-processing** and **guardrails**" |
| "part cloud, part PC" | "a **hybrid cloud / edge architecture**" |
| "it talks to Illustrator" | "**desktop automation** via **COM** and **ExtendScript**" |
| "it updates itself" | "**self-updating**, with **hash verification** and **atomic swaps**" |
| "tries another key" | "**API key failover**" |
| "it was slow because of the PC" | "I **profiled** it and found the **root cause** was outside the code" |

---

## 8. Practice this file (4 days)

| Day | Task | Goal |
|---|---|---|
| **1** | Sections 1 and 2 out loud, 10 times. Record yourself. | Explain the whole flow simply |
| **2** | Story 1 (reliable AI) and Story 2 (architecture). | Your two strongest AI answers |
| **3** | Stories 3–5, then section 4, "the advanced parts". | Show depth |
| **4** | Section 6, all the questions. Practise "What is an AI agent?" until it is easy. | Answer AI questions calmly |

Then tell Claude: **"interview me about the AI Apparel project"**.
