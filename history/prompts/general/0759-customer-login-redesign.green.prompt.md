---
id: 0759
title: Customer login redesign
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["auth", "login", "ux", "design"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/auth/AuthFrame.tsx
 - src/components/auth/PasswordInput.tsx (new)
 - src/lib/domain/password-strength.ts (new)
 - src/app/(auth)/login/login-form.tsx
 - src/app/(auth)/login/actions.ts
 - src/app/(auth)/login/page.tsx
 - src/app/(auth)/reset-password/page.tsx
 - src/app/(auth)/verify-email/page.tsx
 - src/app/(auth)/verify-email/verify-email.tsx
 - src/app/(auth)/complete-profile/page.tsx
 - tests/unit/password-strength.test.ts (new)
tests:
 - npx tsc --noEmit (clean)
 - npx vitest run tests/unit (701 passed)
 - Chrome screenshots 1366×768 (login, sign-up) and 390×844; no console errors
---

## Prompt

ok ,

C:\Users\Administrator\Pictures\Capture.PNG , or ye jns bg logo aese hi cut hua lgaya he kia ??? C:\Users\Administrator\Pictures\Capture3.PNG , or ye ?? ek hi page me fit nhi  skta k ye content neeche uper na ho dono me , ek jesa hi rhe

## Response snapshot

Built with the recommended defaults (Log in first, logo + text panel, no Terms/Privacy/WhatsApp, no outside services). Customer pages use a split frame: dark J&S panel (logo, headline, 3 points, faint whole logo in the corner) and the form on the right; phones get the logo above the form. Log in / Create account tabs, Google with busy state, per-box messages, typed values kept after a mistake (actions return field + values), show/hide password, Caps Lock warning, strength bar (tested helper), busy button text. Sign-up compacted (two boxes a line) so both tabs fit one 1366×768 screen with the heading at the same place; watermark no longer cut; removed `new Date()` year that caused Next's prerender issue. Staff login unchanged.

## Outcome

- ✅ Impact: professional customer login/sign-up; reset, verify, complete-profile share the frame.
- 🧪 Tests: 701 pass; screenshots checked (no scroll on desktop, no console errors).
- 📁 Files: see list.
- 🔁 Next prompts: Terms/Privacy pages and WhatsApp help once content exists; Turnstile / breached-password check if approved.
- 🧠 Reflection: look at the page in a browser before reporting; caught the prerender issue and the height problem only that way.

## Evaluation notes (flywheel)

- Failure modes observed: `new Date()` in a prerendered component; regex replace via python failed on backslashes
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS, visual PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
