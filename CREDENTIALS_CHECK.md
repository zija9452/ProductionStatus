# Credentials check (repo aur live site)

**Date:** 2026-11-28 · **Branch:** `main` · Is check mein sirf files parhi gayin, kuch badla nahi gaya.

## Natija

Repo mein koi asli password ya key nahi mili. Repo private bhi hai: GitHub par bina login check kiya, bahar walon ko nahi dikhta.

Lekin **live site par do khatre** mile jo repo se bahar hain. Neeche "Karne wale kaam" dekhein.

## Kya check hua

- Repo ki saari 1858 files: code, docs, 1000+ PHR, Word aur Excel files.
- Poori git history ke 15 commits, taake agar koi password likh kar baad mein mitaya gaya ho to wo bhi mil jaye. Purani Word/Excel versions bhi dekhi gayin.
- `.env` files, git remote URL, aur wo code jo browser tak jata hai.
- Jo bhi value mili use chhupa kar (mask kar ke) dekha gaya. Is file mein koi asli value nahi likhi.

## Ye sab theek hai

| Cheez | Haal |
|---|---|
| `.env.local` (database password, login secret, Cloudinary, Firebase key, super admin password, Vercel token) | Git ignore karta hai, history mein bhi kabhi commit nahi hui |
| `.env.example` | Sirf khaali ya namoone ki values |
| Git remote URL | Is mein koi token nahi. Windows ka credential manager use hota hai |
| Kiosk ke screenshots (QR enrollment token, admin email) | `.gitignore` mein hain, kabhi commit nahi hue |
| `.vercel`, `test-results`, `.data`, `.claude/settings.local.json` | Kabhi commit nahi hue |
| Browser tak jane wali values | Sirf `NEXT_PUBLIC_FIREBASE_*` (Firebase ki web settings, jo hoti hi public hain). Server ke secrets browser tak nahi jate. `next.config.ts` mein koi `env` block nahi |
| ZKPortal | Comm Key 0 hai, yaani koi password hai hi nahi. Sirf IP likha hai |
| Wi-Fi | Sirf naam (SSID) likha hai, password nahi |
| `kiosk-adb/platform-tools/makedeviceowner.bat` | Sirf install ki commands hain, koi token nahi |

## Karne wale kaam

### 1. DEV switcher ki key live site par (sab se bara khatra)

`PROGRESS.md:85` aur `:110` ke mutabiq `TEST_SWITCH_KEY` Vercel par laga hua hai, aur "launch se pehle hatana" wala kaam abhi baqi hai.

- Jis browser mein `/dev/unlock?key=...` ek baar khul jaye, wo **90 din tak kisi bhi user, Admin samet, ke account mein bina password ja sakta hai**.
- Key repo mein nahi hai. Lekin wo URL ke andar jati hai, is liye jis phone ya PC par use hui us ki browser history mein mehfooz reh jati hai.
- Vercel is PC se check nahi ho saka, kyunke yahan Vercel CLI install nahi hai.

- [ ] Agar app ab asli kaam mein hai to Vercel → Settings → Environment Variables mein se `TEST_SWITCH_KEY` delete karein aur redeploy karein. Switcher khud band ho jayega, code mein ye intezam pehle se hai (`src/lib/auth/dev-auth.ts`, `src/app/dev/unlock/route.ts`).

### 2. Test password repo mein hai, aur tests live database par chalte hain

- Test password `tests/e2e/fixtures/users.ts:15` mein likha hua hai.
- Tests wahi database use karte hain jo `.env.local` mein hai (`playwright.config.ts:4-5`). `PROGRESS.md:79` ke mutabiq live site bhi yahi database use karti hai.
- Tests 16 jagah **Admin** role wale `e2e…` users banate hain. Jab tak test chal raha ho, ya test beech mein ruk jaye aur users delete na hon, ye accounts live site par usi password se khul sakte hain.
- Database khud check nahi ho saka, kyunke query chalane ki permission nahi mili.

- [ ] Admin → Users mein dekhein ke koi user `e2e` se shuru to nahi hota. Mile to delete ya disable kar dein.
- [ ] Pakka hal: tests ke liye Neon ki alag branch ho, taake tests live data ko chhuen hi nahi. `PROGRESS.md:376` mein ye kaam pehle se likha hai.

## Aage ke liye

- Jab Admin machine ka Comm Key set kare, wo number `ZKPortal/zk_portal.py:19` (`COMM_KEY = 0`) mein mat likhwana, warna repo mein chala jayega. Use `.env` se parhwa denge.
- Har prompt PHR file mein lafz ba lafz save hota hai aur PHR repo mein jati hai. Is liye chat mein kabhi koi password ya key paste na karein.
