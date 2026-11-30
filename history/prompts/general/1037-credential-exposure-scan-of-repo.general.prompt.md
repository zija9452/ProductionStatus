---
id: 1037
title: Credential exposure scan of repo
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security", "secrets", "git", "audit"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read-only scan; scripts kept in the session scratchpad)
tests:
 - masked secret scan of 1858 tracked files, untracked files, full git history (15 commits) and every committed Word/Excel version
 - anonymous GitHub API check of the repo: 404 (not public)
 - read-only database query for leftover e2e accounts: denied by permission, not run
---

## Prompt

git ki repo meri private he , lekin phr bhi oura project explore kro k kahi koi credential expose to nhi ho rha he ??

## Response snapshot

No real credential is in the repo or its history. The repo is not public (anonymous API 404). `.env.local` (DB, auth secret, Cloudinary, Firebase private key, super admin password, Vercel token) is ignored and was never committed; `.env.example` has only placeholders; the remote URL has no token; kiosk QR screenshots were never committed; only the Firebase web config (`NEXT_PUBLIC_FIREBASE_*`, public by design) reaches the browser; ZK Comm Key is 0; the kiosk .bat has no token; only the Wi-Fi name is written, not its password. Two real risks: (1) PROGRESS.md says `TEST_SWITCH_KEY` is set on Vercel and removing it is still pending; with it, a browser that opens /dev/unlock with the key can sign in as any user (Admin too) without a password for 90 days, and the key travels in a URL (browser history). Remove it in Vercel and redeploy if the app is in real use. (2) The e2e test password is hardcoded (`tests/e2e/fixtures/users.ts:15`) and the tests use the `.env.local` database, which PROGRESS.md says is the live one; tests create Admin `e2e…` accounts with it (16 places). Check Admin → Users for `e2e` users; the long-term fix is a separate Neon branch for tests. Notes: when the Comm Key is set, read it from env, not `zk_portal.py`; PHRs store prompts verbatim, so never paste a password into chat.

## Outcome

- ✅ Impact: owner knows the repo is clean and has two concrete actions (remove TEST_SWITCH_KEY, check e2e accounts)
- 🧪 Tests: secret scans above; DB check denied
- 📁 Files: none
- 🔁 Next prompts: Vercel env check; Admin → Users e2e check; separate Neon branch for tests
- 🧠 Reflection: the real exposures were live-site paths (dev key, shared test DB), not files in git
