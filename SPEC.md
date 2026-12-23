# Mandarin app: version 1 spec

**Status: draft for approval.** No app code gets written until this file and `PLAN.md` are both approved.

**In one sentence:** an app you open on your iPhone, tap once, and get the right next 5 minutes of Mandarin, even offline.

**Your feature list was cut off** after "Cards with characters, pinyin with tone…". Items marked ⭐ are my suggestions for the missing part. Cross out or add anything.

---

## 1. What kind of app

**Recommendation: a web app you install from Safari.** You open a link once, choose Add to Home Screen, and it behaves like a normal app.

| Option | Good | Bad |
|---|---|---|
| **Web app (recommended)** | Free, works on phone and laptop, no App Store, updates itself | Weaker access to iPhone speech features |
| Native iPhone app | Best microphone and speech support | Needs a Mac and US$99 a year. Without paying, the app stops opening every 7 days |
| Existing apps only (e.g. HelloChinese plus Anki) | Ready today, polished lessons and audio | Doesn't follow your plan, fit your 5-minute gaps or adjust your goal |

**Is there a better option?** If you only cared about learning, existing apps would get you most of the way today. Building your own is worth it for three things they don't combine: one plan, sessions made for interruptions, and goals that adjust to the time you really spend. If those don't matter much to you, tell me and we'll skip the build.

A native app only becomes the better choice if you later want automatic pronunciation scoring.

---

## 2. What's in version 1

| # | Feature | From |
|---|---|---|
| 1 | "Today" screen that starts the right session in one tap | You |
| 2 | Spaced repetition using FSRS | You |
| 3 | Cards with characters, pinyin with tone marks, meaning, audio and an example sentence | You, completed by me |
| 4 | Goal suggestions based on time planned and time actually done | You |
| 5 | Works offline, installs on the phone, backup file to move to the laptop | You |
| 6 | Interrupt and resume at any point, plus the 5-minute version | ⭐ (from your "short, interrupted blocks") |
| 7 | Speaking practice: listen, record yourself, compare | ⭐ |
| 8 | Tone trainer | ⭐ |
| 9 | Monthly self-check | ⭐ |

**Not in version 1:** accounts, automatic sync, AI conversation, automatic pronunciation scoring, handwriting, notifications, streaks, traditional characters, and adding your own words.

---

## 3. The screens

### Today
- One large **Start** button showing the minutes left today, e.g. "Start · 12 min left".
- If you were interrupted it says **Carry on**, and returns to the exact card.
- A smaller **Only 5 minutes** button.
- One line on your week, e.g. "4 of 7 days, 78 of 140 minutes".
- Nothing to configure or choose.

### Session
- Chunks of 5 minutes or less, in the plan's order: review, sounds, new words, speaking, reading.
- Every answer saves immediately, so closing the app never loses anything.
- One-thumb layout, with the main buttons at the bottom.
- **Can't speak now** swaps speaking for listening, and saves the speaking for later that day.

### Goals
See section 5.

### Words
- Everything you've learned, searchable by character, pinyin (tones optional) or English.
- Tap to hear it, or to flag a mistake in a card.

### Settings
- Minutes for each day of the week. Weekdays and weekends can differ.
- Pinyin on, off, or tap to show.
- Save a backup, restore a backup, audio credits.

---

## 4. How learning works

### Cards
Each word can become up to three cards, added in this order to match your priorities:

1. **Listen:** hear it → recall the meaning.
2. **Speak:** see an English prompt → say it out loud → hear the answer.
3. **Read:** see the characters → recall sound and meaning. Starts in phase 2.

The answer side always shows characters, pinyin with tone marks, meaning, audio, and a sentence. Where speech differs from the written tone, the card says so: *nǐ hǎo*, said *ní hǎo*.

After each card you tap **Missed it**, **Struggled** or **Got it**.

### Spaced repetition
- **What it is:** each card comes back just before you'd forget it. Easy ones wait weeks and hard ones return soon.
- **Algorithm:** FSRS, through the free `ts-fsrs` library (version 6.0.1, MIT licence). It uses its current model, FSRS-7, with standard settings.
- **Target:** you remember about 90% of cards when they come back.
- **Guard rails:** reviews fill at most half of a session. If more than two days' worth piles up, new words stop until it clears.

### Speaking
Listen → record → hear the two back to back → try again or move on. You judge yourself. Recordings stay on your phone and aren't uploaded.

### Tone trainer
- Hear one syllable or a pair and tap the tone you heard.
- It tracks which pairs you confuse and gives you more of those.

### Monthly check
Runs the five checks in `PLAN.md` section 7, keeps the recordings, and updates your goals.

---

## 5. Goals that adjust to you

This is the feature you asked for in the interview.

**What it uses:** the minutes you planned, the minutes you actually did, live conversation time you add by hand, and your monthly check results. The clock pauses after 60 seconds without activity, so an open phone doesn't count.

**How it works out where you'll be:**

> hours so far + (days left × planned minutes ÷ 60 × your completion rate)

Your completion rate is the share of planned minutes you did over the last 4 weeks, up to 100%. For the first 2 weeks it assumes 85% and says so.

It compares the result with the milestone hours in `PLAN.md` section 1:

| Forecast | It says |
|---|---|
| At or above the middle of the range | "On track" |
| Inside the lower half of the range | "Possible" |
| Below the range | "Unlikely at this pace" |

**If you're not on track, it always offers three choices:**

> At your current pace you'll reach about 91 hours by month 12. That's just enough for a 5-minute chat, not 10 minutes.
> - **Keep my time:** aim for a 5-minute chat
> - **Keep my goal and date:** plan 48–68 minutes a day
> - **Keep my goal and time:** allow two to three years

**Rules**
- It never changes a goal by itself. You tap to accept.
- It suggests a goal change at most once a week, and never during a session.
- Two weeks at 90% or more: it offers 5 extra minutes a day.
- Two weeks under 60%: it offers a smaller daily target.
- **Results beat hours.** Passing a monthly check early or late shifts the remaining estimates, by at most 30% at a time.

---

## 6. Content

| What | Source | Notes |
|---|---|---|
| Word list | HSK 3.0, levels 1–3, reordered as in `PLAN.md` | 5 published copies agree |
| Meanings | CC-CEDICT, a free dictionary | Shortened for beginners. Credit required |
| Word audio | [Audio-CMN](https://github.com/hugolpz/audio-cmn), real speakers | Covers **911 of 1,000** words. Credit required |
| Syllables for tones | Audio-CMN, a second speaker | All 1,707 syllable files |
| The other 89 words, and all sentences | Your iPhone's built-in Chinese voice | Computer voice. See decision 2 |
| Sentences and dialogues | Written by me, using only words you've met | **Not checked by a native speaker** |

**About those sentences:** I'll check them against the word list and grammar, but I can still produce something stiff or slightly off. Each has a flag button, and a tutor could review a batch quickly.

**Version 1 ships with weeks 1–13 (about 220 words).** Later weeks arrive as updates before you need them, so your feedback can shape them. Updates never touch your progress.

---

## 7. How it's built, in plain terms

- **Simple files, no framework:** the same approach as Sundial. Nothing to install on your computer.
- **Hosting:** GitHub Pages, free, in its own repository. Free hosting needs a public repository, so the code is visible to anyone. Your progress and recordings are never in it.
- **Your data:** stored on the phone. There's no account.
- **Backup:** one file saved to iCloud Drive, with a weekly reminder. Restoring it on the laptop makes a copy; the two don't sync. Recordings aren't included, but you can save any you want to keep.
- **Size:** roughly 10–30 MB, downloaded once.

### A conflict with Sundial to avoid
Both apps would share one web address on your laptop. When Sundial updates, its offline code deletes every saved offline file there except its own, including this app's.

- Your progress is stored separately, so it's safe.
- On the iPhone, each installed app keeps its own storage, so this shouldn't happen there.
- The new app will repair itself next time it's online, and will never delete Sundial's files. A one-line fix to Sundial would remove the problem; I won't touch Sundial unless you ask.

---

## 8. What I'm unsure about on iPhone

I can't test a real iPhone from here, so the **first thing I'd build is a one-page test** for you to open on your phone.

| Test | If it fails |
|---|---|
| Record and play back your voice in the installed app | Speaking becomes "say it, then compare by ear" |
| Chinese voice works offline | Create the sentence audio in advance as files |
| Sound plays with the silent switch on | Show a reminder to switch it off |
| Progress survives a restart and a day offline | Rethink storage before building further |

**Automatic speech recognition is left out on purpose.** Reports say it now works in installed web apps on recent iPhone software, but others describe it silently stopping after audio plays, and this app plays audio constantly. It also only guesses which words you said; it doesn't judge your tones.

---

## 9. Build order

You try each stage on your phone before I start the next.

| Stage | What you get | Your part |
|---|---|---|
| 0 | iPhone test page | Create the repository when I prompt you, open a link, tell me what worked |
| 1 | Installable app with cards, audio and spaced repetition | Use it for a few days |
| 2 | Today screen, 5-minute mode, interrupt and resume | Use it as your daily session |
| 3 | Tone trainer, record and compare | Check it's comfortable to use |
| 4 | Goals, monthly check, backup and restore | Set your real schedule |

### Version 1 is done when
- [ ] One tap from Today reaches the first card.
- [ ] Closing the app mid-card and reopening it returns to that card, with nothing lost.
- [ ] A full session works in airplane mode.
- [ ] "Only 5 minutes" ends within 6 minutes and counts as a completed day.
- [ ] A backup restores on the laptop with the same words, due dates and goals.
- [ ] Planning 20 minutes a day and doing 14 hours in 8 weeks forecasts about 91 hours and offers the three choices.
- [ ] Every card has characters, pinyin with tone marks, meaning, audio and a sentence.
- [ ] Updating the app keeps all progress.

---

## 10. Decisions for you

1. **Build it, or use existing apps?** I recommend building, for the reasons in section 1.
2. **Sentence audio:** start with the iPhone's built-in voice (free), and replace it with better computer-made audio if you dislike it. That would need an account with a speech service and might cost a little. I recommend starting free.
3. **The missing features:** are the ⭐ items right, and what did your original list have that I don't?

---

## Sources

- FSRS library: [ts-fsrs](https://www.npmjs.com/package/ts-fsrs)
- Audio: [Audio-CMN](https://github.com/hugolpz/audio-cmn), CC BY-SA 4.0
- Speech recognition on iPhone: [caniuse update, November 2026](https://github.com/Fyrd/caniuse/pull/7609), [WebKit bug 321436](https://bugs.webkit.org/show_bug.cgi?id=321436) (read through search summaries only)
- Storage on iPhone: [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/) (read through search summaries only)
- Apple fees and the 7-day limit: [Apple](https://developer.apple.com/support/compare-memberships), [Expo](https://expo.dev/blog/apple-developer-program-explained-free-vs-paid)
- GitHub Pages: [limits and plans](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
