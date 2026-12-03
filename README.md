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

## 8. Back up

Everything lives on your phone. Settings → Backup → **SAVE A BACKUP FILE** once a week.
Clearing Chrome's site data erases him; the backup brings him back.
(Your music files and voice recordings aren't in the backup.)

## Test on a computer

In this folder run `python -m http.server 8000` and open `http://localhost:8000`.
(Opening `index.html` by double-clicking won't work — browsers block it.)

## Change things

It's plain HTML/CSS/JavaScript, no build step:
- `js/brain.js` — his lines, his rules, what he learns
- `js/store.js` — your default oaths
- `css/app.css` — the look
- `js/art.js` — the skull art
Edit, upload the changed file to GitHub again, and your phone picks it up next time it's online.
