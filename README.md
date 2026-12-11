# SKULL FACE — setup guide

Your guardian, as a real app on your phone. Free to run: no servers, no accounts, no AI bill.
Everything he learns about you stays on your phone.

---

## 1. Put him online (free, ~10 minutes)

1. Make a free account at **github.com**.
2. Click **+ → New repository**. Name it `skullface`, set it to **Public**, click **Create repository**.
3. Click **uploading an existing file**. Unzip this folder on your computer, then drag **everything inside it**
   (`index.html`, `sw.js`, `manifest.webmanifest`, and the `css`, `js`, `icons`, `audio` folders) into the page. Click **Commit changes**.
4. Go to **Settings → Pages**. Under *Branch*, pick `main` and `/ (root)`, click **Save**.
5. Wait a minute. Your app is live at: **`https://YOUR-USERNAME.github.io/skullface/`**

## 2. Install it on your phone (Android)

1. Open that link in **Chrome** on your phone.
2. Tap **⋮ → Add to Home screen → Install**.
3. Skull Face now has his own icon and opens full-screen like a normal app, even with no internet.

*iPhone:* open the link in **Safari → Share → Add to Home Screen**. Music stops when the screen turns off on iPhone.

## 3. Connect Spotify Premium (optional, ~5 minutes)

1. Go to **developer.spotify.com/dashboard** and log in with your Premium account.
2. **Create app**. Name: `Skull Face`. Description: anything.
   - **Redirect URI:** open Skull Face → ⚙ **Settings → Spotify** and copy the address shown there.
     It must match exactly, including the `/` at the end (e.g. `https://your-username.github.io/skullface/`).
   - Tick **Web API** and **Web Playback SDK**. Save.
3. Open the app's settings on the Spotify dashboard and copy the **Client ID**.
4. In Skull Face → Settings → Spotify: paste the Client ID → **CONNECT** → allow.
5. Back in Settings, pick a playlist for each moment (DAWN, FIGHT, FOCUS, WEAK, NIGHT).

If Spotify says the user isn't registered: on the dashboard open your app → **User Management** → add your Spotify email.
Spotify's rules for personal apps: the owner needs full Premium, and up to 5 people can use the app.

## 4. YouTube / YouTube Music (optional)

Settings → YouTube → paste a playlist link for each moment (the link must contain `list=`).
The video plays inside the app and must stay on screen — that's YouTube's rule.

## 5. Your own music (works with no internet)

Settings → **My Music Files** → **ADD** under each moment and pick songs from your phone.
They're stored inside the app and play offline — the best option for the gym.

## 6. His voice

His real voice is built in: 13 lines in the **Skull Face** voice you designed on ElevenLabs, plus three rock stings
and a 25-second rock intro (all in the `audio` folder, and they work offline).

- **VOICE** — his ElevenLabs voice for every built-in line; anything else he says uses your phone's voice, made deep.
- **ROCK** — the ElevenLabs guitar stings instead of words.
- **SILENT** — nothing.
- Want a different take? Settings → Voice & Sound → **REPLACE** next to any line. Your upload wins over the built-in one.
- The summoning starts on **TAP TO SUMMON HIM** — your tap starts the intro music as he rises.
- **Background sounds** — each screen has its own seamless ElevenLabs loop: wind and a distant forge on Dawn,
  a war-drum heartbeat on Summon, a deep cave hum on Mind, night wind and a temple bell on Judgment.
  They fade between screens, dip when he speaks, go quiet while your music plays, and pause when you leave the app.
  Settings → Voice & Sound → **BACKGROUND SOUNDS** on/off and volume.

## 7. How he learns (the offline brain)

He watches what you **do**, not what you say:
- which weekday you go soft on, and which oath you keep dodging (it moves to the top of your list)
- your streaks and best streaks
- what you summon him for most often
- which songs you skip (3 skips and they're out) and which ones you finish workouts to

Find all of it under **MIND → What I've learned about you**. Tell him things directly:
“remember …”, “I will …”, “how am I doing”, “I'm tired”.

**The Deep Mind (free AI):** MIND → **COPY & OPEN CLAUDE** packs your whole record into a message.
Paste it into Claude and you get a full AI read of your patterns, free with your Claude account.

## 8. The Program — the Boyka path

The **PROGRAM** tab (second icon) is your whole plan, animated and explained.
- **TODAY:** today's session with the warrior demonstrating each move, every exercise with its sets × reps,
  and a **BEGIN SESSION** button. Below it: morning stretch, night wind-down, kick flexibility, your looks checklist and what you should be doing *right now*.
- **TRAIN:** the full week (Mon upper strength · Tue kicks & flex · Wed legs & power · Thu fight conditioning · Fri full body · Sat flex & skill · Sun rest).
  Tap any exercise for a big animation, why it matters, step-by-step how, his cues and the mistakes to avoid.
- **STRETCH:** three guided routines plus every stretch explained.
- **LOOKS:** an 8-item daily checklist (AM + PM) and seven pillars: build, skin, grooming, posture, teeth, sleep, style, plus how to eat to grow.
- **DAILY:** your weekday hour by hour, from 05:40 to lights out, linked to your oaths.

**12 weeks, 3 phases:** FOUNDATION (weeks 1–4), FORGE (5–8), FURY (9–12). Sets and reps go up by themselves each phase,
then the path starts again. Week 1 is the day you sealed the pact.

**Guided sessions:** he shows each move, counts your sets, times holds and rests (beeps on 3-2-1), talks you through it and keeps the screen awake.
Tap **DONE** after a set of reps, **+15 S** if you need more rest, **HOW** to see the move explained, **✕** twice to quit.
Finish a session and he ticks your TRAIN oath. Finish all eight looks items and he ticks LOOKS.

No equipment? Every move that needs a dumbbell or a bag tells you what to use instead (backpack of books, shadowboxing).

## 9. Summon — the Battle

When something is pulling you down, open **SUMMON** and **press and hold the sigil** until he rises.
Pick what's attacking you (scrolling, junk food, skip gym, skip study, quitting, anger). It becomes a shadow enemy with a health bar.
- Each action he orders you to do is a strike (−35). Tap it when you've **actually done it**.
- The **urge wave** runs for 90 seconds. Urges rise and pass; when the wave breaks, the enemy takes damage too.
- Kill it and it goes on your **war record**. Lost? Tap **IT GOT ME THIS TIME** — honest losses teach him too.
- He learns **when** each enemy comes for you. Once he sees a pattern he warns you an hour before, every day.

## 10. Ascend — become the ascended warrior

The **ASCEND** tab (4th icon) is the path for your mind, body, craft and spirit.
- **Four realms, 24 scrolls**, each with an animation, the idea, a practice for today and a **7-day trial**.
- Accept up to **3 trials** at a time. Tap **I DID IT TODAY** each day; 7 days = mastered.
  Some tick themselves: winning a battle (Ride the wave), finishing the night stretch (Flexible is powerful, Armour of calm), sealing the day in Judgment (Never miss twice).
- **Seven ranks**: Initiate → Squire → Warrior → Veteran → Champion → Warlord → Ascended.
- **Your power** chart shows which realm is weakest, from your trials, oaths, sessions and battles of the last two weeks.
- The **Warrior's Code** at the bottom — he'll read it to you.

## 11. Body progress

PROGRAM → **BODY**: log your weight (Sunday mornings), measurements every 2 weeks, and front/side/back photos.
You get the weight trend with your target pace (+0.25–0.5 kg a week), first-vs-now measurements, your V-taper,
and a before/after slider for photos. **Photos never leave your phone** and are not in the backup file.

**Music** moved off the bottom bar: tap the 🎧 headphones at the top of any screen, or the mini player.

## 12. Back up

Everything lives on your phone. Settings → Backup → **SAVE A BACKUP FILE** once a week.
Clearing Chrome's site data erases him; the backup brings him back.
(Your music files and voice recordings aren't in the backup.)

## Test on a computer

Double-clicking `index.html` won't work: browsers block apps opened straight from a file. Use one of these:
- **VS Code:** install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.
- **Node.js installed:** open a terminal in this folder and run `npx serve .`, then open the address it prints.
- **Python installed:** run `python -m http.server 8000` in this folder, then open `http://localhost:8000`.
- Or just upload to GitHub Pages (step 1) and open your link on the PC.

## Updating to a new version

When I send you a new zip: unzip it, open your `skullface` repository on GitHub, click **Add file → Upload files**,
drag **everything** from the new folder in (it replaces the old files), and **Commit changes**.
Open the app on your phone with internet once, close it, open it again — the new version is in.

## Change things

It's plain HTML/CSS/JavaScript, no build step:
- `js/brain.js` — his lines, his rules, what he learns
- `js/store.js` — your default oaths
- `css/app.css` — the look
- `js/art.js` — the skull art
- `js/program.js` — the program: sessions, sets & reps, stretches, looks, the daily line
- `js/moves.js` — the animated warrior and every move
Edit, upload the changed file to GitHub again, and your phone picks it up next time it's online.
