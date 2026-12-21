# Sundial: the House shows the day

![Sundial on the kitchen tablet and on phones](sundial-screens.png)

Sundial turns a tablet on the kitchen bench into "the House". The kids can see what's happening now and next without asking. When someone's bored, the House deals 3 ideas. It gives the same answer to "Can I…?" whichever grown-up is home. It works offline, has no accounts, and keeps everything on your devices.

**What's inside:** 4 day rhythms (Home, Hot, Rainy, Cosy) plus Out & About and Beach modes. 98 activities using things you already have: 65 are quiet enough for Bub's nap, 26 are for both kids together and 41 carry a supervision flag. Also 10 House answers, 5 starter rules, 5 summer collections, a 16-item family bucket list, picture checklists, a turn timer and a "Sort it out" helper.

---

## Getting it onto your devices (about 15 minutes, once)

### Step 1: The web address

Sundial is hosted free by GitHub Pages, from the `docs` folder of your `sundial` repository:

**https://samhughes05marr.github.io/sundial/**

Only the app's code is public. Your family's information never goes there: it lives only on your devices.

*If you ever need to switch hosting back on: repository **Settings ▸ Pages ▸ Deploy from a branch ▸ main ▸ /docs ▸ Save**.*

### Step 2: The kitchen tablet, "the House"

**iPad. Important: install first, then set up.** Safari and the home-screen app keep separate storage, so set up inside the installed app.

1. Open your link in **Safari**.
2. Tap **Share** ⬆︎ ▸ **Add to Home Screen** ▸ **Add**.
3. Close Safari. Open **Sundial from the home-screen icon** and do the setup there (about 4 minutes, 20 taps).
4. Keep it awake while it's plugged in: **Settings ▸ Display & Brightness ▸ Auto-Lock ▸ Never**. Then in Sundial, turn on **Grown-ups ▸ Family ▸ Keep the screen on**.
5. Optional but worth it: **Guided Access** (Settings ▸ Accessibility ▸ Guided Access). Triple-click the side button inside Sundial and the kids can't leave it for YouTube.
6. Turn the volume up a bit. The House reads things aloud for your 5-year-old and chimes when timers end.

**Android tablet:** open the link in **Chrome** ▸ **⋮** ▸ **Install app** (or **Add to Home screen**). Optional: **App pinning** (Settings ▸ Security) does the same job as Guided Access.

### Step 3: Save your first backup

**Grown-ups ▸ Family ▸ Save a backup.** On iPad, choose **Save to Files** (iCloud Drive) or AirDrop it to your phone. The Today screen reminds you once a week.

### Step 4: Your phones (optional)

These are handy for outings (deal cards at a café) and as a spare if the tablet breaks.

1. Open the link on your phone ▸ **Add to Home Screen** ▸ open it from the icon.
2. Tap **I have a backup file** and pick the backup from Step 3.

**Phones are copies.** A change made on a phone doesn't reach the tablet (see "Why no sync" below). Change rules and answers on the House, together.

---

## Every day (under 2 minutes)

- **Morning (about 30 seconds):** Grown-ups ▸ Today. Choose who's on, the day (Home or Cosy), the weather, and "I'm working" if you need it. Then **Done, back to kids**.
- **During the day:** tap **Bub asleep / Bub is awake**. Going out? **Out & About** or **Beach**, then **We're home**. Running behind? **+30 min**.
- **Forgot?** It still works. It moves along on your usual times and keeps yesterday's weather (and asks you to check it).

## Why no sync in version 1

| | One House tablet + backup file (what you have) | Live sync between devices |
|---|---|---|
| Privacy | Nothing leaves your devices | Kids' data sits on someone's server |
| Cost | Free | Usually a paid service or account |
| Same answers from both parents | Yes: one screen, one set of rules | Yes, if it works |
| Can break | Almost nothing to break | Logins, outages, conflicts |
| Downside | Phones are copies; tap the tablet for Bub/working | None of these limits |

A single shared screen also does part of the job: both parents look at, and follow, the same House.

## Privacy

- No accounts, ads, analytics or tracking. The app's own security settings block it from contacting any other website.
- Nicknames only. Everything is stored on the device, in the browser's storage for this app.
- The PIN is a kid gate, not bank-grade security. A forgotten PIN is reset with a two-digit times-table question.
- Deleting the app from the home screen deletes its data, so keep a backup.

## If something goes wrong

- **Forgot the PIN:** on the PIN screen, tap **Forgot the PIN?**, answer the sum, and choose a new one.
- **The kids learned the PIN:** Grown-ups ▸ Family ▸ **Change PIN**.
- **New tablet:** backup on the old one ▸ install on the new one ▸ **I have a backup file**.
- **It looks out of date after an update:** close Sundial completely and open it twice.

## Updating it later

Ask Claude for the change. It pushes to the repository and GitHub republishes within a minute or two. Devices pick up the new version the second time Sundial is opened. Each version changes the name in `docs/sw.js` so phones know to refresh.

You can also do it by hand: on github.com, open the `docs` folder ▸ **Add file ▸ Upload files**.

## What's in the folder

Everything in `docs/` is the app itself. GitHub publishes the folder called `docs`.

| File | What it is |
|---|---|
| `docs/index.html` | The page itself |
| `docs/js/app.js` | How the app works (the day engine, the deck, Ask the House, the screens) |
| `docs/js/content.js` | Rhythms, rules, answers, checklists, collections and guides. Edit words here |
| `docs/js/activities.js` | The 98 activities |
| `docs/css/app.css` | The look |
| `docs/sw.js`, `docs/manifest.webmanifest`, `docs/icons/` | What makes it installable and work offline |
| `docs/fonts/` | Fredoka and Nunito (free fonts, SIL Open Font Licence), stored with the app |

`tests/` holds the scripts I used to test it as a tired parent at 7am, a bored 8-year-old at 2pm and a 5-year-old who can't read, at phone and tablet sizes. They also check that every moment of every day type has at least 3 activity cards. You don't need them to use Sundial.
