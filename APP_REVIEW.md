# App review: J&S Production Status (2026-12-03)

Senior dev / tester ki nazar se poori app ki rating. Maqsad: har cheez **9/10** tak lani hai.

## Ye rating kis buniyad par hai

- **Live walk:** https://jnsproduction.vercel.app par saare 20 staff accounts se login. Har menu page do tareeqon se khola: click se, aur poora reload karke. Data badalne wala koi button nahi dabaya.
- **Vercel logs:** `npx vercel@latest logs`, production ki errors.
- **Security scan:** 65 public JS files; Admin pages aur sync data mein password fields; cookies aur headers.
- **Code ke number:**
  - 343 files, 41,524 lines TS/TSX;
  - 821 unit tests aur 61 e2e tests (23 specs);
  - 17 prod packages aur 16 dev packages.
- **Jo test nahi hua:** customer portal (12 accounts), phone screens, accessibility. In ki rating abhi nahi di.

## Rating

| Cheez | Number | Kyun | Kami |
|---|---|---|---|
| **Speed** | **8.5** | Har click 0.2–0.9 sec. Vercel `sin1` aur Neon `ap-southeast-1`, dono Singapore. Background save alag raste (`/api/sync/read`) se, is liye clicks nahi rukte. | Admin ka pehla background save 15 sec aur 1.4 MB. |
| **Kharcha (Vercel/Neon)** | **8.5** | Har 15 min pehle ek chhota "kuch badla?" check. Khali ya chhupa device kuch nahi bhejta. | Counter poore database ka ek hai: kahin bhi koi tabdeeli ho to har chalta device apni list dobara mangwata hai (download sirf badle hue orders ka). |
| **Security** | **7.5** | Koi secret ya password leak nahi. Cookies `HttpOnly`, `Secure` aur `SameSite`. Security headers lage hain. Login par rate limit. Dev routes live par band. Staff passwords encrypted. | Admin staff ka password dekh sakta hai (wapas khulne wali encryption). Vercel account par 2FA band. `npm audit`: 11 warnings, 1 critical (`websocket-driver`, firebase ke raste). |
| **Offline** | **8** | Sirf badla hua data aata hai. 7 din purana khud mitta hai. Logout par sab saaf. Net wapas aaye to form nahi mitta. | Asli tablet (SM-T510) par test baaqi. Background save ke liye tabs ke beech lock nahi. |
| **Code quality** | **7.5** | TypeScript strict, sirf 6 jagah `any` / `ts-ignore`, 0 TODO. Har error ka Ref number (`safe-action.ts`). | Kuch files bahut lambi: `workflow.ts` 1,375, `WorkList.tsx` 1,351, `work-actions.ts` 985, `OrderWizard.tsx` 778, `administration/actions.ts` 759 lines. |
| **Tests** | **7** | 821 unit aur 61 e2e tests. | Tests local jaisi jagah par chalte hain, Vercel jaisi par nahi. Is liye reports live par toot gayin aur kisi test ne nahi pakda. |
| **Docs aur record** | **9** | Specs (18), PHR har prompt ka, `PROGRESS.md`, ADR (3). | ADR kam hain. Bade faislon (offline design, single database) ka ADR nahi. |
| **Reliability aur nigrani** | **5** | Error par Ref number aur log. | PDF reports live par toot chuki thin aur kisi ko pata nahi chala. Koi error alert nahi (Sentry waghaira). Time zone bug bhi sirf live par tha. |
| **Environments** | **4** | | **Sab se bara khatra.** Local app, tests aur live sab ek hi Neon database use karte hain; e2e tests usi mein "e2e" users banate aur mitaate hain. Koi CI nahi (`.github/workflows` nahi). |

**Kul: 7 / 10.**

## Aaj (2026-12-03) mile aur theek hue masle

1. **PDF reports live par band thin.** Pending, Shipments aur Shipment plan teeno khaali 500 deti thin.
   - Wajah: `pdfmake` 0.3.15 → `pdfkit` 0.21 → `fontkit` 3. `fontkit` 3 sirf ES module hai, aur Vercel ka Node isay purane `require` se nahi kholta (`ERR_REQUIRE_ESM`).
   - Hal: `pdfmake` ko 0.3.14 par pin kiya. Test: `tests/unit/pdfmake-load.test.ts`.
2. **Waqt ka farq.** Vercel ka server UTC mein hai aur browser Pakistan mein, is liye React error #418 aati thi. Pehle 5 ghante purana waqt dikhta, phir poora page dobara banta.
   - Hal: 14 jagah `timeZone: "Asia/Karachi"` lagaya.
3. **Reports mein lambi likhai.** Pending aur Shipment report mein doosri line wali likhai ke beech ab Shipment plan jitna gap hai (`wrapGap`, `pdf-kit.ts`).

Teeno fixes ka abhi deploy baaqi hai.

## 9/10 tak ka plan (pehle sab se zaroori)

| # | Kaam | Kis rating ko uthata hai | Kaise |
|---|---|---|---|
| 1 | **Alag test database** | Environments 4 → 8 | Neon branch (`dev`), `.env.local` aur e2e us par. Live database sirf Vercel ke paas. |
| 2 | **Error alert** | Reliability 5 → 8 | Sentry ya Vercel alerts: 500 ya page error par email. |
| 3 | **Deploy ke baad live check** | Reliability, Tests | Script: har role ka login, ek page, reports. Aaj wali walk ko pakka bana dena. |
| 4 | **CI** | Tests 7 → 8.5, Environments | GitHub Actions: tsc, eslint, unit; e2e test database par. |
| 5 | **Lambi files todna, faltu code hatana** | Code 7.5 → 9 | `workflow.ts` aur `WorkList.tsx` se shuru (neeche). |
| 6 | **Vercel 2FA, `npm audit` fix** | Security 7.5 → 8.5 | Owner browser mein 2FA on kare. Firebase update. |
| 7 | **Staff password dikhana** | Security → 9 | Faisla owner ka: "dekhna" band karke sirf "reset". |
| 8 | **Asli tablet test, tabs lock** | Offline 8 → 9 | SM-T510 par Wi-Fi off test. `warm()` par `navigator.locks`. |
| 9 | **Customer portal, phone, accessibility jaanch** | (abhi rating nahi) | Portal ke 12 accounts ki walk; 390px screenshots. |
| 9a | **Vercel / Neon plan nazar mein** | Kharcha, Reliability | 2026-12-03 asal usage (Vercel CLI, 30 din): Active CPU 1.49 / 4 h (37%), CDN 352k / 1M, Invocations 133k / 1M. Pehli had Active CPU par aayegi, Invocations par nahi. Hobby mein had paar ho to feature 30 din band. Hobby sirf ghair-tijarati (non-commercial) kaam ke liye hai, is liye asal production ke liye Pro. Neon Free: 100 CU-h (0.25 CU par ~400 h), 5 GB egress, 1 GB storage. |
| 10 | **ADR** | Docs 9 → 9.5 | Offline design aur database ke faislon ke ADR. |

## Code quality: kaam ka record

- [x] `src/lib/requests/workflow.ts` (1,375 lines), 2026-12-03:
  - koi dead code nahi mila (`tsc --noUnusedLocals`, har export ki talaash);
  - 7 cheezon se faltu `export` hataya, kyunki ye sirf isi file mein istemal hoti hain: `CHANGE_ACTION`, `REOPENED`, `REOPENED_CHANGES`, `ADMIN_WAITING`, `PACKED_WAITING`, `CompleteStageArgs`, `releaseHeld`.
- [x] `src/components/work/WorkList.tsx` (1,351 → 1,347 lines), 2026-12-03:
  - inbox reason ka purana "group" (`ReasonKey`, har jawab ka `key`) aur `reasonOf` → `reason` ka wrapper hataya; ye reason chips ka bacha hua code tha, jo 2026-11-16 ko hat gaye the;
  - `QtyHere` aur `StageFields` ka `sfs` prop hataya, jo istemal nahi hota tha.
- [ ] Phir dono ko chhoti files mein todna (alag kaam). Asal fayda isi se hoga, kyunki dead code kam tha.
