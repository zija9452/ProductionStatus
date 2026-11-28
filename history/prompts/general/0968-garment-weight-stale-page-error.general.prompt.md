---
id: 0968
title: Garment weight stale page error
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["garment-weight", "debug", "hmr", "cache"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

|       {error && <ErrorBox>{error}</ErrorBox>}
     |             ^
  74 |       <div className="flex items-center gap-3">
  75 |         <Button type="submit" variant="primary" busy={pending} disabled={!changed}>{pending ? "Saving…" : "Sav...
  76 |         <span className="text-xs text-muted">{filled} of {all.length} filled · kg</span> (src/components/ui/ErrorScreen.tsx:19:13)
[browser] TypeError: Cannot read properties of undefined (reading 'length')
    at GarmentWeightsAdmin (src/components/admin/GarmentWeightsAdmin.tsx:73:13)
    at Error (src/app/(staff)/app/error.tsx:7:10)
  71 |         </table>
  72 |       </div>
> 73 |       {error && <ErrorBox>{error}</ErrorBox>}
     |             ^
  74 |       <div className="flex items-center gap-3">
  75 |         <Button type="submit" variant="primary" busy={pending} disabled={!changed}>{pending ? "Saving…" : "Sav...
  76 |         <span className="text-xs text-muted">{filled} of {all.length} filled · kg</span> (src/components/ui/ErrorScreen.tsx:19:13)

## Response snapshot

Diagnosed as a stale page after hot reload: the browser kept the old cached server payload (`rows=[...]`) while the new client component expects `data={styles,fabrics}`, so `data.styles.length` failed; the line number is from a stale source map. Verified both pages pass `data=` and tsc is clean. Asked for Ctrl+F5, or restart the dev server; paste the error if it persists.

## Outcome

- ✅ Impact: No code change; reload advised
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: confirm after reload
- 🧠 Reflection: not browser-verified

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
