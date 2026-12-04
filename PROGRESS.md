# J&S Production Status Portal: kaam kahan tak pohncha

Last update: 2026-12-02 · Branch: `main` (**kuch bhi commit nahi hua**; migrations 0114 tak Neon par lagi hain) · **Kal yahan se: neeche "2026-12-02" wala hissa (offline sync), phir "2026-11-25" ka Pending**

Poora flow: `SESSION_HISTORY_AND_SPEC.md` · Prototype: `prototype/prototype.html` · Har feature ki spec/tasks: `specs/NNN-*/`

## 2026-12-02: Offline sync (spec 019, AppSheet jaisa Sync button)

Spec / plan / tasks: `specs/019-offline-sync/` · Plan ki baat-cheet: `OFFLINE_SYNC_PLAN.md` · PHRs 1214–1274. Commit nahi hua.
Test server: **localhost:3100** (production build; `npm run build` ke baad `npx next start -p 3100`). **3000 (dev) par offline band hai.**

### Ho gaya
- **Sync button** (har staff account, customer ko nahi): ⟳ + ▾, "Syncing…", "Last sync: x ago (time)", waiting count, grouped list, Send again / Remove. Offline par sirf "Offline", time andar menu mein.
- **Offline screens:** har menu page ki copy device par (Administration aur Reports kabhi nahi). Har page ke pehle 50 + work page (Inbox / queue / My tasks) poora + shortfalls + confirmations ki poori details. Admin ke liye saare orders ka summary (offline search).
- **Offline buttons:**
  - Production: Complete (Printing / Transfer / Finishing forms), shortfall "next", Report shortfall.
  - **Har account ke move buttons** (Assign, Forward, Send to Production, Approve, Back, Checked, test print wale): `staff_action`.
  - Request list se foran hatti hai, pending mein jati hai, internet aate hi khud sync (10–30 s), sirf ek dafa.
- **Server:** `/api/sync` (fixed URL), `offline_op` table (migration 0114, Neon par lagi), ek order ke kaam ek group (sab ya kuch nahi), conflict rules (colleague ne kar diya = done; Admin ne wapas liya / pehle hi aage gaya = calm "needs attention" + Admin ki bell).
- **Neon free plan:** sirf badle hue orders download hote hain; pages har 15 min; **15 min koi use na kare to koi background request nahi** (bell ka 5-min check bhi).
- **Doosri cheezein:** logout par SweetAlert confirm; offline page par "← Go back" / "Try again"; list ke neeche offline "No internet connection · 50 of 172 shown"; tablet par Assign double wala UI fix; Users page error fix ("Offline sync" column); Admin → Users mein "Offline sync" column.
- **Data fix:** OR-1693-1 do dafa Filing Incharge se wapas Admin (history mein "Sent back" note ke saath).
- Tests: 814 unit; e2e `tests/e2e/offline-sync.spec.ts` (3100 par) aur `tests/e2e/sync-api.spec.ts` (7/7).

### Pending / kal dekhna
1. **Owner test (3100):** Network → Offline karke Admin ka Assign / Forward, production ka Complete + Shortfall, phir online karke sync dekhna.
2. **Test passwords:** `scripts/set-test-passwords.ts` tayyar hai (20 staff → 12345678), **owner ka "ok" baaqi**. Abhi sirf list dikhata hai; `--apply` se lagega.
3. **Filing Incharge ke liye "Back to Admin" button** chahiye ya nahi (owner ka purana faisla 2026-10-26: nahi).
4. **Abhi offline nahi:** files upload wale buttons (designer Submit with files, test print photos), confirmations ke buttons (ask / pass / answer), chat messages, Fabric use, Shipment, New order. (Tasks T055–T062.)
5. **Asli tablet test (SM-T510, MDM Secure Browser):** Vercel deploy chahiye (owner ne abhi "no commit" kaha). Wahan Wi-Fi off karke test (T001/T002/T052).
6. **Purane e2e tests** aaj ke UI se purane ho gaye (production, customer-edge, admin…), aur ab logout par confirm aata hai: theek karne hain (T064). Phir poora e2e (T063).
7. T036 full suite mein kabhi kabhi fail (akela pass): T065.
8. Dev server (3000) kabhi purana code chalata hai: restart chahiye tha (permission nahi mili). Test 3100 par karein.
9. `ListControls.tsx`, `FabricUse.tsx`, `administration/actions.ts` ke purane lint warnings (offline kaam se nahi).
17. **Live par Admin ki reports toot rahi thin (2026-12-03, fix, deploy + live par check ho gaya):** `/api/reports/pending`, `/shipments`, `/shipment-plan` Vercel par khaali 500. Vercel log: `ERR_REQUIRE_ESM` (pdfkit 0.21 → fontkit 3 sirf ES module; Vercel ka Node purane `require` se nahi kholta). Hal: `pdfmake` 0.3.14 par pin (pdfkit 0.20, fontkit 2). 3100 par `--no-experimental-require-module` ke saath Pending PDF/Excel aur Shipment plan PDF ban gaye. Test `tests/unit/pdfmake-load.test.ts`. pdfmake update mat karna jab tak ye test pass na ho.
16. **Waqt ka farq (2026-12-03, fix, deploy + live par check ho gaya: Admin ke 20 pages, 0 error):** Vercel ka server UTC, browser Pakistan: Admin inbox / production pages par React error #418, pehle 5 ghante purana waqt, phir poora page dobara bunta. 14 jagah `timeZone: "Asia/Karachi"` lagaya (WorkList, ConfirmationList, ShortfallList, admin lists, chat waqt, artwork `today()`). Dev par UTC browser se Admin ke 20 pages: 0 error.
15. **Net wapas aane par form mit jata tha (2026-12-03, fix, 3100 rebuild ke baad test):** offline library har staff page poora reload karti thi; ab sirf data taaza hota hai, likha hua rehta hai (T072).
14. **Vercel / Neon kam (2026-12-03, T066–T069 ho gaye, 3100 par test baaqi):** har 15 min pehle 1 chhoti call ("kuch badla?" = database ka apna tabdeeli counter); kuch nahi badla to kuch nahi mangwaya jata, din mein ek dafa poori jaanch. Details 50-50 ke packet, saari lists 1 call mein, ghanti bhi pehle counter dekhti hai. E2E `sync-read.spec.ts` 4/4.
13. **Site slow (2026-12-03, Qadam 1 ho gaya, 3100 par test baaqi):** background save ab alag raste (`/api/sync/read`) se, clicks line mein nahi phanste. Saath mein: user ka na raha order tablet se mit jata hai; zaroori copies ghalti se nahi mitti (T071). Agla: packets (T067), "kuch badla?" (T066).
12. **Logout ke baad menu khula + "Logging out…" ghoomta (2026-12-03, fix, 3100 par test baaqi):** Next.js (`cacheComponents`) purane page ki halat yaad rakhta tha; ab logout poora page reload karta hai (`LogoutButton.tsx`).
11. **Incharge + Designer offline (2026-12-03, ho gaya, 3100 par test baaqi):** My tasks + To check poore, Submitted by me pehle 50; pehle Inbox khula ho to design pages save hi nahi hote the (T070).
10. **Vercel / Neon kam use (2026-12-03, owner ka "ok" baaqi):** har 15 min ka background save kuch na badle tab bhi har page aur list dobara mangwata hai (~3 × pages + 14 calls). Hal: pehle ek "kuch badla?" call, details 50-50 ke packet, 24 h wala dobara download khatam. Tafseel: `specs/019-offline-sync/research.md` R8d, tasks T066–T069.

## 2026-11-25: Fabric GSM, error messages, Make main

PHRs 0730–0733. Commit nahi hua.

### Ho gaya
- **Fabric naam + GSM:** ek naam ke kai GSM ho sakte hain (Polyzone 130 / 160 / 200). Same naam + same GSM par "Polyzone 160 GSM already exists." Global aur customer dono ke fabrics. Migration `0106_fabric_name_gsm_unique` Neon par lag gayi. Order wizard, Admin "+ Add Order", master order aur price list mein fabric ab "Polyzone 160 GSM" label se chuna jata hai.
- **Error messages poori app mein:** SQL / technical error ab screen par nahi aata. DB rule par saaf message, baqi par "Something went wrong… (Ref: XXXXX)", poora error server log mein usi Ref ke saath. `src/lib/domain/errors.ts`, `src/lib/safe-action.ts` (86 actions wrapped), tests `tests/unit/errors.test.ts`.
- **Make main:** designer ke upload box mein Submit ki loading ke dauraan chuni hui picture hi Main dikhti hai (pehle 1st par chali jaati thi).
- **Ready Garment Weight (PHR 0801–0803):** Width & Height ke baad naya tab "Ready Garment Weight", Administration (global) aur customer ke tabs dono mein. Har style ke har size ka ek ready piece ka wazan, **kg** mein (3 decimal tak, jaise 0.195). Table `garment_weight` (migrations 0107–0109 Neon par lag gayin; 0108/0109 ne grams ko kg kiya, table khali thi). Abhi sirf data rakhta hai; shipment mein use baad mein (owner).
- **Printing paper (Fabric use, PHRs 0765–0774):**
  - Estimate mein har order aur waiting shortfall ka paper, har roll par alag column (Paper 60" / 64").
  - Consumed mein teen column:
    - Paper estimate (usi roll par jo Printing ne use kiya);
    - Paper used (Printing ki entries: test print nahi gina, sq ft ko meter mein badla, dobara print hui shortfall jodi);
    - Difference (zyada laal, kam hara).
  - Tile mein kul paper; side panel mein breakdown aur roll par panels ki tasveer.
  - Layout EuropeanSports DTF wala hai: MaxRects bottom-left, 90° ghuma kar, 0.5" gap aur har kinare se 0.5", 6 tarteebon mein sab se chhota.
  - Roll width paper size ke naam se ("64X400" → 64).
  - Code: `src/lib/domain/paper-layout.ts`, `src/components/work/PaperLayout.tsx`, `tests/unit/paper-layout.test.ts`.
  - OR-1690-1 (dummy naap): 60" = 18.64 m, 64" = 18.14 m.
  - **Qaida:** paper Printing tak Estimate mein, fabric Transfer tak. Printing ho gayi to Estimate mein "Printed", aur order Consumed mein aa jata hai (fabric "At Transfer", paper used). Paper ka ek hi total (saare fabrics), upar patti mein; neeche "By fabric" cards.

### Pending / kal dekhna
1. **Browser mein check:** (a) Polyzone 130 / 200 save karna, aur same GSM dobara par error; (b) order form mein teeno Polyzone alag dikhein aur order par sahi GSM jaye; (c) Make main → Submit, loading mein main na hile; (d) koi ghalat save karke naya error message dekhna.
2. **Global Polyzone ki GSM khali hai:** Admin → Fabrics (global) mein GSM daalna.
3. **Purani price rows** mein sirf fabric naam hai: edit karte waqt sahi GSM wala fabric chunna.
4. **`npm run build`** (dev server band kar ke): `safe()` wale "use server" exports build mein confirm karna.
5. Login / complete-profile forms ka error handling abhi purana hai (baad mein).
6. `src/components/ui/ListControls.tsx` mein ek purana lint error (setState in effect).
7. **Courier tracking API (pending, owner ka faisla: app mein live tracking dikhani hai):** abhi shipment par sirf courier + tracking number save hota hai. Live tracking (In transit / Delivered) ke liye kaunse couriers (TCS, Leopards, DHL…) aur unki API keys chahiye.
8. **Paper browser check:** Overview → Fabric use: Estimate ke Paper columns, Consumed ka Difference, side panel ki roll tasveer (60/64 chips). OR-1691-1 ki 67 m test entry abhi bara farq dikhayegi (test data).
9. **Paper GSM ke sawal (owner 2026-11-25, faisla baaqi):**
   - (a) Kya paper ka GSM fabric ke GSM se milna zaroori hai? Abhi app koi check nahi karti.
   - (b) Paper ka GSM kaun tay karta hai: Printing operator, designer ya Admin? Abhi Printing staff entry ke waqt chunta hai.
   - (c) Kya kisi fabric ke liye koi khaas paper GSM / roll tay hona chahiye (jaise Light Mesh → 70 GSM)?
   - (d) Kya paper ka hisaab GSM ke hisaab se alag dikhe (kitne meter 50 GSM, kitne 70 GSM)?
   - Meter par GSM ka koi asar nahi: meter sirf roll ki width aur panels se nikalta hai.
10. **Fabric aur paper ka tareeqa confirm karna (Printing / Cutting ke saath):** abhi fabric sirf area se (kg) aur paper asal layout se (m), is liye dono alag aate hain. Paper hi fabric par press hota hai, to dono ek layout se hone chahiye. Poori tafseel aur sawal: `specs/017-customer-catalog/fabric-paper-calculation.md`.
11. **Ready Garment Weight ka istemal (baad mein):** tab ban gaya, sirf wazan save hota hai. Kahan dikhana hai, packing/carton, courier — sawal `specs/017-customer-catalog/fabric-paper-calculation.md` hissa 5 mein.
12. **Production tablets (kiosk), 2026-11-26:** har department ka apna tablet, ManageEngine Free (Single Web App kiosk). App install (manifest), session 30 din, camera test page ban gaye (commit/deploy baaki). Step-by-step setup aur testing: `TABLET_KIOSK_PLAN.md`. **Kahan ruke:** ManageEngine account ban gaya; AFW par Gmail ko personal kaha, kal "Sign up for Android Enterprise only" dabana hai (plan ka "Kahan ruke" hissa).

## 2026-11-24: Customer catalog (spec 017) aur Fabric use

Spec: `specs/017-customer-catalog/spec.md` · PHRs 0683–0728 (`history/prompts/general/` aur `history/prompts/017-customer-catalog/`).

### Ho gaya (commit nahi hua)

- **Pending order report (PDF/Excel):** Shortfall Dept / Shortfall Dept Qty columns, Balance column, fonts 5.5 / 6pt, date din pehle (dd/mm/yyyy), pehle 4 columns centre. Test data delete ho chuka.
- **Customer ka apna catalog:** wahi tables, `customer_id` ke saath (khali = global). Purane orders, filing, production, shipment par koi asar nahi.
  - Admin sidebar → Catalog group: **Catalog · Fabrics · Width & Height** (purane Categories/Products/Styles links Catalog par khulte hain).
  - Customer page tabs: Details · **Catalog · Fabrics · Width & Height** · Price list · Terms ("Size specs" tab hata).
  - Catalog = styles list; category aur product style ke form mein hi select/create. Style mein **Sizes** naye.
  - Fabric: **GSM zaroori**, form mein Name → GSM → Order.
  - Width & Height: style ke panels × sizes ka grid, **inches**, 4 decimal tak, sirf number likhe ja sakte hain, upar likha "All widths and heights are in inches".
- **Kaun kya dekhta hai:** customer portal mein sirf apna catalog/fabrics (na ho to mockup nahi). Admin Add Order aur Shipment ka master order: customer ka apna pehle, phir global "(Global)". Price list: sirf customer ka apna catalog/fabrics (fabric dropdown, GSM ke saath).
- **Fabric GSM ke saath:** customer ko "Polyzone 160 GSM"; naye order par fabric isi text ke saath save hota hai, is liye PD, designing, production, shipment, reports sab mein GSM aata hai.
- **Old design:** Team name → Category → Article → Style (catalog se).
- **Overview → Fabric use (Admin):** fabric kitna lagega / laga, kg mein.
  - Formula: har panel (W + margin) × (H + margin) in² → × pcs → m² = in² × 0.00064516 → kg = m² × GSM ÷ 1000.
  - **Estimate** = Admin se Transfer tak ke orders; **Consumed** = Transfer (ya seedha Cutting) se guzre orders + Transfer ke baad wale shortfall jo dobara Transfer/Cutting se guzre (sirf us part ke panels).
  - Sizes match: S = Small, XL = X-Large, 2XL = XXL.
  - UI: heading ke saath Estimate | Consumed switch; **All filters** (AppSheet jaisa panel, table ke upar): Fabric, Customer, Order #, Order date, Cutting margin; andar Clear sirf us filter ka, list par Clear all. Fabric tiles ek line mein ‹ › ke saath; table; order par click → size-wise hisaab. "Not measured" se customer ka Width & Height tab khulta hai.
- **Migrations:** 0102 customer catalog, 0103/0104 width-height meters → inches, 0105 4 decimals. Sab Neon par lag chuki.
- **Incident:** 0103 ne ss sports ki meter wali values mita di thin; Small ki values dobara daal di (PHR 0701).

### Test data abhi DB mein

- **Paper/fabric dummy orders (2026-11-25):** OR-9001-1 … OR-9040-1 ("DUMMY … Kit"), DUMMY customers par, 8 fabrics, har ek ke orders Estimate mein (naye: Micro Mesh 150, Lycra 220, Spandex 180, Cotton Jersey 170 — ss sports wale customer ke fabrics). Kuch Estimate mein, kuch sirf Printing tak (Transfer par), baaqi Consumed (Printing ke meter, kuch sq ft, kuch test print). `clean` chaaron naye fabrics bhi hata deta hai. Hatane ke liye: `npx tsx --tsconfig tsconfig.json scripts/seed-dummy-paper.mts clean`.
- DUMMY Lions FC: Football → Jersey (Crew Neck Jersey) + Shorts, fabrics Interlock 160 / Dri-fit Mesh 140, kuch width/height. Kal dekh kar delete karna.

## 2026-11-23: Vercel deploy, phone fixes, Shipment Pictures user

Live: https://jnsproduction.vercel.app (Vercel project `jnsproduction`, region iad1; Neon DB wahi hai jo local par).

### Ho gaya

- **Vercel deploy:** saare env vars Vercel par daale. `BETTER_AUTH_URL` = https://jnsproduction.vercel.app. Next.js 16.4.6 par upgrade.
- **Test data delete:** saare orders, mockups, shipments aur shortfalls hata diye. Customers, users, catalog aur settings baqi hain. Code numbers reset nahi hue, is liye agla order 1677, mockup 1004 aur shipment 10130 se shuru hoga.
- **DEV switcher live par:** test deploy par bhi upar dikhta hai, phone par bhi. Yeh secret key se khulta hai: `/dev/unlock?key=...` se cookie lagti hai aur `?off=1` se hat jaati hai.
  - Files: `src/lib/auth/dev-auth.ts`, `src/app/dev/unlock/route.ts`
- **Phone navbar:** khaali page par top bar ~200px ho jaata tha. Ab 56px hai (`AppShell.tsx`, grid rows).
- **Phone side menu:** ab screen ka 85% hai, 340px tak (pehle 280px, yaani 390px phone par ~72%).
- **Naya user role: Shipment Pictures** (`shipment_photos`):
  - Admin → Users mein role choice "Shipment Pictures" aa gayi hai.
  - Test user bhi ban gaya: `shipment.pictures`. Password Admin → Users se dekh lein.
  - Sidebar mein do page hain:
    - **To photograph:** shipments jin ki pictures abhi nahi lagin, sab se purani upar.
    - **Saved pictures:** sirf dekhne ke liye.
  - Columns: Shipment ID, Client name, Date (shipment form wali), Courier company, Box #, Box weight, Tracking number, Box total qty.
  - Row kholne par side panel mein Shipment ID, Customer, aur do alag box hain: **Shipment picture** aur **Box image**. Har box mein ek se zyada pictures lag sakti hain.
  - Save ke liye dono zaroori hain. Save ke baad shipment To photograph se Saved pictures mein chali jaati hai.
  - Save ke baad yeh user pictures badal nahi sakta. Sirf Admin badal sakta hai: Production → Shipment → shipment kholein → **Edit pictures**.
  - Shipment user aur Admin ko shipment kholne par pictures dikhti hain.
  - Sidebar par count bhi hai.
  - Migration `0101_shipment_pictures` lag chuki hai. Build pass hai, aur live deploy par login karke dono page check kiye.

### Pending / kal dekhna

1. ~~Shipment Pictures ko poora chala kar dekhna~~ **(2026-11-24 ho gaya):** 5 dummy shipments SH-10130..10134 (aur dummy orders DUMMY-11..52) daale; SH-10130 par pictures upload + save chal gaya. Phone camera par abhi check karna hai. Dummy shipments, dummy orders aur SH-10130 ki 4 test pictures (Cloudinary) delete ho chuki hain; agli shipment SH-10135 se shuru hogi.
2. ~~Admin ke liye alag tab~~ **(2026-11-24 ho gaya):** Admin → Production → **Shipment Pictures** (Shipment ke neeche), bilkul wahi list jo Shipment Pictures user ki To photograph hai (wahi code), count ke saath. Saved pictures ko badalna: Production → Shipment → Edit pictures. Picture form: camera wala bara box, pictures uske upar, Cancel/Save panel ke top bar mein, dono picture ke baghair Save band.
3. **Commit + push:** upar ka saara kaam abhi commit nahi hua (git status dekhein).
4. **Code numbers reset** (1001 / 1001 / 10001)? Owner ka faisla baaki hai.
5. **Real launch se pehle:**
   - Vercel se `TEST_SWITCH_KEY` hatana (DEV switcher band ho jayega).
   - `RESEND_API_KEY` daalna, warna customer sign-up aur reset emails nahi jaate.
   - ~~Vercel function region sin1 karna~~ (2026-11-24: `vercel.json` mein `regions: ["sin1"]` daal diya; Neon ap-southeast-1 Singapore mein hai. Agle deploy se lagega.)
   - Vercel account par 2FA lagana.
6. `.env.local` ke aakhir mein Firebase ka faltu snippet hai, hata dena.
7. Vercel ke **Preview** env vars purane hain (`BETTER_AUTH_URL` lamba alias). Sirf Production theek hai.
8. **Testing mein dekhna (017):** naya order bana kar check karna ke fabric har jagah "Polyzone 160 GSM" aata hai (order form, job sheet/PD, designing, production stages, shipment, reports, Excel). Code ho gaya hai, asal order se check nahi kiya.
9. **Kal dekhna (017):** Overview → **Fabric use** owner dekhegi (UI, filters panel, tiles). Consumed asal Transfer wale order + shortfall par check karna. Customer wise total / date range: owner ne abhi nahi lagwaya.
10. **Paper (meter) ka hisaab hold par hai** (owner 2026-11-24). AMIR 64 / SEEING 60 inch rolls; formula: m² ÷ roll width (m).
11. **Customers ke catalog banane hain:** abhi kisi asal customer ka apna catalog nahi (sirf ss sports ka thora). Deploy ke baad bina catalog wale customers mockup nahi de sakenge.
12. **Product cover picture / category-product ka naam badalna / delete:** alag lists hatne se UI mein jagah nahi; owner se poochna (style form mein "Edit" daalein?).
13. **Terms fallback:** customer ki apni terms na hon to company ki dikhti hain; rakhna ya hatana, owner ka faisla baaki.
14. **Commit + deploy** (17 aur pending report ka saara kaam, `vercel.json` sin1 region bhi).

## Mukammal features (commit ho chuke)

| # | Feature | Kya kaam karta hai | Commit |
|---|---------|--------------------|--------|
| 001 | Foundation / auth | Customer login (email + Google, email verify), staff login (username), roles + departments, customer portal aur staff app ke shells, UI blocks, file storage (Cloudinary + office folder) | `b543526`, `a11b1d4` |
| 002 | Administration | Users, Customers, Categories, Fabrics; har customer ke Size charts · Mockup pattern · Pattern · Price list · Terms | `5dd05f7`, `50a9138`, `339304e`, `f8b7711` |
| 003 | Mockup request wizard | Customer mockup request bhejta hai (designs, files, categories); lists aur request page | `ceb4c6e` |
| 004 | Mockup workflow | Admin → Mockup Incharge → Designer → revisions, send-backs, customer approval, messages | `82af98c` |
| 005 | Order request wizard | New / Add-on order, approved mockups, fabric, category group ke hisaab se order sheets (Excel) | `a8157d9` |
| 006 | Filing workflow | Filing Incharge / Designer, print files, har article ki routing (Printing ya seedha Cutting), add-on reuse, Excel download | `ca56f57` |
| 007 | Production stages | Printing → Transfer → Cutting → Stitching → Finishing → Packing; Complete se agla stage, "Straight to cutting" box, Admin board, sidebar counts | `c6b6671` |

Note: 001–007 ka code commit ho chuka hai, lekin un ki `tasks.md` files mein checkboxes tick nahi kiye gaye.

## 016: Order confirmation (2026-11-19, branch `014-sub-orders` par, commit nahi hua; spec `specs/016-order-confirmation/`)

- Filing Designer **Confirmations** tab se "+ Create confirmation": order chunein, phir **Whole order** (part ruk jata hai, Upload & submit band) ya **Some pieces** (sheet ki rows tick; entry OR-n-k-C1, baaki pieces production mein).
- Send to: Incharge (default) ya Admin. Seedhi: Designer → Incharge → Admin; jawab wapas usi raste. Admin ke paas ✓ Answer aur ↪ Ask customer. Koi cancel nahi.
- Chat mein peela/hara card; Inbox mein ⏸ On confirmation chip; C entry jawab ke baad designing shortfall ki tarah chalti hai, stage par merge ya partial dispatch.
- Migrations 0094, 0095. Tests: unit + live dev-DB (scratchpad, repo mein nahi). Browser check owner ka baaki.

## Feature 008: Shortfalls (code mukammal; poori suite ke baad merge)

Tasks: `specs/008-shortfalls/tasks.md` · 7 / 8 mukammal

- [x] T001 Shortfall ke rules + unit tests
- [x] T002 Tables (shortfall, pieces, history, SF code) + migrations
- [x] T003 Server: report, child report, move, merge, Admin cancel; jab tak shortfall open hai Packing dispatch nahi kar sakta
- [x] T004 Stage action box mein "⚠ Report shortfall" form (4 steps)
- [x] T005 Shortfall lists + side panel + actions + Admin bars (2026-10-24, `3b3e30d`)
- [x] T006 Order detail mein "Shortfalls" field (count · departments) + table; lists mein Shortfalls column (2026-10-24)
- [x] T007 e2e: Packing dispatch block, child shortfall (2026-10-24)
- [ ] **T008** tsc, lint, unit, e2e, build; commit

### Jo flow ab chalta hai (T001–T005)

1. **Report:** order jis stage par hai us stage ka user "⚠ Report shortfall" dabata hai. Step 1: kis ki galti (department + person). Step 2: article · size · part. Step 3: pieces. Step 4: kahan redo karna hai. Is se SF-001 waghera ban jata hai aur order aur shortfall dono ki history mein likha jata hai.
2. **Production stage par redo:** stage ke user ki **Shortfalls** list → panel → "Complete · send to <agla stage>".
3. **Designing par redo:** Filing Incharge ki **Shortfalls** list → designer ko Assign. Designer ki **Shortfall fixes** list → "File fixed · send to Incharge". Incharge → "✓ Approve · send to Printing" ya "↩ Back to Designer".
4. **Auto-merge:** shortfall jab us stage par pohnchta hai jahan order hai (ya order us stage par pohnchta hai jahan shortfall hai), wo order mein merge ho jata hai.
5. **Child shortfall:** shortfall par nayi galti ho to us stage ka user panel se naya shortfall report karta hai. Pieces parent se nikal jate hain. Child pehle apne parent se milta hai, warna order se.
6. **Admin:** Shortfalls page par "Mistakes by department" aur "By person" bars, aur Open / Merged / All table. Koi bhi open shortfall note likh kar cancel kar sakta hai.
7. Sidebar mein har list ka count dikhta hai.
8. **Order detail:** "Shortfalls" field (jaise `2 · Printing, Designing`) aur table (#, Piece, Qty, Mistake by, Status: Merged / At <stage>). Lists mein Shortfalls column. Cancelled shortfalls in mein nahi gine jate.

### Tests (2026-10-24)

- tsc ✓ · eslint ✓ · unit 175/175 ✓
- e2e `tests/e2e/shortfalls.spec.ts` 5/5 (dispatch block + child shortfall bhi) · pehle 3/3 ✓ ek saath: report form, Printing → Transfer → Cutting par merge + order detail, design path + Admin cancel
- Pehle ek test kabhi kabhi fail hota tha: wo sidebar mein exact count dhoondta tha, jabki pichle test ke shortfall bhi wahan gine jate the. Ab test count par depend nahi karta.

### Dhyan dene wali baatein

- Admin bars mein cancelled shortfalls nahi gine jate. Bars maujooda quantity par chalte hain, is liye jab child parent ke pieces le jata hai to parent ka count thodi der ke liye kam dikhta hai.
- Filing Designer ke "File fixed" par abhi file upload nahi hai, sirf button hai.

## Feature 011: Products, patterns, size charts (advanced mockup request, part 1)

Spec: `specs/011-product-patterns/spec.md` · Tasks: 7 / 8 (T008 = poori e2e suite + build, abhi baqi)
Aap ki PDF "Software Design-1 Mockup Layout" (Step 1) ke mutabiq.

**Admin**
- **Sports hata diye** (2026-10-27, migration 0021): products ab ek seedhi list hain, naam unique (jaise Round Neck Jersey, V-Neck Jersey, Hoodie…). Administration ke upar wali line "Accounts, products…" bhi hata di.
- **Articles + Styles** (2026-10-27, migration 0022): Products ka naam ab "Articles" (Jersey, Shorts, Pant, Jacket…), sirf naam + route. Naya **Styles** section: Article chuno, style ka naam (Round neck, V-neck…), mockup picture (zaroori, front left / back right) aur us style ka size chart picture. Har article ki kam az kam ek style zaroori, warna customer ko nahi dikhta. Customer card par "Style" dropdown; picture aur size chart style ke saath badalte hain. Pictures Cloudinary par sirf Save par jati hain (shared `src/components/ui/FilePicker.tsx`). Company specs tab hata diya (size charts Styles mein). Customer ke page par apni picture / size chart style chun kar.
- **Lists 100 at a time** (2026-10-27): request lists (staff Mockups/Orders/With customers/stages/queues/tasks/Completed, customer lists) server se 100-100 aati hain (`listRequestPage`, actions `moreRequests` / `moreMyRequests`); search aur Mockups/Orders chips server par. Inbox poora load hota hai (reason chips ke liye). Admin lists aur shortfalls poore aate hain, screen par 100-100 (`ScrollMore.tsx`).
- **Feature 013 · article-wise approval** (2026-10-27, branch `013-article-approval`, migration 0025): har nayi mockup request ke articles alag revise aur approve hote hain. Designer: har open article ka upload box, approved locked. Customer: har article Approve / Request changes; aakhri faisle par Approved ya wapas Admin. Admin: phone wala faisla har article. Order: mockup ke sirf approved articles (baqi revision mein hon tab bhi), naam + approved picture ke saath. Purani requests purane tareeqe par. Baqi: e2e `article-approval.spec.ts` (T019).
- **013 · har article apni raah** (2026-10-28, migration 0028): har article ka apna stage (designer → incharge → admin → customer → approved). ✓ sirf usi article ko aage, ↩ Changes (note + tag) sirf usi ko ek qadam peeche. Panel, chat aur customer page par kai articles select karke ek saath ✓. Forward = us article ka ✓. Request har us bande ki list mein jis ke paas uska koi article (`request.stages`); shuru ka hand-over (Forward / Assign) poori request ka.
- **013 · har article ka apna designer** (2026-10-28, migration 0029): Incharge panel mein har article par "👤 Assign to…" (designer + note, ya kai select kar ke), "↻ Change designer". Jo assign na ho woh Incharge ke paas ("Not assigned yet"). Har designer ki Incharge ke saath alag chat (peer_id); note us chat mein article ke tag ke saath. Designer sirf apne articles upload/submit karta hai.
- **013 · designer drafts** (2026-10-28, migration 0030): article-wise mockups mein designer ki upload foran draft (`mockup_draft`) ban kar save; refresh ke baad wapas milti hai, ✕ par DB + cloud se mit jaati hai, Submit par wahi drafts naya version. Purani pictures mein se ✕ kar ke baaki rakhna bhi.
- **Products** section (pehle "Categories"): har product ka naam, neck styles, default route; "Company specs" column batata hai kya kami hai.
- **Company specs** section: har product ka company default **size chart** (table editor + tasveer/PDF) aur **mockup pattern** (khali front/back). Production **Pattern** sirf staff ke liye.
- Customer ke page par Size charts / Mockup pattern: product chun kar us customer ka apna chart (aksar tasveer) ya pattern. Apna ho to default ki jagah wohi dikhta hai. Table zaroori nahi; "Start from the company chart" se shuru kar sakte hain.
- Dummy data (22 products, 49 Cloudinary patterns) 2026-10-27 ko delete kar diya; `seed:defaults` script bhi hata di. Asli J&S patterns Admin khud Products + Company specs se daalega (ek tasveer: front left, back right).
- Pending: e2e tests jo dummy products ("Basketball Jersey", "Jersey") par chalte the unhein naye products ke mutabiq badalna hai.
- Mockup pattern ke saath **neck style** chuna ja sakta hai: customer card par neck style badle to tasveer bhi badalti hai.
- Ek product ke **kai size charts** (jaise Men, Youth), har ek table aur/ya tasveer; customer ko saare dikhte hain.

**Customer: mockup request (2 pages)**
1. **Designs & categories:** Team / request name → Products (sport tabs, har tile par product ki shakal; phone par 2 per line) → har product ka card:
   - Baen taraf: mockup pattern (front/back, upar peele **FRONT** / **BACK** label), neck style badle to tasveer badalti hai; neeche size chart(s).
   - Dayen taraf: neck style · **Overall look** (mockup description + ideal image) · **FRONT** box · **BACK** box (dono kala border, peela label), har box ki description + files.
   - Alag "Overall notes" box hata diya (har card mein Overall look hai).
2. **Review + Terms → Send.**
- "Same design as" nahi hai: har product apna design (aap ka faisla).
- Customer ka request page aur staff ka detail: wohi product cards, us waqt ka size chart aur mockup pattern ke saath.
- "Sizing specs" tab: sport ke hisaab se har product ka size chart (apna, warna company ka).
- Order ke waqt: customer ko hamara bheja hua mockup (pehle se aisa hai).

**Database (Neon, wohi project):** `sport` table; products par sport + neck styles; size chart/pattern par product + table; request item par neck style, front/back description aur us waqt ke chart/pattern. Migration `drizzle/0012_product_patterns.sql`. Kuch delete nahi hua.

**Tests:** unit 194/194 · e2e `product-patterns`, `mockup-request`, `admin-catalog` pass.

**Baad mein (part 2):** pattern aur mockup par 📍 pins, team colors, purane design se shuru karna, revisions ka muqabla.

## Conversation (customer ↔ J&S) — 2026-10-24

**Customer request page** (commit `4d7d1d1`)
- Layout: upar title + status, beech mein horizontal progress (Received → Mockup design → Awaiting approval → Approved), approval aur product cards; **dayen taraf conversation** jo scroll ke saath rehta hai.
- Conversation: ek thread, chat bubbles (customer dayen, J&S baen), waqt aur din ke divider, **files message ke andar**, status "Waiting for J&S reply" / "J&S needs your answer", khali ho to hidayat + jaldi chips, ek line ka box jo barhta hai, 📎 files, Ctrl+Enter.
- J&S ka sawal ho to upar laal alert + "Reply" button; jawab dene par request wapas J&S ke paas.
- Customer list mein ab **poori row clickable** hai (pehle sirf ID/Title).

**Admin / staff side** (commit nahi hua · test abhi chalaya nahi — upar "Abhi ka kaam" dekhein)
- Inbox mein filter chips: Everything · Customer messages · Ready for review · New requests · Changes & send-backs · Customer replied.
- Request detail mein **Conversation** panel, do tabs:
  - **Customer:** wohi thread + files. Admin ka sirf ek button: **Send** (input ke barabar; request jahan hai wahin rehti hai). "Send & wait for customer" owner ke kehne par hata diya (2026-10-26). Customer ka message khula ho to composer ke ooper laal line "The customer asked something above…".
  - **Internal notes:** sirf staff (Admin, Incharge, Designer). Server customer ko ye kabhi nahi bhejta.
- Purane "Reply to customer" / "Ask customer" buttons hata diye. Sirf Admin customer ko likhta hai; baqi staff ke liye Customer tab sirf dekhne ke liye.
- Database: file ko message se jorna (`0015_message_files`), "internal" message ki qism (`0016_internal_notes`). Dono Neon par lag chuki hain.

## 009 part 1: Admin notifications (2026-10-26, branch `009-notifications`)

- Admin ke har page par upar **Notifications** bell: unread ginti, list (nayi request, customer message/reply/changes, Incharge ne approve kiya = review ke liye tayyar), click se Inbox mein wohi request khulti hai, "Mark all read".
- Foran update: server Firestore `signals/admin` likhta hai (REST, koi server package nahi), Admin ka browser sunta hai aur bell + sidebar ginti + list khud refresh. Har 60 sec backup check.
- Data Neon mein: notifications `request_history` (to Admin) se banti hain, parhne ka record `notification_read` (migration `0017_notifications`, Neon par lag chuki).
- **Customer ka bell bhi** (portal mein): mockup approval ke liye tayyar, J&S ka message/sawal, order dispatch. Production ke stage updates customer ko **nahi** jate (owner: production office server par chalegi).
- **Inbox = Admin ka abhi ka kaam** (owner 2026-10-26): Admin ki baari, ya customer ka bina jawab message, ya **Incharge ka bina jawab message/forward** (`request.incharge_message`, migration 0019; Admin Incharge chat mein jawab de ya "Mark as handled" kare to hat-ta hai). Forward se message band nahi hota; Admin reply kare ya **✓ Mark as handled** (customer ne sirf "ok" likha) tab Inbox se hat-ta hai. Chat ki entries row ki wajah ("last action") mein nahi gintein (pehle Admin reply par galti se "Customer replied" dikhta tha).
- **Incharge aur Designer ka bell bhi** (2026-10-26): Incharge ko Admin ka bheja kaam, Admin ka message, Designer ka Rev submit, Designer ka message, wapas bheja gaya kaam; Designer ko naya kaam, Incharge ka message, wapas aaya kaam. Click se sahi page + sahi chat tab. Signals: `i_mockup` / `i_filing` (department ka Incharge), `d_<hash>` (designer). Incharge + Designer dono sunta hai.
- Baqi: do browser se haath se check, email (Resend), production ke bell.

## Incharge + Designer, aur chat sirf Admin ki (2026-10-26)

- **Har rishte ki alag chat** (action box ke neeche alag dabbe): Customer ↔ Admin, Admin ↔ Incharge, Incharge ↔ Designer. Admin: customer + Incharge; Incharge: Admin + apna Designer; Designer: sirf Incharge; customer: sirf Admin. Server sirf apni chats ke messages/files bhejta hai (`request_message.channel`, migration `0018_message_channels`; purane internal notes → Admin ↔ Incharge). Move ke note (Forward ki hidayat, Back ki wajah) usi chat mein dikhte hain. Incharge Admin ko likhe to Admin ka bell bajta hai.
- **Chat tabs (2026-10-26):** request panel mein ek "Chats" panel, har bande ka tab (Admin: customer | Incharge | Incharge ↔ designer sirf parhne ko; Incharge: Admin | Designer; Designer: Incharge). Kaam aage bhejne ka button us bande ke tab mein: Admin → Incharge tab "Send to Mockup Incharge", Incharge → Designer tab (designer chuno) "Assign", Incharge → Admin tab "Approve", Admin → customer tab "Send mockup to customer", "Back" usi tab mein jahan wapas jata hai. **Ek waqt ek button:** move ho to sirf move, warna sirf Send. Har move ke saath message zaroori (khali kabhi nahi). Incharge ke Designer tab mein "↪ Forward Admin's instructions" (Admin ka forward note box mein bhar deta hai). Designer ka upload + Submit aur order ke production/routes wale button action box mein.
- **Tasveerein chat mein (WhatsApp jaisa, 2026-10-26):** Designer ka "Submitted Rev N", Incharge ka Approve aur Admin ka "Sent to customer" apni Rev ki saari tasveerein ek bubble mein dikhate hain (customer ki chat mein bhi). Staff panel ke upar wali gallery hata di (production ke liye rehti hai). Har tasveer wale bubble par **↪ Forward**: apni doosri chat mein wahi files (dobara upload nahi), sirf wohi chats jin mein likh sakte ho; customer ko sirf Admin.
- **Review ke waqt Designer ko kuch bhi bhejna = wapas bhejna:** Rev Incharge ke paas ho to Designer tab mein sirf "↩ Back to Designer" (alag Send nahi); Designer ko forward bhi kaam wapas bhejta hai (dialog mein likha aata hai). Review ke buttons (Approve / Back) bade, Send saada, aur tab mein samjhane wali line.
- **Customer ka data saaf:** customer ke page ko staff ke notes, staff chats ki files aur na bheji gayi Rev nahi bheji jati (`src/lib/requests/customer-view.ts`).
- **Action box:** har note ka ek kaam (Instructions for the incharge / designer, Note for admin …); "Back" dabane par alag "Why are you sending it back?". Incharge ka **"Back to Admin"** aur Designer ka **"Back to Incharge with query"** hata diye (sawal chat mein Send se). Incharge ka "Waiting for me" ab **Inbox**.
- **Incharge jo khud bhi designer hai:** Admin → Users mein Incharge chun kar "Also works as a designer" tick. Sidebar ek hi: Incharge ke pages + "My design work" (My tasks, Submitted). Role ka dropdown khatam: jis page par ho wahi role (proxy `jns_active_role` set karta hai). Assign list mein "Naam (me)" sab se upar.
- Mockup Incharge apna banaya mockup Submit kare to **seedha Admin** (apna review nahi). Filing (orders) mein Incharge ke paas hi aata hai, kyunke wahan Incharge "production ko bhejo" ya "Admin ko" chunta hai.
- Testing accounts `mockup.incharge`, `filing.incharge` ab Incharge + Designer hain.

## Testing ke liye (2026-10-26)

- `npm run seed:dev-users`: Mockup Incharge, Filing Incharge, 2 Mockup + 2 Filing Designers, 6 production stage users (usernames: `mockup.incharge`, `filing.incharge`, `mockup.designer1/2`, `filing.designer1/2`, `printing` … `packing`). Password `DEV_USERS_PASSWORD` ya pehli dafa print hua random.
- **DEV account menu:** `npm run dev` mein har page ke upar beech mein peela "DEV" dropdown; kisi bhi account (Admin, staff, customer) par click = bina password us account mein. Production build mein nahi aata (server actions bhi `NODE_ENV=development` ke bina mana karte hain).

## 012: Test print approval (2026-10-26, branch `012-test-print`, spec `specs/012-test-print/`)

Flow: Order → Admin (✓ "Test print needed", default haan) → Filing Incharge → Designer **1 size** → Incharge **Send test print to Printing** → Printing → Transfer (label **TEST PRINT**) → wapas **Incharge** ("Test print ready") → Incharge photos chat mein Admin ko → Admin customer ko → customer **✓ Approve test print / Request changes** → Approve: Incharge → Designer **saare sizes** → Incharge → production → Dispatch. Customer ko: Received → Test print → Your approval → In production → Dispatched.

- ✅ Rules + tests, database `request.test_print` (migration 0020, Neon par), server, Admin checkbox, TEST PRINT label, Inbox wajahein, customer qadam aur do button, notifications, designer ki hidayat (1 size / saare sizes).
- ⏳ **T006:** order ki chat ki tasveerein **office ke local server** par (abhi cloud par jati hain); sirf Admin jo customer ko bheje woh cloud par copy ho.
- ⏳ **T008:** test print ka e2e test; commit.

## 2026-11-03 ka session (branch `013-article-approval`, commit nahi hua)

Har baat ki tafseel: `history/prompts/013-article-approval/0163`–`0166` (0166 mein har follow-up). Browser mein main ne kuch nahi dekha; e2e nahi chalaye.

**Ho gaya:**
- Catalog: sab category/product/style data saaf; dropdown ka "+ Create" ab doosre side panel mein; save ke baad panel band; product cover tasveer; style ki "Real piece" tasveerein; Admin Products mein Styles column.
- Mockup wizard: gallery (left thumbnails, ‹ › arrows, 1/4 count, zoom), Mockup | Real piece tabs, article ka Name hata (naam = product + style), product tile par styles ki ginti.
- Internet/database na mile to dosti wala error page + khud retry.
- Side panel: articles band/khule + upar number bar; designer ke apne articles khule ("👤 Yours", hara ring); designer ka kaam card mein upar, customer ki details "Customer details & references" link mein.
- Assign: Admin har article (ya upar green "→ Assign" se sab) Mockup Incharge ya kisi bhi designer (filing designers bhi) ko de sakta hai. Designer "Send to": Mockup Incharge / Filing Incharge (`request_item.review_dept`, migration 0043) / Admin.
- Designer upload: tasveerein Submit par upload; "Make main" (`request_file.is_main`, migration 0042), main tasveer har review mein pehle.
- Rang: With designer peela, Incharge review neela, Not assigned laal; chip "✏ Designer · Muskan"; dropdowns mein "Subhan · Mockup Incharge".
- Notifications: request khud kholne par bhi seen.
- Customer page: har article par tracker (Submitted / Changes sent → Design → Your review → Approved), mockup upar, "Your details & references" link mein; "Received" ab "Submitted"; changes likhte waqt "Changes on Rev N".
- Customer ki phone/WhatsApp approval: side panel se hata kar "With customers" page par search wala box (20 ek waqt mein).
- Admin "Send changes" mein dropdown (default = jise Admin ne pichli dafa diya).
- Staff naam: Subhan (Mockup Incharge), Shahmeer, Muskan, Aqsa; Hunain (Filing Incharge), Hira, Hifza, Samra (Aqsa + Samra naye).
- Test data: MR-1001 mein 2 ghaltiyan wapas ki (owner ki ijazat se).

**Baqi (kal):**
1. Browser mein sab check karna. "Incharge review" neela na dikhe to `.next` delete karke dev server dobara chalayein.
2. e2e suite chalana (text badle hain: Submitted, Send to, panel), ek ek test theek karna, phir commit (pehle poochna).
3. Admin ↩ jo article Incharge ko chhod kar aaya: abhi bhi Incharge ko jata hai; seedha designer ko?
4. Submit se pehle refresh par chuni tasveerein aur "main" ka chunao chala jata hai (browser warning deta hai).
5. Mashware (bane nahi): gallery swipe/keyboard, style picture tiles, ek style ho to khud chun lena, Fabrics/Price panel save par band, designer ko doosron ke articles chhupana, customer page title wala status chip rakhna ya hatana, Admin Products "Styles" column rakhna ya nahi.

## 2026-10-28 ka session: mockup har article ki raah (branch `013-article-approval`)

**Kya ho gaya (sab commit):**
- Har article apni raah: Designer → Incharge → Admin → Customer → Approved. ✓ sirf usi article ko aage, ↩ sirf usi ko peeche.
- Kai articles select kar ke ek saath ✓ (sirf jab 2+ jawab ke intezar mein hon). Forward = us article ka ✓.
- Version: customer ke changes = poora number (1 → 2 → 3), Incharge/Admin ke = point (1.1, 1.2); point chalta rehta hai (2.2, 3.3). Customer ko sirf poora number.
- Har article ka apna designer: Incharge "Articles" cards par "👤 Assign to…" (ek ek kar ke, pop-up: designer + note), "↻ Change designer" (picture se pehle). Title ke saath "N articles not assigned".
- Har designer ki Incharge ke saath alag chat (`peer_id`); assign/changes ka note us chat mein article ke tag ke saath.
- Designer: sirf apne articles upload; purani pictures par ✕ (baaki rakhi), nayi upload foran **draft** (refresh par wapas, ✕ par cloud se bhi mitti), jo article tayyar ho sirf woh Submit ("Submit 1 article to Incharge").
- ↩ Changes (Incharge/Admin): article foran wapas, chat ka box Reply ki tarah article ke quote ke saath; note zaroori nahi. Customer ke liye note zaroori.
- Customer ke changes ke baad beech wale sirf "↩ Send changes to Incharge / designer" (pop-up ya chat se, customer ka message forward ki shakal mein, ✕ se hata sakte); purani picture dobara customer ko nahi ja sakti.
- Customer chat: har bheje article ke neeche Request changes / ✓ Approve; customer ke jawab (Rev number ke saath) dono chats mein.
- Admin: nayi mockup par title ke saath green "→ Assign to Incharge" (ek click). "Latest note" box hata diya.
- "Now with": har holder alag line (✏ Designer 1 · Article 1, 3 / Incharge · Article 4 (not assigned)); list mein ginti ke saath. Status "Submitted by <designer>", request-wide Rev hata diya.
- Mockup wizard: Front hamesha khula; Back, Right sleeve, Left sleeve, Other buttons se khulte (✕ tak khule); "+ Add another article" pop-up cards ke neeche.
- Migrations: 0028 article stages, 0029 article designers + peer chats, 0030 drafts, 0031 sleeves/other.
- Test data: mockups MR-1100…MR-1104 mitaye (specs/patterns/size charts ko haath nahi lagaya). Abhi koi mockup nahi; order OR-2059 baqi.

**Isi din baad mein (sab commit, aakhri `94762ce`):**
- Admin ka green "→ Assign to Incharge" ab pop-up kholta hai: customer ka **aakhri** chat message forward (na ho to overall notes; ✕ se hata sakte) + optional note.
- Inbox: designer ka ya Admin ka Incharge ko message → request Incharge ke Inbox mein, jab tak Incharge us chat mein jawab na de ya "✓ Mark as handled" na dabaye. Har bhejne wala alag gina jata hai (`designer_waiting`, migration 0032).
- Backs: Incharge/Admin ke article-wise wapas bhejne ginte hain; customer ke changes aage dena nahi ginta.
- Forward wala quote: wahi 3 line ki height, lamba ho to scroll bar.
- Rev: har article ka version brackets mein, list mein "(2.2) (1.1) (1)" (hover par sab) aur panel mein "Article 1 (2.2), …".
- e2e `tests/e2e/article-approval.spec.ts` likha aur chala (2 designers, 1.1 / 2.1, Inbox, pass on, approve): **pass**.
- Orders mitaye (OR-2059), order counter 1001 aur shortfall counter 1 par (migration 0033).
- Order wizard: har approved article ka alag tile; search (team, MR no., article, product); "✓ Select all of MR-…"; naye 30 tile + "Show more".
- "+ Old design" box (sab se pehle): customer article + purani pictures + note de, order seedha J&S ko. Aage ka flow sirf save (neeche 9).
- Order sheet: "⬇ Download template" section ke upar daayen; "Sizes only" hata diya; "⬆ Upload Excel" ya "✍ Fill the form" (template ki table); picture upload nahi.
- Form: size type bhi ho sakta; **Size aur Qty dono zaroori** (khali Qty laal); "+ More columns"; alag "pieces" block nahi.
- Template `public/Standard_Order_Template.xlsx`: Qty column (Size ke baad), misaal wali rows mein "DUMMY", aisi sheet upload par mana; READ ME mein hidayat. Submit par Qty wali row utni rows ban jati hai (ek row = ek piece).
- Download hui Excel "Protected View" mein khulti hai (Windows/Excel ki hifazat, "Enable Editing" dabayen); file par koi lock nahi.
- Tests: 274 pass, tsc, eslint saaf.

**Pending (013):**
1. ~~Browser test~~ (aap ne kar liya) aur ~~e2e article-approval~~ (pass). Baqi: poori e2e suite + `npm run build` (dev server band kar ke). Purane `mockup-workflow.spec.ts` / `order-request.spec.ts` (Shorts, Sizes only) purane flow ke hain: hatana ya naya karna, poochna hai.
2. Customer ki apni Excel mein Qty column na ho to abhi har row = 1 piece. Mana karna hai ya aese hi? (poochna hai)
3. Mockup pattern ki picture abhi sirf Front/Back; sleeves ki picture chahiye to Articles/Styles admin mein alag kaam.
4. Designer ki purani pictures par ✕ refresh ke baad yaad nahi rehta (nayi uploads rehti hain) — chahiye to bana dein.
5. Purani session ki un-submitted uploads Cloudinary par pari ho sakti hain (record nahi) — safai ka tareeqa chahiye to.
6. ADR: per-article holder / designer per article / per-designer chats (`/sp.adr`) — aap ki marzi.
7. 013 ke baad 008 + 011 + 009 + 012 + 013 ka `main` mein merge.
8. **Go-live (production) par:** saara test data mitana (pehle list dikha kar, haan ke baad) aur number dobara shuru: mockup **MR-1001**, order **OR-1001**, shortfall 1. 2026-10-28 ko orders mita kar order counter 1001 aur shortfall counter 1 par reset kar diye (migration 0033: naya database bhi OR-1001 se); mockup counter abhi 1107 par, go-live par reset.
9. **Old design orders (sirf save, abhi kuch nahi banana):** "+ Old design" order wizard mein ban chuka (commit `9b7989b`). Aage ka faisla: customer ke add karte hi mockup **nahi** banega, sirf order dene par; order par saaf likha ho "Old design"; Admin aam tareeqe se aage de; phir Incharge ka kaam ke us design ki asal (office wali) pictures order mein lagaye — lagaye ya na lagaye. Baad mein tay karna: kya yeh pictures dobara istemal ke liye approved mockup banen.

## Abhi ka kaam / Pending list (2026-10-26)

**Sab se pehle (bohot zaroori):**
1. ⚠️ **Commit nahi hua:** 011 ke fixes, 009 notifications, chats, test print, sab bina commit ke `012-test-print` branch par para hai. Commit karna.
2. **e2e tests chalana:** `mockup-workflow`, `filing-workflow`, `order-request`, `admin-users`, `staff-access` (sab update ho chuke, chale nahi). Phir poori suite + `npm run build`.
3. Phir 008 + 011 + 009 + 012 `main` mein merge.

**012 Test print:**
4. T006 order ki tasveerein local server par (upar dekhein).
5. T008 e2e + commit.

**Chhote kaam / mashware (aap ne haan nahi kaha abhi):**
6. Mockups / Orders / Submitted lists mein **Active / Done** chips (purana kaam chhupane ke liye).
7. Incharge ka "Approve · send to Admin" button bhi forward se (Admin jaisa) — poochna hai.
8. Chat mein ✓✓ "parh liya" nishaan (customer ke liye).
9. Chat tasveeron ke liye Cloudinary thumbnail (tez load).
10. Designer ka Incharge ko message → Incharge ke **Inbox** mein bhi (abhi sirf bell).
11. Admin ke paas mockup "Reopen" (ghalti se approve).
12. Orders list mein **Deadline column** + 3 din se kam par laal nishaan; customer ko "In production" ke neeche deadline.
13. Mockup request mein bhi "Needed by" → Deadline zaroori? (poochna hai)
14. Neon: transaction ke liye connection dobara istemal (har save ~0.5s tez).
15. Purane "notification nahi mili" wali request list se gayab ho to "MR-xxxx is no longer in this list" ki line.

**Bade features (baad mein):**
16. **009 baqi:** email (Resend), production ke bell, Admin Overview tiles.
17. **010 Offline / sync:** office local server par production; dispatch ki khabar cloud tak (customer ko "Dispatched").
18. Office laptop par `\\srv-1\F\JNS Portal` folder ka test (001 T060).

## Customer ki tabdeeliyan (2026-10-24)

- Mockup request wizard ab 2 pages ka hai, "Details" page hata diya. (`d1550c3`)
- Categories ki jagah ab sport ke hisaab se product tiles (shakal ke saath) hain (011).

## Ye bhi baqi hai

- Office laptop par `\\srv-1\F\JNS Portal` folder ka test (001 T060, `specs/001-foundation-auth-shells/quickstart.md`)
- Testing ke liye Neon ki alag branch: agar koi live app isi database se juri ho to (abhi `.vercel` aur git remote nahi hain).

## Chalane ka tareeqa

`README.md` dekhein: `npm run dev`. Customer: http://localhost:3000/login · Staff: http://localhost:3000/staff/login

## 014: Order parts + On hold (2026-11-06, branch `014-sub-orders`, spec `specs/014-sub-orders/`)

Migration 0047 has been applied. It adds the holder values `hold` / `cancelled` and the request columns `order_group`, `group_code`, `part_no`, `hold_item_id` and `packed_at`.

**Done:**
- Every order is split into parts, one per article: OR-n-1, OR-n-2, … Each part goes through production on its own.
- In "Choose mockups", articles whose design is not approved yet show "⏳ Design pending". Their part is created **On hold**: it is not in the Inbox and no one can move it.
- The picture of a held part gets the watermark "ON HOLD · Mockup not approved yet". The picture shown is the latest sent Rev, otherwise the reference picture, otherwise the mockup pattern.
- Staff Orders list: a "⏳ On hold" chip, part rows marked with "↳", and held parts shown grey with a pill. The banner says where the design is now. Admin can use "Cancel this part" (a note is required).
- Release: as soon as the design is approved (by the customer, or recorded by Admin), the part goes to Admin's Inbox. The bell says "Design approved, ready to start".
- Admin gets one bell per order: "New order request · 3 parts (1 on hold)".
- Dispatch: a packed part waits for the other parts. When the last part is packed, all of them are dispatched together. Admin can use "Dispatch packed parts now" (a note is required).
- Customer: OR-n opens one order page listing all its parts. The orders list shows one row per order.
- Wizard:
  - Mistakes show under their own field.
  - The Review step lets you open each article's sheet: 10 rows, then "Load more".
- Fix: add-on reuse now uses print files of the same article only.

**Pending:**
- T023: e2e `tests/e2e/sub-orders.spec.ts` (not written yet).
- T028: run the full e2e suite (`order-request.spec` now needs part codes).
- The owner's browser check.

## 2026-11-06 (shaam): Test print, shortfall, top buttons — yahin se kal continue karna hai

Branch `014-sub-orders`, **abhi tak commit nahi hua**. Migrations 0047–0051 Neon par lag chuki hain (0050 `shortfall_piece.row_no/part`, 0051 file scope `tp_photo`). Unit tests: 318 pass, typecheck + lint saaf. Browser check owner karegi.

**Order dena (Admin / Incharge):**
- Panel ke upar **→ Assign** (mockup jaisa): Admin → Filing Incharge (default) ya seedha Filing Designer; Incharge → designer. Chat mein sirf **Send**, hand-over ka button nahi.
- Naye design ke pehle order par **Print: Test print first / Full order** (Admin ka faisla). Add-on hamesha full order.
- Panel mein "From mockup: MR-1001 · Article 3 · Short" aur "Print" ki line. Type tag: **NEW ORDER / ADD-ON / MOCKUP** + TEST PRINT.

**Test print ka flow:**
1. Designer 1 size ki file → Incharge upar **Send test print**: Printing (default) ya Cutting; neeche "↩ Back to designer".
2. Sample Printing → Transfer → **Cutting** → wapas Incharge (Cutting par button "Send to Designing").
3. Incharge **📷 Send photos to Admin** (Make main ke saath) ya "↩ Back to designer" (sample theek nahi).
4. Admin **Send test print to customer**. Customer ko chat + order card mein "Your test print · Rev n" (bilkul "Your mockup" jaisa), ✓ Approve / Request changes, Earlier revisions.
5. Customer koi bhi bheja hua Rev approve kar sakta hai. Approval ke baad har Rev par "Request a change" / "Request approval" (mockup ka ChangeRequestBox) → Admin **⚠ Change request**: Accept / Decline (owner ne option **b** chuna: hamesha allowed).
- Numbering mockup jaisi: Incharge ka back = point (1 → 1.1), customer ke changes = poora number (→ 2.1). Customer ko sirf poora number. Lists ka Rev column bhi yahi.
- OR-1001-1 ka data haath se theek kiya: 3 photos `tp_photo` Rev 1 ki copy, aur customer ke changes ka chat message.

**Production / shortfall:**
- "Your action" box hata diya (order aur shortfall dono). Upar **✈ Send to …** (ek click, no note) aur **⚠ Shortfall**.
- Shortfall right side panel mein: ghalti (Designing + current stage tak), poori sheet ek line per piece, tick karke us ke neeche part (parts product ke Admin wale), number **OR-1001-1-S1**. Preview mein shortfall wale pieces kate hue + "→ S1"; merge ke baad normal. Production ko Excel / customer file download nahi.

**UI:** side panel 42% width, font 15px, zyada padding. Progress steps, article steps, spinner phir gol (`keep-round`). Customer wording: "⏳ Mockup not approved yet" vs "🧪 Test print · waiting for your approval".

**Kal ke liye (pending):**
1. Owner browser check (test print ka poora chakkar Rev 2 tak, shortfall, Assign pop-ups).
2. Owner ka jawab: customer ke liye "Sent to customer" ki jagah "Sent to you" / "Not chosen"? (mockup + test print dono)
3. **Commit** 014 (owner ki reference files ke baghair: "All Mockup White/", "mockup 3D patterns and specs/", "All Category…xlsx").
4. E2E tests update + run: shortfall (SF-### → OR-…-S1, naya form, top buttons), order-request (part codes), test print, "Your action" box ab nahi hai.
5. Chhote: child shortfall form abhi purani fixed parts list use karta hai; shortfall number per-order count+1 (ek waqt do report par takra sakta hai).

## 2026-11-11 — kal (12 Nov) yahin se continue karna hai

**Kal ka pehla kaam:** `specs/015-revision-cleanup/plan.md` (mockup: patti se code hatana, andar ke back ki tasveerein
overwrite (cloud se bhi), sirf customer ko gaye Rev 1/2/3 rakhna, "sent back N times" ki ginti). Shuru karne se pehle
plan ke "Risks / decisions" owner se poochne hain.

**Aaj kya bana (branch `014-sub-orders`, commit nahi hua; migrations 0055–0058 lag chuki):**
- Order wizard: tiles par "Ordered in / Delivered in / Not ordered yet" + chips; Fabric ke baad Colors (Normal/Neon).
- Old design: team name, Make main; order dete hi approved MR (har team ka), staff office pictures laga sakte hain,
  Add-on mein aata hai; "Old design" tag.
- Order sheet reader: ek sheet mein kai hisse (title + heading) — preview file jaisa, pieces sahi.
- Machine (designer chunta hai, sirf Checker badal sakta hai); Admin Assign par Deadline date; Priority alag.
- Printing: Download (Downloads mein har order ka folder; test print "- Test print"), approved mockup (patti kati,
  Show more); Transfer/Cutting ke apne panel fields aur list columns (Print date / Transfer date, Rev, Categories,
  Products…); Printing/Transfer/Cutting queue par tabs All / Shortfall / Test print (counts), sidebar Shortfalls hata.
- Camera role (mobile): Cutting → Camera + Filing Incharge (Received / Not right); Camera photos → Admin; Admin ↩ Back
  (Incharge default / Designer / Camera). Camera account: username `camera`.
- Test print: patti `J&S · OR-… · Test print Rev n` (code nahi); server par `test-print-rev-n` folder (andar ke back
  overwrite); staff card ek, "Test print revisions (n)", "sent back N times in all".
- 404 page, 12-hour time (AM/PM), Old design / ordered status, etc. Details: PHRs 0314–0363 in
  `history/prompts/014-sub-orders/`.

**Test data:** OR-1006-1 customer ki approval par (Test print Rev 3). OR-1003/1004/1005 delete ho chuke.
**Pending:** owner browser check; e2e update + run; commit (owner se pooch kar).

## 2026-11-12 — 015 revision cleanup (mockup)

- Mockup Rev sirf customer ke round se, **0 se shuru** (Rev 0, Rev 1, Rev 2); staff ko bhi 1.1 / 2.2 nahi.
- MR side panel "Sent back": har article + designer ki line (`A1 · 3 · Hira`), sirf andar ke back; card wali ginti hata di.
- Andar ke back ke baad designer ka naya submit: customer ko na gayi purani tasveerein cloud se delete; DB row "replaced"
  rehti hai, chat mein "↩ sent back · pictures replaced by the next ones". Card par "sent back N times in all".
- Patti: `J&S · MR-1001 · A1 · Rev 0` (code # hata).
- Saara mockup/order test data delete (MR-1001…1003, OR-1001…1006 + 73 cloud files); numbering phir MR-1001 / OR-1001.
- **Pending:** owner browser check; `\srv-1` par purane order folders owner khud mitayein; e2e update + run; commit.
- **Pending (owner: "dekhty hen"):** order panel/list line "19 pcs · 3 in shortfall S1 · 16 moving" so Receiving and later stages know how many pieces came.
