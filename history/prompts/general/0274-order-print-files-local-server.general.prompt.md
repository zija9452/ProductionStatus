---
id: 0274
title: Order print files to local server
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["storage","office-share","orders","designer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShareUpload.tsx
 - src/components/work/ActionBox.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/chat.tsx
 - src/lib/storage/share-paths.ts
 - src/lib/storage/index.ts
 - src/lib/requests/schemas.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(staff)/app/office-folder/office-folder-check.tsx
 - src/app/(staff)/app/office-folder/page.tsx
 - tests/unit/storage-paths.test.ts
tests:
 - npx vitest run (326 passed), tsc, eslint
---

## Prompt

acha ab bt he order ki , to orders to cloud pr nhi jaty hen , designer jb upload kre ga order to wo cloud pr nhi jane chahiye he qk us me 100+ [cs nd ai files hoti hen , or wo complete order hota he , ek folder, jis k andar kayi saray folders hoty hen , to is me kia kr skty hen ?

sirf plan ?

dekho , designer apne pc pr se upload kre ga folder , or jb softwarre me upload kre to ye use local server pr bhej de mere , jese cloudinary pr bhej deta he , then whn se path chle phr bs or db me path store ho ? possible he ??

ok, mere sytem ko vecel pr hi chle ga , lekin sync rkhna he mene , k user kam krta rhe , net aye to sb sync ho jaye , is trha rkhna he , to ye kese ho skta he ? or pehle kon sa krun ? sync ya ye local server connect??\srv-1\F ye he local server ka path , hr pc and laptop me isi trha se hoa , agr is pr na mile to error , that connect your local server first

ok bnao

folder structure kia hoga local server me ?

## Response snapshot

Built "local server connect" (sync later). The Filing Designer's Upload & submit on an order: ShareUpload — "🔌 Connect local server" (pick \srv-1\F once per PC, allow once per session; red "Connect your local server first" when not connected / not reachable), then "📁 Upload folder" (whole folder, sub-folders kept) or "+ Files". The browser writes them (File System Access API, Chrome/Edge) to \srv-1\F\JNS Portal\Filing Incharge\<designer>\<customer>\<code> - <title>\print-files-rev-<version>\<picked folder>\…; DB stores provider "share", key = path, name = path inside the picked folder. Cloud gets only optional preview pictures. Submit needs the local server files. Server: ShareFile schema (path must be inside "JNS Portal/", no "..", up to 2 GB, staff order submit only, up to 5000 files); storageFor("share") gives no URL and no cloud delete. Staff views: Gallery shows "📁 N files on the local server" with the folder path, Copy path and the file list; chat move line says "📁 N print files on the local server". Office folder page text now says pick \srv-1\F. Tests added for paths/schema.

## Outcome

- ✅ Impact: order print files never go to the cloud
- 🧪 Tests: 326 passed; tsc + eslint clean; not run in a browser against \srv-1\F
- 📁 Files: 11
- 🔁 Next prompts: owner test on an office PC; offline sync spec; ADR suggested
- 🧠 Reflection: reused existing share-client / share-paths; browser cannot verify the picked folder is really \srv-1\F

## Follow-up prompt

Upload & submit · OR-1001-1 … Saving to the local server stopped after 7 of 8 files (Failed to execute 'getFileHandle' on 'FileSystemDirectoryHandle': Name is not allowed.) …

## Follow-up response

Chrome refuses some file names (e.g. desktop.ini, shortcuts .lnk/.url). Now: Windows/Mac hidden files and Office lock files (desktop.ini, Thumbs.db, .DS_Store, ~$…, .tmp) are left out; a file whose name the browser refuses (TypeError) is skipped and named in the message ("Not saved (1 …): <path>"), the rest still save; only a real connection error stops the upload.

## Follow-up prompt

Preview pictures (optional) · JPG / PNG the Incharge and Admin see in the app + Preview ye hta do , qk local server ka access admin incharge pas bhi he ,. or kia error tha

## Follow-up response

Removed the order's cloud "Preview" tile and its line; order print files go only to the local server. Explained the earlier error: Chrome refuses certain file names ("Name is not allowed"), usually Windows' hidden desktop.ini / Thumbs.db or shortcuts; now skipped instead of stopping.

## Follow-up prompt

… Saving to the local server stopped after 7 of 14 files (A requested file or directory could not be found at the time an operation was processed.) …

## Follow-up response

NotFoundError mid-upload. Likely causes: full Windows path over 260 chars on the server (deep folder names under …\print-files-rev-1.1\…), or a source file the PC cannot read (moved / OneDrive online-only). Now any failing file is checked: if the server is still reachable only that file is skipped and named with a short reason (path too long / name not allowed / cannot read it on this PC); paths over 259 chars are skipped before writing; only a lost server stops the upload.

## Follow-up prompt

D:\ProductionSatus\mockup 3D patterns and specs\J&S Background is path pr save ho rha he mera to ?
… A file does not belong to this request. Upload it again. … or ye error a rha he

## Follow-up response

1) Submit error: the order submit still checked every file against the cloud key prefix; share files now must be inside this order's own server folder (JNS Portal/Filing Incharge/<designer>/<customer>/<code> - <title>/print-files-rev-…), checked on the server.
2) Wrong place: the browser writes inside whatever folder was picked on Connect (it only knows its name). The panel now shows "Connected to <name> · Change"; when the name is not "F" (\srv-1\F) it says so in red and Upload is blocked until Change picks \srv-1\F. Asked the owner to remove the stray "JNS Portal" folder from the wrongly picked folder, Clear the list, Change → \srv-1\F, upload again.
