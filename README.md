# Ili's Advent Calendar 🎄❤️

24 gifts, one per day. Each day unlocks at **00:00 Turkey time** (UTC+3).
Three languages (TR / EN / SK). Two accounts: `admin` (edits the gifts) and `ili` (opens them).

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. Logins and settings come from `.env.local` (never committed;
see `.env.example` for the names).

Without `BLOB_READ_WRITE_TOKEN`, texts and photos are saved in the `.data/` folder.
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
| All on-screen text (3 languages) | `i18n/translations/{tr,en,sk}.js` |
| Year, time zone, number of days | `lib/config.js` |
| Logins | `lib/users.js`, with passwords in environment variables |
| Gift part types (text, photo, song) | `lib/blocks.js` and `components/blocks/` |
| Calendar page | `components/Calendar.jsx`, `GiftTile.jsx`, `Countdown.jsx` |
| Gift popup | `components/GiftDialog.jsx` |
| Admin view | `components/AdminPanel.jsx` |
| Look and animations | `app/globals.css` |
| Storage (Vercel Blob or the local folder) | `lib/storage.js` |

## Adding a new kind of gift part

1. Add an entry to `BLOCK_SCHEMAS` in `lib/blocks.js` that says how to create and clean its data.
2. Create `components/blocks/<Name>Block.jsx` exporting a `View` (what she sees) and an
   `Editor` (what you see in admin).
3. Register it in `components/blocks/index.js` with an icon.
4. Add its name under `blocks.<type>` in each translation file.

The admin **Add** buttons, saving, the preview and the gift popup pick it up automatically.

## Security notes

- She can't open locked days early: the server refuses a locked day's text and photos,
  whatever the browser does.
- Photos are in a private Blob store and are only served through this app after login.
- Unlock times use the server's clock, so a phone with the wrong time changes nothing.
