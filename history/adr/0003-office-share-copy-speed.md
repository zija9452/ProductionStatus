# ADR-0003: Copying Files to the Office Share Stays in the Browser, One File at a Time

- **Status:** Accepted
- **Date:** 2026-11-13
- **Feature:** 014-sub-orders (applies to every upload to `\\srv-1\F`, see ADR-0002)
- **Context:** The owner saw the portal copy an order folder to `\\srv-1\F` much more slowly than
  Windows Explorer: in the time Explorer copied 14 files, the portal copied about 14% of them. The
  question was whether to change how files reach the office share.

## Decision

Keep the current way (ADR-0002): the browser writes the files to `\\srv-1\F` with the File System
Access API (`ShareUpload.tsx` → `share-client.ts` `writeShareFile`), **one file at a time**
(`COPY_AT_ONCE = 1` in `ShareUpload.tsx`). Do not add an upload program on srv-1, a
"copy in Explorer, then press Files copied" flow, or an "Open folder" link.

For speed, the office machines (srv-1 and the designers' PCs) should be on **cable, not Wi-Fi**.

## Why: measurements (2026-11-13)

Same test each time: 14 files of 5 MB (67 MB), from a PC to `\\srv-1\F\JNS Portal`.

| Way | Network | Time |
|---|---|---|
| Windows copy (`Copy-Item`, like Explorer) | Wi-Fi | 8.5 s |
| robocopy | Wi-Fi | 7.3 s |
| Node writing the files (what an upload program would do) | Wi-Fi | 7.9 s (1 at once), 6.1 s (4 at once) |
| Windows copy (`Copy-Item`) | cable | 6.4 s |
| robocopy | cable | 6.5 s |
| **Browser, File System Access API, one by one (the portal's way)** | cable | **5.7 s** |

- On cable the browser is as fast as Explorer (a little faster here). The browser's way of writing
  (a temporary `.crswap` file, checked, then renamed) is not what made it slow.
- The slow run (14%) was on Wi-Fi: the server was on Wi-Fi then and on cable for these tests. On Wi-Fi
  every way is slow, Explorer too.
- An upload program on srv-1 would only match Explorer, which the browser already does, and it adds
  a program to install, start and keep running on srv-1. ADR-0002 also notes the office machine is not
  on 24/7 and the cloud app cannot reach the office network.

## Options tried or weighed

- **8 files at once in the browser:** tried; Chrome stopped responding (it holds each big file in
  memory while writing). Back to 1 at a time. Do not raise `COPY_AT_ONCE` again without a test on the
  office PCs with real print files.
- **Upload program on srv-1 (browser uploads over HTTP, the program writes to `F:\`):** works, about
  Explorer's speed, but no faster than the browser on cable, and more to run. Not needed.
- **Copy in Explorer, then "Files copied ✓" in the portal:** fast, but people copy by hand, and folder
  names or places can go wrong. The owner did not want it.
- **"Open folder" link (a `.reg` file per PC for a custom link):** setup on every PC. The owner did
  not want it.

## Consequences

- No change to the code that copies files; nothing to install on srv-1 or the PCs.
- If copying is slow again, check the network first: is srv-1 or the PC on Wi-Fi?
- The test files made for these measurements were deleted from the server and the PC.
