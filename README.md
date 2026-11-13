# EcBiz

Cambridge 0264 Business Studies revision platform (Vite + React + Tailwind).

**All student data — accounts, marks, coins, streaks, progress — lives in one Google Sheet.** There is no database, no Clerk, and no Supabase.

## How sign-in works

Students sign up and sign in with:

- **Student number** — exactly 6 digits, used as the username
- **Password** — chosen by the student, at least 6 characters, no breach checks

The Apps Script backend (`apps-script/Code.gs`) checks the credentials against the `Users` tab. Passwords are stored as salted, iterated SHA-256 hashes — never plaintext — and five wrong attempts locks that account for 15 minutes.

After a successful sign-in the browser receives an HMAC-signed session token (30 days). Every read and write sends that token, and the access code is taken from the token rather than the request, so knowing someone's 6-digit number is not enough to read their row.

## Setup

### 1. Create the spreadsheet

One spreadsheet, three tabs, these exact header rows (one value per cell):

**`Users`**

```
access_code
name
password_hash
salt
failed_attempts
locked_until
created_at
updated_at
```

**`Students`**

```
access_code
student_id
name
coins
streak
time_spent_sec
mcq_completed
mcq_errors
two_mark_scores
four_mark_scores
six_mark_scores
eight_mark_scores
twelve_mark_scores
missed_marks_breakdown
topical_log
recommended_focus
updated_at
```

**`Progress`**

```
access_code
coins
streak
unlocked_themes
progress_json
updated_at
```

The script creates any missing tab or header automatically, so you can also just create the spreadsheet and let it fill in the headers on first use.

Keep the spreadsheet **private** — do not share it with students. They only ever talk to the Web App, which checks the session token.

### 2. Deploy the Web App

1. In the spreadsheet: **Extensions → Apps Script**.
2. Delete the placeholder code and paste all of `apps-script/Code.gs`.
3. Save, then **Deploy → New deployment → gear icon → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorise it (**Advanced → Go to project → Allow**).
5. Copy the `/exec` URL.

The first run creates the `ECBIZ_TOKEN_SECRET` script property automatically.

### 3. Connect the app

Put the URL in `.env.local`:

```bash
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ID/exec
```

And in **Vercel → Settings → Environment Variables** (same name), then redeploy. Vite inlines `VITE_` variables at build time, so a redeploy is required.

### 4. Test

Open this in a browser:

```
https://script.google.com/macros/s/YOUR_ID/exec?action=student&token=nonsense
```

Expected: `{"success":false,"error":"unauthorized"}`. That proves the gate is working.

## Routes

- `/` — study app (no account required; progress syncs once signed in)
- `/sign-in` — student sign-in
- `/sign-up` — creates the `Users` row
- `/dashboard` — protected dashboard, loads and saves the `Students` row

## Running it locally

```bash
npm install
npm run dev
```

Then open **http://localhost:3000**. The dev server listens on every interface (IPv4 *and* IPv6), so `localhost` works whether Windows resolves it to `127.0.0.1` or `::1`. If port 3000 is already taken, Vite prints the port it actually used — open that one. Keep the terminal window open; closing it stops the server.

If the browser shows "connection refused", the server is not running. If it loads but looks blank, open the browser console and check the first error.

## Themes and coins

The header brush button opens the theme shop.

| Theme | Cost | Look |
| --- | --- | --- |
| Daylight | free | warm paper + forest green (original) |
| Midnight | free | dark mode |
| Vintage Scholar | 150 coins | aged paper, brown ink, brass |
| Blueprint | 200 coins | cool blue drafting paper, navy ink |
| Sakura | 200 coins | blossom pink, plum ink |

Unlocking deducts coins once and keeps the theme forever. Themes are CSS variable swaps (`html[data-theme="…"]` in `src/index.css`), so every screen follows the palette without per-component work. Unlocks and the active theme live under `ecbiz_unlocked_themes` and `ecbiz_theme`, which are part of the localStorage snapshot — so they sync to the Sheet and come back on another device.

## How progress is stored

`src/lib/sheetSync.ts` snapshots every `ecbiz_*` localStorage key into `progress_json` on the `Progress` tab, and mirrors coins/streak into `Students`.

- Writes are debounced 4 s and flushed when the tab is hidden, so almost every local change reaches the Sheet.
- A failed request never overwrites the Sheet — a row is only seeded when the Sheet confirms it genuinely does not exist.
- The first time a signed-in student opens any page, a zeroed row is also created in `Students`, so the tab works as a class roster without anyone pressing the demo button on `/dashboard`.
- Coins and streak are re-read from the Sheet on window focus and every 60 s. Raise `coins` in either `Progress` or `Students` and the student's balance goes up without a reload (the app only ever raises, never lowers, from the Sheet).
- The round student avatar in the header shows the 6-digit number and a save dot (grey = waiting, amber = saving, green = saved, red = not saved). Click it for the student's name, the full save status, the Progress Ledger and Sign out. If the Sheet rejects the session token it is cleared and the student is asked to sign in again, instead of silently saving to nowhere.
- Components keep reading localStorage, so nothing else had to change.

## Resetting a student's password

Clear the `password_hash` cell for that student in the `Users` tab. They can then sign up again with the same number. To remove them entirely, delete the row.

## Security notes

- The `/exec` URL is public to anyone who has it, which is unavoidable for a static site. Login attempts are rate limited per account; data requests require a valid signed token.
- Salted SHA-256 is weaker than bcrypt. Apps Script has no bcrypt or PBKDF2, so this is a deliberate classroom trade-off. Do not store anything you would not be comfortable losing in the Sheet.
- Session tokens expire after 30 days and are invalidated by clearing the browser's localStorage.
