# Project 3: Folder Sorter (Windows desktop tool)

A small project, but a **very good interview story**. It shows problem-solving, careful design and safety thinking.

**Important:** the folder is called "folder_sorting_agent", but the tool **does not use AI**. Do not call it an "AI agent" in the interview. Call it a **"file organisation tool"**. Choosing *not* to use AI is one of its best stories (Story 1).

---

## 1. The 30-second answer: "Tell me about this project"

> "Our design team had **years of work spread across hard disks and a file server**, and every designer saved files their own way.
> One 12-terabyte disk alone had **34,000 files and 470 gigabytes** of design files.
> I built a **Windows desktop tool** that scans a disk, works out the **customer and the date** of every project, and moves everything into one clean layout: **Year, Customer, Month**.
> It **never deletes anything**, a person checks the plan in **Excel** before anything moves, and **every move can be undone**."

---

## 2. The 2-minute walkthrough (how a person uses it)

1. **Open:** "You double-click one `.exe` file. There is nothing to install. A page opens in the browser, and a small icon sits next to the clock."
2. **Choose:** "You pick a drive, a folder, or a network share like `\\srv-1`."
3. **Scan:** "The scan **only reads** the disk. It decides what every folder is: a customer, a project, or 'other' work like fonts and practice files. It takes about **45 seconds for 31,000 files**."
4. **Review in Excel:** "It creates an **Excel plan**. Rows with no customer are **yellow**. Anyone in the office can fix a customer, a year or a month in Excel. No technical skill is needed."
5. **Sort:** "Then you press Sort. Everything moves exactly as the Excel plan says. On the same drive, a move is just a rename, so **470 GB moves in seconds** and needs no free space."
6. **Finish or undo:** "You check the result. Then you either **Finish**, which removes old folders that are now empty, or **Undo**, which puts everything back."

---

## 3. The specification (in numbers)

| Area | What to say |
|---|---|
| **Backend** | **Python 3.12**, **FastAPI** as a local API, **openpyxl** for the Excel plan |
| **Frontend** | **Next.js 16** as a static export, Tailwind CSS |
| **Desktop app** | **PyInstaller**: one `.exe` with Python, the server and the UI inside. **Tray icon** with pystray, single instance, optional "Start with Windows" |
| **Tools** | **uv** for Python packages, npm for the UI, pytest for tests |
| **Security** | Listens only on **127.0.0.1**, so nobody on the network can reach it. **No data leaves the computer** |
| **Configuration** | New customer spellings and categories go in `settings.json`, **without changing code** |
| **Size** | Small and focused: about **1,600 lines of Python** and **1,200 lines of TypeScript** |
| **Results** | **31,581 files** scanned, **2,098 projects** found, **~45 seconds**, **79% of customers found automatically** |

---

## 4. The clever parts (say these with confidence)

1. **Projects are never split.** "A project folder moves as one piece, so a design file never gets separated from its fonts and mockups."
2. **Customer detection without AI.** "It reads `Customer` folders, **merges different spellings** (`BIG KID`, `Big kid`, `Big Kid Sunga` all become `Big Kid`), finds the customer in the **project name**, and **matches projects with the same name** in other designers' folders."
3. **The right date.** "The 'created' date is useless, because copying a file resets it. The date inside design files is also wrong, because 'Save As' from an old template keeps the old date. So I date a project by the **newest modified file** inside it. And if a folder is named like `02-08-2024`, that date wins, so a font from 1998 can't pull a project back in time."
4. **Human in the loop.** "The machine proposes, a person approves in Excel, then the machine acts."
5. **Crash-safe undo.** "Every move is written to a **log immediately**, one by one. So even if the PC shuts down halfway, Undo can still put everything back."
6. **Never deletes.** "Duplicates are kept. Same names get `(1)`, `(2)`. The only removal is empty folders, and only when the user asks."
7. **Real-world details.** "It supports **network paths**, **paths longer than 260 characters**, and it skips junk like `Thumbs.db`, Office lock files and **hidden folders a USB virus had created** on one of the drives."

---

## 5. Problem stories (Problem → Cause → Fix → Result)

**Story 1: Why I decided NOT to use AI (your best story here)**
> "At first I thought about sending folder names to an AI model to guess the missing customers.
> Then I looked at the folders with no customer, like `PINE O MINE - NEW MOCK`. **The name doesn't contain the answer.** A model would only guess.
> And a **wrong guess is harder to spot than an empty cell**.
> So I used **clear rules plus a human check in Excel**. It is more reliable, it is free, and **company data never leaves the computer**.
> **Result:** 79% of customers were found automatically, and people filled in the rest with confidence."

Why it impresses: it shows **judgement**. Anyone can add AI. Knowing **when not to** is a senior skill.

**Story 2: Dates that lie**
> "My first idea was to use the file's created date. But it was wrong for almost everything, because copying files resets it. The date inside design files was also wrong, because designers start from old templates.
> I tested different dates on real folders, and chose the **newest modified date** inside each project, with a rule that a **date in the folder name wins**."

**Story 3: Making it safe to run on company data**
> "This tool moves years of company work. One bug could lose a customer's files. So I made safety the first rule: the scan only reads, **nothing moves before a person approves it**, **nothing is deleted**, and **every move is logged before the next one**, so Undo works even after a crash."

**Story 4: Why a desktop app, not a website**
> "A cloud server or a normal web page **cannot move folders on an office hard disk**. So the program that touches files runs **locally**, and the browser is only the screen. I packed everything into **one `.exe`**, so the designers don't need to install Python or Node."

---

## 6. Questions and answers

**Q: Why not just use Windows search, or sort by hand?**
"By hand, 2,000 projects would take weeks, and people make mistakes. Search finds files, but it doesn't fix the layout. This tool fixed it once, and everything is now easy to find."

**Q: How does it decide what a folder is?**
"Rules in order. A folder named `Customer` or `Clients` holds customers. A known customer name is a customer. Years, months and dates are grouping folders, so it looks inside. Names like `Practice`, `Fonts`, `Texture` are 'other' work. Anything else is one project."

**Q: Why FastAPI for a desktop app?**
"The UI is a web page, so it needs a small API. FastAPI is light and simple, and it runs inside the `.exe` on `127.0.0.1` only."

**Q: How did you make a single `.exe`?**
"With **PyInstaller**. A build script first builds the Next.js UI as **static files**, then packs Python, the server and those files into one `.exe`."

**Q: Why Excel for the review step?**
"Everyone in the office already knows Excel. It was the simplest way for a **non-technical person** to correct the machine before anything moves."

**Q: What happens if two people run it at once?**
"It is **single-instance**: double-clicking it again only opens the browser to the running copy. If the port is busy, it picks the next free port."

**Q: How is the move so fast?**
"On the same drive, moving a folder doesn't copy the data. The file system only **renames the path**. So hundreds of gigabytes move in seconds."

**Q: How did you test it?**
"With **pytest**: tests for scan, sort, undo, finish, Excel edits and edge cases. And a **read-only scan on a real 31,000-file disk** before the first real sort."

**Q: What are its limits?**
"If a customer name appears nowhere, the tool can't know it, so a person types it in Excel. The `.exe` is not code-signed yet, so Windows shows a warning the first time. And moving to a different drive is slow, because the data must really be copied."

**Q: What would you add next?**
"A **code-signing certificate** to remove the Windows warning, more customer-matching rules learned from the Excel corrections, and a **dry-run report** that shows the final folder tree before sorting."

---

## 7. Strong words

| Instead of… | Say… |
|---|---|
| "it puts files in order" | "it **organises** files with a **rule-based classifier**" |
| "a person checks it" | "a **human-in-the-loop** review step" |
| "you can go back" | "**fully reversible**, with a **crash-safe** move log" |
| "it doesn't use internet" | "it runs **fully offline**; **no data leaves the machine**" |
| "one exe file" | "**packaged as a single executable**, with zero installation" |
| "I didn't use AI" | "I **evaluated** an LLM approach and **chose** rules for **reliability and privacy**" |

---

## 8. Practice this file (3 days)

| Day | Task | Goal |
|---|---|---|
| **1** | Sections 1 and 2 out loud, 10 times. Record yourself. | Explain it without reading |
| **2** | Story 1 (no AI), 5 times in your own words. Then Story 3 (safety). | Show judgement |
| **3** | Section 6, all the questions. | Answer calmly |

Then tell Claude: **"interview me about Folder Sorter"**.
