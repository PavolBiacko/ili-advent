# Ili's Advent Calendar 🎄❤️

24 gifts, one per day. Each day unlocks at **00:00 Turkey time** (UTC+3).
Three languages (TR / EN / SK). Two accounts: `admin` (edits the gifts) and `ili` (opens them).

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. The project is TypeScript; `npx tsc --noEmit` checks the types.
Logins and settings come from `.env.local` (never committed;
see `.env.example` for the names).

On your computer, texts, photos and videos are always saved in the `.data/` folder, even if
`.env.local` has a `BLOB_READ_WRITE_TOKEN`. Only the app deployed on Vercel uses the Blob
store, so nothing you try locally changes the real gifts or counts towards its limits.
In dev mode there is a **⏱ DEV** button (bottom left) to travel in time and watch a day
unlock. It does nothing in production.

## Deploy on Vercel

1. Push this folder to a new **private** GitHub repository.
2. In Vercel: **Add New → Project**, import the repository and deploy. The settings Vercel
   detects for Next.js are correct; change nothing.
3. **Storage → Create → Blob**, choose **Private** access, and connect it to this project.
   Vercel adds `BLOB_READ_WRITE_TOKEN` for you.
4. **Settings → Environment Variables**: add `ADMIN_PASSWORD`, `ILI_PASSWORD`,
   `SESSION_SECRET` and `DEEPL_API_KEY`, using the same names as `.env.example`.
5. **Deployments → ⋯ → Redeploy**, so the new settings take effect.

## Where things are

| What | Where |
| --- | --- |
| All on-screen text (3 languages) | `i18n/translations/{tr,en,sk}.ts` |
| Year, time zone, number of days | `lib/config.ts` |
| Logins | `lib/users.ts`, with passwords in environment variables |
| Gift part types (text, photo, video, song, coupon) | `lib/blocks.ts` and `components/blocks/` |
| Calendar page | `components/Calendar.tsx`, `GiftTile.tsx`, `Countdown.tsx` |
| Coupons page and what happens to a collected coupon | `components/CouponsPage.tsx`, `lib/coupons.ts`, `app/api/coupons/` |
| Gift popup | `components/GiftDialog.tsx` |
| Admin view | `components/AdminPanel.tsx` |
| Loading placeholders | `components/Skeletons.tsx`, used by the `loading.tsx` files in `app/` |
| Look and animations | `app/globals.css` |
| Storage (Vercel Blob or the local folder) | `lib/storage.ts` |

## Adding a new kind of gift part

1. Add its type to the `Block` union and an entry to `BLOCK_SCHEMAS` in `lib/blocks.ts`
   that says how to create and clean its data.
2. Create `components/blocks/<Name>Block.tsx` exporting a `View` (what she sees) and an
   `Editor` (what you see in admin).
3. Register it in `components/blocks/index.tsx` with an icon.
4. Add its name under `blocks.<type>` in each translation file.

The admin **Add** buttons, saving, the preview and the gift popup pick it up automatically,
and `npx tsc --noEmit` points at anything you missed.

## Security notes

- She can't open locked days early: the server refuses a locked day's text, photos and videos,
  whatever the browser does.
- Photos and videos are in a private Blob store. Photos are only served through this app
  after login. Videos are too big for that, so after the same check the app hands out a
  signed link that expires after two hours.
- Videos can be up to 200 MB each (`MAX_VIDEO_MB` in `lib/blocks.ts`). They count towards
  the Blob store's storage and traffic limits on your Vercel plan.
- Unlock times use the server's clock, so a phone with the wrong time changes nothing.
