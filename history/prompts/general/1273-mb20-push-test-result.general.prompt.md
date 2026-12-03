---
id: 1273
title: MB20 push test result
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "mb20", "push-test"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/zk_push_test.py
tests:
 - manual: 3-minute listener wait, re-read settings after restart, restore
---

## Prompt

mjhe nhi aya he samjh me , mjhe btao k hoga hmara kam ya nhi , roman urdu me short me

ok kro , or kese pta chle ga k machine data bhej rhi he ya nhi ?

lekin abhi koi thumb punch nhi krhra he to shayad wo push bhi na kren ?? nhi ?? 6 bje hoga punch to

## Response snapshot

Short Roman Urdu answers. Waited 180 s: nothing arrived at the listener. Re-read settings after restart: IclockSvrFun went back to 0 by itself (URL stayed), so firmware 6.60 forces push off; option A failed. Restored the backup and stopped the listener. Explained that a push machine calls the server on startup and every few seconds even without punches, so waiting for 6 pm punches is not needed. Recommended option C (small always-on box), option B (dealer firmware) as an alternative.

## Outcome

- ✅ Impact: option A ruled out; machine back to original settings
- 🧪 Tests: manual only
- 📁 Files: none new
- 🔁 Next prompts: choose option C or B
- 🧠 Reflection: the setting reverting after restart is the clear evidence
