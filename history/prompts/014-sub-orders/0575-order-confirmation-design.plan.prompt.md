---
id: 0575
title: Order confirmation design talk
stage: plan
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "design", "flow"]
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

ab mjhe confirmation pr working krni he , confirmation bhi shortfall ki trha hon ge filing designer and filin incharge and admin k pas , ya to puray order ki confirmation pr ruk jaye , k color kon sa jaye ga , or style bhi, ya phr order sheet me confirmation ho skti he , to isme kia krna he ? kia kiya jaye ? meri samjh nhi a rha he , masla ye he k puray order bhi confirmation pr ruk skta he or selective piece bhi , to is k liye krna kia he ? k baki to pd me de sken baki

or jahn mil jaye whn merged ho jaye ?? short me btao flow

dispatch ek sath hota he ? partial hota he dispatched bhi , dekho whn ek or add hoga on confirmation ka tag , or all me confirmation wale bhi count hon ge , or designer ne confirmation pr de dia to u ki entry bn jaye gi , or baki pice nikal jayen ge order se ? aesa hi he ?? or pura order pr confirmation resolved ho jaye to ? mtlb yr me confused ho rhi hun

thk he chats me kese diff kren ge k ye confirmation k liye he ?

confirmation k liye text tick order sheet pr or image bhi sent kr skty hen designer , to phr ?
hn jese side bar open hogi alg se confirmation k liye ?? aesa hi he na ?? or phr wo jaye gi incharge to designer k pas , designer se admin pas , admin se customer pas ? aesa hi he "?

har darje se guzre ga , seq by seq jese flow he

## Response snapshot

Agreed design:
- A Confirmation record, like a shortfall, raised by the Filing Designer from a side bar. It holds the whole part or ticked order-sheet rows, a question and pictures.
- Pieces become an entry OR-n-k-C1 "On confirmation". The rest of the order goes on. Once confirmed, the entry merges where it meets the order (shortfall rule) or goes by partial dispatch. Corrected my earlier claim: partial dispatch exists.
- Whole part: the part stops and unlocks when confirmed.
- In chat, a yellow ❓ card and a green ✓ CONFIRMED answer.
- Chain step by step both ways: Designer → Incharge → Admin → customer, and the answer comes back the same way.
- "On confirmation" chip and tag; All counts them.
- Saved to memory (pending-order-confirmation). Open questions: customer in the portal or offline, deadline pause, customer view.

## Outcome

- ✅ Impact: design agreed; spec next
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: answer the customer question, then /sp.specify
- 🧠 Reflection: none
