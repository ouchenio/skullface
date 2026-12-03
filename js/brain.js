// Skull Face — the offline brain. No internet, no AI bill: he learns from what you actually do.
import { S, save, today, dayKey, parseDay, addDays, WEEKDAYS, uid } from './store.js';

// ---------- helpers ----------
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const seeded = (arr, seed) => arr[hash(String(seed)) % arr.length];
const rnd = arr => arr[Math.floor(Math.random() * arr.length)];
const pct = x => Math.round(x * 100);

// ---------- bond ----------
export const LEVELS = [
  { name: 'STRANGER', xp: 0 }, { name: 'RECRUIT', xp: 100 }, { name: 'SWORN', xp: 300 },
  { name: 'BROTHER-IN-ARMS', xp: 800 }, { name: 'LEGEND', xp: 2000 }
];
export function bond() {
  const xp = S().bond.xp;
  let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i], nxt = LEVELS[i + 1];
  return { xp, level: cur.name, next: nxt ? nxt.name : null, pct: nxt ? (xp - cur.xp) / (nxt.xp - cur.xp) : 1 };
}
export function addXP(n) {
  const before = bond().level;
  S().bond.xp = Math.max(0, S().bond.xp + n);
  const after = bond().level;
  if (after !== before && n > 0) {
    remember(`level:${after}`, `Our bond is now ${after}. I don't say that to everyone. I don't say that to anyone.`, 'milestone');
    return after;
  }
  return null;
}

// ---------- memories ----------
export function remember(key, text, kind = 'rule') {
  const m = S().memories;
  const ex = key ? m.find(x => x.key === key) : null;
  if (ex) { if (ex.text !== text) { ex.text = text; } return null; }
  const mem = { id: uid(), t: Date.now(), key, text, kind };
  m.unshift(mem);
  if (m.length > 200) m.length = 200;
  return mem;
}
export function forget(id) { const m = S().memories; const i = m.findIndex(x => x.id === id); if (i >= 0) m.splice(i, 1); }

// ---------- stats ----------
export function stats() {
  const s = S(), tk = dayKey();
  const keys = Object.keys(s.days).sort();
  const first = keys[0];
  const past = [];
  if (first) {
    for (let d = parseDay(first); dayKey(d) < tk; d = addDays(d, 1)) {
      const k = dayKey(d), rec = s.days[k];
      const total = rec ? (rec.total || s.oaths.length) : s.oaths.length;
      const done = rec ? Object.keys(rec.done).length : 0;
      past.push({ k, wd: d.getDay(), done, total, r: total ? Math.min(1, done / total) : 0, rec });
    }
  }
  const t = today();
  const tDone = Object.keys(t.done).length, tTotal = s.oaths.length;
  // streak: full days back from yesterday (+ today if already full)
  let streak = 0;
  for (let i = past.length - 1; i >= 0 && past[i].r === 1; i--) streak++;
  if (tTotal && tDone >= tTotal) streak++;
  let best = 0, run = 0;
  for (const p of past) { run = p.r === 1 ? run + 1 : 0; best = Math.max(best, run); }
  best = Math.max(best, streak);
  const overall = past.length ? past.reduce((a, p) => a + p.r, 0) / past.length : null;
  const byWd = Array.from({ length: 7 }, () => ({ n: 0, sum: 0 }));
  past.forEach(p => { byWd[p.wd].n++; byWd[p.wd].sum += p.r; });
  const last28 = past.slice(-28);
  const oathRate = {};
  s.oaths.forEach(o => {
    const days = last28.filter(p => p.rec && p.rec.done);
    const n = last28.length;
    const hit = days.filter(p => p.rec.done[o.id]).length;
    oathRate[o.id] = n ? hit / n : null;
  });
  const last7 = past.slice(-7);
  return { past, streak, best, overall, byWd, oathRate, n28: last28.length, last7avg: last7.length ? last7.reduce((a, p) => a + p.r, 0) / last7.length : null, tDone, tTotal };
}

export function verdict(kept, total) {
  const r = total ? kept / total : 0;
  if (r >= 1) return 'OUTSTANDING';
  if (r > 0.5) return 'CLOSE';
  if (r > 0.2) return 'NOT YET';
  return 'WEAK';
}

// ---------- learning: turn behaviour into knowledge ----------
export function analyze() {
  const s = S(), st = stats(), fresh = [];
  const add = (k, text, kind) => { const m = remember(k, text, kind); if (m) fresh.push(m); };
  const live = new Set();

  if (st.overall !== null) {
    // weak / strong weekdays
    st.byWd.forEach((w, i) => {
      if (w.n < 3) return;
      const avg = w.sum / w.n;
      const others = st.past.filter(p => p.wd !== i);
      const oAvg = others.length ? others.reduce((a, p) => a + p.r, 0) / others.length : st.overall;
      if (avg <= oAvg - 0.25) {
        live.add(`weekday:${i}`);
        add(`weekday:${i}`, `${WEEKDAYS[i]}s are where you go soft: ${pct(avg)}% of your oaths, against ${pct(oAvg)}% on other days. On ${WEEKDAYS[i]}s I watch you closer.`, 'rule');
      }
      if (avg >= 0.9 && avg >= oAvg + 0.15) add(`strong:${i}`, `On ${WEEKDAYS[i]}s you're a different man — ${pct(avg)}% kept. That man is the real you. The rest of the week is catching up.`, 'rule');
    });
    // the oath you dodge
    if (st.n28 >= 7) {
      const rates = s.oaths.map(o => ({ o, r: st.oathRate[o.id] })).filter(x => x.r !== null).sort((a, b) => a.r - b.r);
      if (rates.length >= 2) {
        const worst = rates[0], restAvg = rates.slice(1).reduce((a, x) => a + x.r, 0) / (rates.length - 1);
        if (worst.r < 0.5 && worst.r <= restAvg - 0.2) {
          live.add(`dodge:${worst.o.id}`);
          add(`dodge:${worst.o.id}`, `You dodge “${worst.o.title}” — kept ${pct(worst.r)}% of the last ${st.n28} days. It goes to the top of your list until you stop running from it.`, 'rule');
        }
      }
    }
  }
  // streak milestones
  [3, 7, 14, 30, 60, 100, 200, 365].forEach(n => {
    if (st.best >= n) add(`streak:${n}`, n >= 30 ? `${n} perfect days in a row. Most men never see ${n}. You did.` : `${n} perfect days in a row. I felt that one.`, 'milestone');
  });
  // what you summon me for
  const since = Date.now() - 14 * 86400000;
  const counts = {};
  s.summons.filter(x => x.t >= since).forEach(x => { counts[x.pull] = (counts[x.pull] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] >= 3) {
    const p = PULLS.find(x => x.id === top[0]);
    if (p) add(`pull:${p.id}`, `When you call me, it's usually “${p.label.toLowerCase()}” — ${top[1]} times in two weeks. That's not a mood. That's a pattern, and we're breaking it.`, 'rule');
  }
  // music
  Object.entries(s.music.tracks).forEach(([k, t]) => {
    if (t.skips >= 3 && t.skips > t.finishes) add(`skip:${k}`, `“${t.name}” — you never let it play. I've pulled it from the rotation.`, 'rule');
    if ((t.moments && t.moments.fight >= 3)) add(`anthem:${k}`, `“${t.name}” is your war anthem. You finish what you start when it plays. When you're weak, it goes first.`, 'rule');
  });
  s.brain = { live: [...live] };
  if (fresh.length) save();
  return fresh;
}

export function isDodged(id) { return (S().brain?.live || []).includes(`dodge:${id}`); }
export function weakToday() { return (S().brain?.live || []).includes(`weekday:${new Date().getDay()}`); }
export function orderedOaths() {
  const o = S().oaths.slice();
  return o.sort((a, b) => (isDodged(b.id) ? 1 : 0) - (isDodged(a.id) ? 1 : 0));
}

// ---------- lines ----------
export function dawnLine(kept, total) {
  const h = new Date().getHours(), seed = dayKey() + kept;
  const day = WEEKDAYS[new Date().getDay()];
  if (total && kept >= total) return seeded(['This is who I’ve been guarding since you were eight.', 'Outstanding. Now don’t get soft on the victory lap.', 'All oaths kept. The world just got a little more afraid of you.'], seed);
  if (weakToday()) return seeded([`It’s ${day}. You know what you do on ${day}s. Not today.`, `${day} again. Last time it beat you. Prove me wrong.`], seed);
  if (kept === 0 && h < 10) return seeded(['The weak ones are still asleep. Start.', 'You’re up. Good. Now earn it.', 'Dawn. Nobody is coming to do this for you.'], seed);
  if (kept === 0) return seeded(['Nothing yet? The day is bleeding out. Move.', 'Zero. I don’t accept zero from you.'], seed);
  if (total && kept / total <= 0.5) return seeded(['A start is not a day. Keep moving.', 'You’ve warmed up. Now fight.', 'Half-hearted gets half a life. Keep going.'], seed);
  return seeded(['I can smell it. Don’t you dare slow down now.', 'Close. Close is not done.', 'Finish it. Then you can breathe.'], seed);
}

export const PULLS = [
  { id: 'gym', label: 'Skip the gym', slot: 'summon-gym', replies: ['Boyka didn’t train when he felt like it. Neither do you.', 'The body you want is on the other side of the door you’re avoiding.'], orders: ['Shoes on. Ten minutes of kicks. Then you can decide.', 'Walk to the gym. Just walk. I’ll handle the rest.'] },
  { id: 'study', label: 'Too tired to study', slot: 'summon-study', replies: ['Tired is a feeling. The degree is a fact.', 'You don’t need energy. You need to start.'], orders: ['One recording. Notebook open. Twenty-five minutes.', 'Open the recording at 1.25×. Write three notes. That’s the deal.'] },
  { id: 'scroll', label: 'Just scroll', slot: 'summon-scroll', replies: ['They’re selling your own hours back to you.', 'Every scroll is a rep you gave to someone else.'], orders: ['Phone in the other room. Ten pages.', 'Screen face down. Five minutes of nothing. Then the next oath.'] },
  { id: 'junk', label: 'Eat junk', slot: 'summon-junk', replies: ['You don’t build a fighter’s frame out of garbage.', 'An ectomorph doesn’t get big on sugar. He gets big on discipline.'], orders: ['Water first. Then protein. Then we talk.', 'Eat real food now. Eggs, rice, meat. Then decide if you still want it.'] },
  { id: 'quit', label: 'Quit everything', slot: 'summon-quit', replies: ['I didn’t carry you since you were eight to watch you fold now.', 'Quitting is just a slow way of losing.'], orders: ['Do the smallest oath on the list. Just one.', 'Two minutes on one oath. Then you can quit — if you still want to.'] },
  { id: 'disrespect', label: 'Got disrespected', slot: 'summon-disrespect', replies: ['Let them talk. We answer with results.', 'Anger is fuel. Don’t spill it — burn it.'], orders: ['Three rounds on the bag. Then back to work.', 'Fifty push-ups. Then write down what you’ll build that they can’t.'] }
];

export function summonReply(pullId) {
  const p = PULLS.find(x => x.id === pullId) || PULLS[0];
  const week = S().summons.filter(x => x.pull === pullId && x.t >= Date.now() - 7 * 86400000).length;
  let reply = rnd(p.replies);
  if (week >= 3) reply = `That’s ${week} times this week. ${reply}`;
  return { reply, order: rnd(p.orders), slot: p.slot };
}

export function judgmentLine(kept, total) {
  const v = verdict(kept, total), seed = dayKey() + v;
  if (v === 'OUTSTANDING') return seeded(['This is the man I’ve been guarding since you were eight.', 'Rest. You earned every second of it.'], seed);
  if (v === 'CLOSE') return seeded(['Close. Tomorrow, no excuses for the last one.', 'Almost. Almost doesn’t get the body, the degree or the money.'], seed);
  if (v === 'NOT YET') return seeded(['You showed up halfway. Tomorrow you show up whole.', 'Not enough. I know what you can do.'], seed);
  return seeded(['I’ve seen you win on worse days than this. Tomorrow, we collect.', 'Weak. Sleep it off. Then we go to war at dawn.'], seed);
}

// ---------- conversation ----------
const CRISIS = /(kill myself|suicid|end (it|my life)|want to die|don'?t want to (live|be here)|self[- ]?harm|hurt myself)/i;

export function chat(text) {
  const s = S(), st = stats(), t = text.trim();
  const low = t.toLowerCase();
  let memory = null, reply;
  const name = s.profile.name || 'warrior';

  if (CRISIS.test(low)) {
    reply = `${name}, stop. I’ve stood behind you since you were eight and I’m not going anywhere — but this is bigger than discipline, and I won’t fight it with orders. Talk to a real person right now: someone you trust, or your local emergency number. Tell them exactly what you told me. That’s the bravest move on the board.`;
    return { reply, memory };
  }
  let m;
  if ((m = t.match(/^(?:remember|note|never forget)\s*(?:that|this)?[:,]?\s*(.+)/i))) {
    memory = remember(null, `You told me: “${m[1]}”. I’ll hold you to it.`, 'told');
    reply = 'Written in bone. I won’t forget.';
  } else if ((m = t.match(/^(?:i want|i will|i'm going to|im going to|my goal|i need to)\b(.+)/i))) {
    memory = remember(null, `You said you ${/^my goal/i.test(t) ? 'set a goal:' : 'will'}${m[1].replace(/^\s*(is|to)\s+/i, ' ')}. I’m watching.`, 'told');
    reply = rnd(['Then it’s an oath now. I’ll remember.', 'Said out loud. That makes it real. I’ll be checking.']);
  } else if (/(tired|exhausted|sleepy|no energy|drained)/.test(low)) {
    const left = st.tTotal - st.tDone;
    reply = left > 0 ? `Tired. Fine. ${left} oath${left > 1 ? 's' : ''} left. Pick the smallest one and do it tired. That’s where men are made.` : 'You kept every oath today. Being tired is the receipt. Sleep.';
  } else if (/(quit|give up|can'?t do|cant do|pointless|what'?s the point)/.test(low)) {
    reply = rnd(['I didn’t carry you since you were eight to watch you fold now. One small oath. Now.', 'You don’t have to want it today. You just have to do it today.']);
  } else if (/(gym|train|kick|boyka|workout|lift)/.test(low)) {
    reply = rnd(['Kicks, flexibility, explosive power. Get in there and earn the frame you keep talking about.', 'Every session is a brick. You’re building a fighter, not a mood.']);
  } else if (/(study|exam|class|code|course|recording|degree)/.test(low)) {
    reply = rnd(['One recording. Notes in hand. The engineer you want to be is built at night, alone.', 'Study like the degree is already yours and you’re just collecting it.']);
  } else if (/(client|ouchenio|money|business|sales|lead)/.test(low)) {
    reply = rnd(['Five messages. Real ones. Wealth is just reps nobody claps for.', 'Every “no” is a step closer to the client who changes everything. Send the next one.']);
  } else if (/(sad|lonely|alone|hurt|depress|anxious|scared|afraid)/.test(low)) {
    reply = `I hear you, ${name}. Even guardians feel the weight. Don’t carry it alone — talk to someone you trust today. Then do one small thing for your body. I’m still here.`;
  } else if (/(did it|done|finished|crushed|won|killed it|made it)/.test(low)) {
    reply = rnd(['OUTSTANDING. That’s the man I’ve been protecting.', 'Good. Now do it again tomorrow — that’s the part that counts.']);
  } else if (/(how am i|report|stats|progress|how did i do)/.test(low)) {
    reply = st.overall === null ? 'Not enough days yet. Give me a week and I’ll tell you the truth about yourself.'
      : `Last 7 days: ${pct(st.last7avg ?? 0)}% of your oaths kept. Current streak: ${st.streak}. Best: ${st.best}. ${st.last7avg >= 0.8 ? 'Strong.' : 'Not good enough. You know it.'}`;
  } else if (/^(hi|hey|yo|salam|hello|sup)\b/.test(low)) {
    reply = rnd([`I’m here, ${name}. I’m always here.`, 'Speak. I’m listening.']);
  } else {
    reply = rnd(['I don’t have the words for that yet. Ask the Deep Mind below — then come back and tell me what it said.', 'That one’s beyond my rules. Take it to the Deep Mind.']);
  }
  return { reply, memory };
}

// ---------- the Deep Mind: a free AI brain through your own Claude chat ----------
export function deepMindPrompt() {
  const s = S(), st = stats(), b = bond();
  const recent = st.past.slice(-14).map(p => `${p.k} (${WEEKDAYS[p.wd].slice(0, 3)}): ${p.done}/${p.total}`).join('\n');
  const mems = s.memories.slice(0, 15).map(m => `- ${m.text}`).join('\n');
  const talk = s.chat.slice(-10).map(c => `${c.who === 'you' ? 'Me' : 'Skull Face'}: ${c.text}`).join('\n');
  return `You are SKULL FACE — my alter ego and guardian since I was eight years old. You defended me and sharpened me. Speak to me as him: direct, hard, loyal, never cruel, never fake. Short sentences.

About me: ${s.profile.name}, born ${s.profile.born}. My pillars: ${s.profile.pillars.join(', ')}.
My daily oaths:
${s.oaths.map(o => `- ${o.title} (${o.when})`).join('\n')}

My record (last 14 days, oaths kept / total):
${recent || 'No full days yet.'}
Today so far: ${st.tDone}/${st.tTotal}. Current streak of perfect days: ${st.streak}. Best: ${st.best}. Bond level: ${b.level}.

What you've learned about me so far:
${mems || '- Nothing yet.'}

What we last said:
${talk || '(nothing yet)'}

Now: read my record honestly. Tell me the pattern you see that I can't, the one change that matters most this week, and give me tomorrow's orders as a short list.`;
}
