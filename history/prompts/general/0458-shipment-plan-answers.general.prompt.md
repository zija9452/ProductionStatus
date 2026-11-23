---
id: 0458
title: Shipment plan owner answers
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "plan"]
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

nhi na , partial n ho to mtlb total qty aye gi wo bhi disable editable k sath , lekin agr partial yes hua to editbale ho input k kitni qty ja rhi he , or wo qty order se zyada qty dalne pr error de k ye to is me qty nhi plz isi me selct kren qty, 1, hn customer lock ho jaye ga , 2. ok ., 3. 3mjhe samjh nhi ayi , mtlb ? 4.4ok , 5, ok, 6, shortfall pr he to aye ga na k total  itne hen packed me , to kese hoga ?? shortfall wale bd me chle jayen ge , jo ready hua hoga wo to jaye ga na , 7. ok , 8. hn customer ko pta chle na k ye tracking nmb k sath ye order itne qty ka dospatched ho chuka he is dat eko , us ko tracking nmb show hon ge na hr order pr  , 9. no , jb wo half bhi dispatched ho chuka ho or customer ne again dia he to addon hoga na or isse issue kia or kahn aye ga ?? sawal k ans : 1. box k number mtlb ek hi box hoga hr shipment me wo counting nhi he number he , jese k ek customer k do box jayen ge to dono pr alg tracking number hoga wo counting nhi he , save hi dispatched man li jaye qk hm tracking number already de rhe hon ge na , (mtlb hm ne courier krwa lia he us k bd ye bnayen ge to hmare pas hoga tracking number , 3. me already bta chuki hun , wo partial bne ga , or total qty hi shortfall ki qty ko hta kr hogi , or likha bhi a jaye k ye is k itne [iece shortfall me hen

## Response snapshot

Final plan: Is Partial N → Qty = ready qty, disabled; Y → editable, error over ready qty. Ready qty = remaining − open shortfall pieces, with "n pieces in shortfall" note. One shipment = one box (Box # is a label), tracking required, Save = dispatched (no draft). Remove/edit only before Save (items inside the open form). Customer sees per order: date, qty, SH, courier, tracking. Explained point 3 (two people saving the same order at once) and point 9 (add-on allowed once any qty dispatched; only the print-file reuse looks for the last dispatch). Asked go-ahead.

## Outcome

- ✅ Impact: plan settled
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner go-ahead, then build
- 🧠 Reflection: owner keeps the Y/N toggle; qty locked unless partial
