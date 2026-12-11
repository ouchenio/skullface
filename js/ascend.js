// Skull Face — ASCENSION. The path of the ascended warrior: four realms, 24 scrolls, 7-day trials, seven ranks.
import { S, save, today, dayKey, parseDay, addDays } from './store.js';
import * as B from './brain.js';
import { say, unlockAudio, playSlot } from './voice.js';
import { glyph } from './glyphs.js';
import { figure } from './moves.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const REALMS = [
  { id: 'mind', name: 'MIND', title: 'The Iron Mind', hue: '#E5532F', glyph: 'focus', line: 'Control the inside and nothing outside can rule you.' },
  { id: 'body', name: 'BODY', title: 'The Forged Body', hue: '#F08A3E', glyph: 'anvil', line: 'Built, not born. Every session is a hammer blow.' },
  { id: 'craft', name: 'CRAFT', title: 'The Sharpened Craft', hue: '#D4AF63', glyph: 'sword', line: 'How you do one task is how you do every task.' },
  { id: 'spirit', name: 'SPIRIT', title: 'The Unbroken Spirit', hue: '#B9A6E0', glyph: 'compass', line: 'A warrior who knows why he fights cannot be bought or broken.' }
];

// each scroll: the idea, the practice for today, and a 7-day trial that proves it
export const SCROLLS = [
  // ---------- MIND ----------
  { id: 'identity', realm: 'mind', glyph: 'identity', title: 'Become him first', line: 'You don\'t rise to your goals. You fall to your identity.',
    body: ['Habits that are "something I\'m trying" die the first hard week. Habits that are "who I am" survive anything.', 'Stop saying "I\'m trying to get fit". Say "I\'m a man who trains". Then the question is never "do I feel like it" — it\'s "what would he do?"', 'Every rep, every page, every early night is a vote for the man you\'re becoming. You don\'t need to win every vote. You need to win most of them.'],
    practice: 'Write one sentence for each oath: "I am a man who…". Keep them where you\'ll see them.', trial: 'Read your "I am" sentences out loud every morning.' },
  { id: 'wave', realm: 'mind', glyph: 'wave', title: 'Ride the wave', line: 'An urge is a wave. It rises, it peaks, it passes — if you don\'t feed it.',
    body: ['Cravings and the pull to scroll feel permanent. They\'re not. Most urges peak and fade within minutes.', 'You don\'t fight the wave and you don\'t obey it. You watch it. Name it: "that\'s the scroll". Breathe. Do something with your hands.', 'Every urge you ride out makes the next one weaker. Every one you feed makes it stronger.'],
    practice: 'Next time an urge hits, open SUMMON and fight it — watch the wave break.', trial: 'Ride out at least one urge a day (fight it in SUMMON).' },
  { id: 'fear', realm: 'mind', glyph: 'flame', title: 'Walk into the fire', line: 'The thing you avoid is the thing that holds the key.',
    body: ['Fear shrinks when you walk toward it and grows when you walk away. Avoidance feels safe and makes you smaller.', 'Courage is a muscle. You train it with small, deliberate discomfort: the message you\'re scared to send, the question in class, the extra set.', 'Do the hard thing first, before your mind has time to negotiate.'],
    practice: 'Pick one thing you\'ve been avoiding. Do the first 5 minutes of it today.', trial: 'One deliberately hard thing before noon, every day.' },
  { id: 'control', realm: 'mind', glyph: 'control', title: 'Yours and not yours', line: 'Two things are yours: your effort and your answer. Nothing else.',
    body: ['The Stoics split the world in two: what you control, and what you don\'t. Others\' opinions, the past, luck, the weather — not yours.', 'Every minute spent worrying about what isn\'t yours is stolen from what is.', 'When something hits you, ask one question: "What here is mine?" Then put everything into that, and let the rest go.'],
    practice: 'Write today\'s biggest worry. Circle the part you control. Act on only that.', trial: 'Each night, name one thing that wasn\'t yours — and let it go.' },
  { id: 'armour', realm: 'mind', glyph: 'breath', title: 'Armour of calm', line: 'Feel everything. React to nothing. Answer with intent.',
    body: ['Anger, panic and shame are signals, not orders. A warrior feels them fully and still chooses his move.', 'Three steps: name it ("this is anger"), breathe — four in, four hold, four out, four hold — then answer.', 'The man who controls his breath controls the moment. The man who controls the moment controls the outcome.'],
    practice: 'Do two minutes of box breathing now. Feel your heart slow.', trial: 'Two minutes of box breathing every day.' },
  { id: 'focus', realm: 'mind', glyph: 'focus', title: 'One thing. Full force.', line: 'A scattered mind is a weak blade.',
    body: ['Multitasking is a lie. Every switch costs you minutes of warm-up and depth you never get back.', 'One task. Phone in another room. A timer. Nothing else exists until it rings.', 'Fifty minutes of real focus beats four hours of half-attention. That\'s how a working man still finishes his degree.'],
    practice: 'Set 50 minutes. Phone out of the room. One task.', trial: 'One phone-free 50-minute block every day.' },
  // ---------- BODY ----------
  { id: 'overload', realm: 'body', glyph: 'stairs', title: 'A little more', line: 'The body only changes when you ask for more than last time.',
    body: ['Muscles adapt to what you demand. Same weight, same reps forever means the same body forever.', 'One more rep. Two more seconds in the plank. A slightly heavier bag. Small, constant increases.', 'This is why the program climbs through FOUNDATION, FORGE and FURY: your body is always being asked for a bit more.'],
    practice: 'In today\'s session, beat one number from last time — one rep is enough.', trial: 'Beat one number in every session for 7 days.', link: 'program' },
  { id: 'fuel', realm: 'body', glyph: 'compound', title: 'Fuel the frame', line: 'You can\'t out-train an empty plate.',
    body: ['A tall, lean frame burns through food. If you don\'t eat enough, the training has nothing to build with.', 'Four meals. Protein in every one. Carbs around training. A little more than feels normal.', 'Weigh in weekly. Going up slowly? Perfect. Not moving for two weeks? Add a snack.'],
    practice: 'Plan tomorrow\'s four meals tonight, with protein in each.', trial: 'Protein in all four meals, every day.', link: 'body' },
  { id: 'sleep', realm: 'body', glyph: 'moon', title: 'Sleep is the forge', line: 'You train in the gym. You grow in your sleep.',
    body: ['Muscle repairs, hormones reset and memory locks in while you sleep. Cut sleep and you cut every gain.', 'You rise at 5:40. That means lights out by 22:15 — not "around eleven".', 'Phone away 30 minutes before. Dark, cool room. Same time every night, even weekends.'],
    practice: 'Set a 21:45 alarm tonight that means "phone away".', trial: 'Lights out by 22:15 every night.' },
  { id: 'mobility', realm: 'body', fig: 'frontsplit', title: 'Flexible is powerful', line: 'Strength without range is a locked door.',
    body: ['A high kick needs hips and hamstrings that open. Stiff muscles also tear easier.', 'Flexibility comes from short, daily, patient work — never from forcing it once.', 'Stretch warm, hold and breathe, never bounce. In a few months, kicks that felt impossible feel easy.'],
    practice: 'Do the NIGHT WIND-DOWN routine tonight.', trial: 'Night wind-down stretch every night.', link: 'stretch' },
  { id: 'posture', realm: 'body', fig: 'posture', title: 'Stand like a king', line: 'Your body speaks before you do.',
    body: ['Hunched shoulders say tired and unsure. A tall spine says calm and dangerous — before you say a word.', 'Ears over shoulders, blades down and back, ribs down, grow tall.', 'Desk work pulls you forward all day. Pull-ups, rows and the hip stretch pull you back.'],
    practice: 'Set a reminder every hour at work: stand, reset, five breaths.', trial: 'Hourly posture resets at work, every day.' },
  { id: 'recovery', realm: 'body', glyph: 'hourglass', title: 'Rest is a weapon', line: 'Pain is information. Listen to it.',
    body: ['Burning muscles are progress. Sharp pain in a joint is a warning. Know the difference.', 'Sunday rest is part of the program, not a weakness. Fresh muscles fight harder.', 'Walk, stretch, eat, sleep. Recovery is training you do without sweating.'],
    practice: 'Take a 15-minute walk today with no phone.', trial: 'A 15-minute phone-free walk every day.' },
  // ---------- CRAFT ----------
  { id: 'frog', realm: 'craft', glyph: 'blocks', title: 'Kill the hardest first', line: 'Do the biggest, ugliest task before anything else.',
    body: ['Willpower is highest early. Spend it on the task that matters most, not on messages and small stuff.', 'Once the hardest thing is dead, the rest of the day is downhill.', 'If you don\'t know what the hardest task is, that\'s your first task: decide it.'],
    practice: 'Name tomorrow\'s hardest task tonight. Do it first.', trial: 'Hardest task first — before messages — every day.' },
  { id: 'start', realm: 'craft', glyph: 'timer2', title: 'Two minutes to war', line: 'You don\'t need motivation. You need to start.',
    body: ['Starting is the hardest part of any task. Make the start so small it\'s impossible to refuse.', '"Just two minutes": open the recording, put the shoes on, write one line.', 'Motivation comes after action, not before. Once you\'re moving, you usually keep moving.'],
    practice: 'Pick the oath you\'re dodging. Do two minutes of it now.', trial: 'Start every oath with "just two minutes".' },
  { id: 'plan', realm: 'craft', glyph: 'hourglass', title: 'Plan tomorrow tonight', line: 'A warrior goes to battle with a plan, not a mood.',
    body: ['Waking up without a plan means the day plans you — messages, moods, other people\'s priorities.', 'Every night: write tomorrow\'s three most important tasks and when you\'ll do them.', 'You work 7 to 4. Your hours are few. Give each one a job.'],
    practice: 'Write tomorrow\'s three tasks and their times before bed.', trial: 'Write tomorrow\'s three tasks every night.' },
  { id: 'sharpen', realm: 'craft', glyph: 'sword', title: 'Sharpen the blade', line: 'Skill is repetition with attention.',
    body: ['Watching a recording is not learning. Learning is notes, questions, and doing it yourself.', 'Study in sprints: 50 minutes focused, 10 minutes off. Write what you learned in your own words.', 'An engineer who builds small things every week beats one who only watches lectures.'],
    practice: 'Watch one recording with notes. Write three lines in your own words.', trial: 'One focused study sprint with notes every day.' },
  { id: 'ship', realm: 'craft', glyph: 'anvil', title: 'Strike while it\'s hot', line: 'Done and shipped beats perfect and hidden.',
    body: ['Perfectionism is fear in a nice suit. The business grows from reps: messages sent, offers made, work delivered.', 'Five outreach messages a day is 150 a month. Something will land.', 'Ship it, learn from the answer, make the next one better.'],
    practice: 'Send five outreach messages today. Imperfect is fine.', trial: 'Five outreach messages every day.' },
  { id: 'money', realm: 'craft', glyph: 'coins', title: 'Pay yourself first', line: 'Money is stored discipline.',
    body: ['The day money comes in, a fixed part goes to your goals first — before you spend a single dirham.', 'Impulse buys are the scroll of money: small, constant, invisible leaks.', 'Every big thing you want — the car, the bike, the freedom — is built from small amounts you didn\'t waste.'],
    practice: 'Decide your "pay myself first" percentage today and write it down.', trial: 'No impulse buys, and write down every spend.' },
  // ---------- SPIRIT ----------
  { id: 'gratitude', realm: 'spirit', glyph: 'tree', title: 'Roots of gratitude', line: 'A man who is grateful cannot be poor in spirit.',
    body: ['Hunger for more is good. Hunger without gratitude turns into bitterness.', 'Gratitude isn\'t softness. It\'s seeing clearly what you already have, so you fight from strength, not lack.', 'Three specific things each night. Not "family" — "my brother called me today".'],
    practice: 'Write three specific things you\'re grateful for today.', trial: 'Three specific gratitudes every night.' },
  { id: 'silence', realm: 'spirit', glyph: 'ripple', title: 'Morning silence', line: 'The first minutes of the day belong to you — not to your phone.',
    body: ['Check the phone first thing and you start the day reacting to other people.', 'Give the first ten minutes to silence: water, breath, reflection, prayer, intention.', 'A calm start doesn\'t slow you down. It aims you.'],
    practice: 'Tomorrow: no phone for the first 20 minutes after waking.', trial: 'Ten silent minutes after waking, phone untouched.' },
  { id: 'purpose', realm: 'spirit', glyph: 'compass', title: 'Know why you fight', line: 'He who has a why can bear almost any how.',
    body: ['Discipline runs out. Purpose doesn\'t. When the reasons are clear, the hard days get lighter.', 'Write your why: who you\'re becoming, who you\'re doing it for, what life you\'re building.', 'Read it when you\'re weak. That\'s what it\'s for.'],
    practice: 'Write your why in five lines. Make it honest, not pretty.', trial: 'Read your why every morning.' },
  { id: 'brothers', realm: 'spirit', glyph: 'people', title: 'Choose your brothers', line: 'You become the average of the men around you.',
    body: ['The people you spend time with set your normal. Their habits slowly become yours.', 'Get closer to people who make you sharper. Spend less time with people who make you smaller.', 'Be that man for someone else too.'],
    practice: 'Message one person who makes you better. Make a plan to see them.', trial: 'One real conversation a day with someone who sharpens you.' },
  { id: 'mori', realm: 'spirit', glyph: 'skull', title: 'Memento mori', line: 'Remember you will die. Then live like it.',
    body: ['The Stoics kept death in mind — not to be dark, but to stop wasting days.', 'Skull Face wears it on his face: time is short, so make it count.', 'Each night ask: "If I had one year left, would today have been worth it?"'],
    practice: 'Ask the question tonight. Change one thing tomorrow because of the answer.', trial: 'Ask the memento mori question every night.' },
  { id: 'chain', realm: 'spirit', glyph: 'chain', title: 'Never miss twice', line: 'Missing once is an accident. Missing twice is the start of a new habit.',
    body: ['You will miss days. Everyone does. The warrior\'s rule is simple: never miss twice in a row.', 'One missed day changes nothing. A pattern of missed days changes everything.', 'Seal every day in JUDGMENT. Look at it honestly. Then win tomorrow.'],
    practice: 'Seal today in JUDGMENT tonight, honestly.', trial: 'Seal the day in JUDGMENT every night.', link: 'judgment' }
];

export const RANKS = [
  { n: 'I', name: 'INITIATE', at: 0, line: 'You stepped onto the path. Most never do.' },
  { n: 'II', name: 'SQUIRE', at: 1, line: 'One trial finished. You proved you can keep a promise.' },
  { n: 'III', name: 'WARRIOR', at: 3, line: 'Now you fight on purpose.' },
  { n: 'IV', name: 'VETERAN', at: 6, line: 'Scars, habits, and the calm that comes with them.' },
  { n: 'V', name: 'CHAMPION', at: 10, line: 'Others start to notice. Don\'t look at them. Keep going.' },
  { n: 'VI', name: 'WARLORD', at: 15, line: 'You lead yourself. Soon others will follow.' },
  { n: 'VII', name: 'ASCENDED', at: 21, line: 'Mind, body, craft and spirit — one blade.' }
];

export const CODE = ['I keep my word, first of all to myself.', 'I do the hard thing first.', 'I feel everything and obey nothing but my purpose.', 'I train when I don\'t feel like it.', 'I protect my sleep, my body and my time.', 'I never miss twice.', 'I keep strong men close.', 'I remember I will die, so I don\'t waste the day.'];

const TRIAL_DAYS = 7, MAX_ACTIVE = 3;
const trials = () => S().trials || (S().trials = {});
const scroll = id => SCROLLS.find(x => x.id === id);
const realm = id => REALMS.find(x => x.id === id);
export const completed = () => Object.entries(trials()).filter(([, t]) => t.done).map(([k]) => k);
const active = () => Object.entries(trials()).filter(([, t]) => !t.done).map(([k, t]) => ({ id: k, ...t }));
export function rank() {
  const n = completed().length; let i = 0;
  while (i < RANKS.length - 1 && n >= RANKS[i + 1].at) i++;
  const cur = RANKS[i], nxt = RANKS[i + 1];
  return { ...cur, i, count: n, next: nxt, pct: nxt ? (n - cur.at) / (nxt.at - cur.at) : 1 };
}
// realm power 0–100: what you've proven (trials) + what you're doing (oaths, sessions, battles)
export function power() {
  const st = B.stats(), r = st.oathRate, s = S(), since = Date.now() - 14 * 864e5;
  const rate = id => r[id] == null ? 0 : r[id];
  const done = rid => completed().filter(id => scroll(id) && scroll(id).realm === rid).length / 6;
  const sessions = Math.min(1, (s.sessions || []).filter(x => x.t >= since && x.kind === 'train').length / 10);
  const fights = s.summons.filter(x => x.battle && !x.battle.open && x.t >= since);
  const winRate = fights.length ? fights.filter(x => x.battle.won).length / fights.length : 0;
  const sealed = Object.keys(s.days).filter(k => parseDay(k).getTime() >= since && s.days[k].sealed).length / 14;
  const v = {
    mind: rate('read') * 35 + winRate * 25 + done('mind') * 40,
    body: rate('train') * 25 + rate('looks') * 10 + sessions * 25 + done('body') * 40,
    craft: (rate('study') + rate('ouchenio')) / 2 * 60 + done('craft') * 40,
    spirit: rate('spirit') * 40 + Math.min(1, sealed) * 20 + done('spirit') * 40
  };
  Object.keys(v).forEach(k => v[k] = Math.round(Math.max(0, Math.min(100, v[k]))));
  return v;
}

// ================= screen =================
let view = null, ctx = null;
export function ascendScreen(app, c) {
  ctx = c;
  const q = location.hash.split('?')[1];
  view = REALMS.some(r => r.id === q) ? q : null;
  draw(app);
  const onClick = e => onAct(e, app);
  app.addEventListener('click', onClick);
  return () => app.removeEventListener('click', onClick);
}
function draw(app) {
  app.innerHTML = `<section class="screen ascend">${view ? realmView(view) : home()}</section>`;
  app.querySelectorAll('.up').forEach((n, i) => n.style.animationDelay = (i * 0.05).toFixed(2) + 's');
  app.querySelectorAll('[data-fig]').forEach(h => figure(h, h.dataset.fig, { vb: '10 0 220 196' }));
  const poly = app.querySelector('[data-radar]'); if (poly) requestAnimationFrame(() => poly.classList.add('on'));
}

function home() {
  const R = rank(), P = power(), act = active();
  const pts = (k, i, v) => { const a = -Math.PI / 2 + i * Math.PI / 2, rr = 14 + v / 100 * 76; return [(110 + Math.cos(a) * rr).toFixed(1), (104 + Math.sin(a) * rr).toFixed(1)]; };
  const poly = REALMS.map((r, i) => pts(r.id, i, P[r.id]).join(',')).join(' ');
  const t = dayKey();
  return `<div class="top"><span class="brand">SKULL FACE</span><a class="icon-btn" href="#settings" aria-label="Settings">${ctx.ICON.gear}</a></div>
    <header class="asc-hero up">
      <div class="asc-sigil" aria-hidden="true">
        <svg viewBox="0 0 240 240"><defs><radialGradient id="ascg"><stop offset="0" stop-color="#E5532F" stop-opacity=".5"/><stop offset="1" stop-color="#E5532F" stop-opacity="0"/></radialGradient></defs>
          <circle cx="120" cy="120" r="116" fill="url(#ascg)" class="asc-pulse"/>
          <g class="asc-spin">${Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + i / 7 * Math.PI * 2; const lit = i <= R.i; return `<circle cx="${(120 + Math.cos(a) * 96).toFixed(1)}" cy="${(120 + Math.sin(a) * 96).toFixed(1)}" r="${lit ? 7 : 5}" fill="${lit ? '#D4AF63' : '#2A2220'}" stroke="${lit ? '#FFE0A0' : '#4A3A30'}"/>`; }).join('')}<circle cx="120" cy="120" r="96" fill="none" stroke="#3A2A22" stroke-dasharray="2 6"/></g>
          <circle cx="120" cy="120" r="70" fill="#120C0A" stroke="#D4AF63" stroke-width="2"/>
          <circle cx="120" cy="120" r="70" fill="none" stroke="#E5532F" stroke-width="4" stroke-linecap="round" transform="rotate(-90 120 120)" stroke-dasharray="${(R.pct * 440).toFixed(1)} 440" style="filter:drop-shadow(0 0 6px #E5532F)"/>
          <text x="120" y="112" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="40" fill="#D4AF63">${R.n}</text>
          <text x="120" y="142" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="17" letter-spacing="3" fill="#EDE6DA">${R.name}</text></svg>
      </div>
      <span class="label" style="color:var(--gold)">ASCENSION · RANK ${R.n} OF VII</span>
      <p class="cinzel center" style="font-weight:600;color:var(--bone2)">“${esc(R.line)}”</p>
      <p class="small center">${!R.next ? 'The path is complete. Walk it again.' : `${R.next.at - R.count === 1 ? 'One more trial' : `${R.next.at - R.count} more trials`} to <b style="color:var(--gold2)">${R.next.name}</b>`}</p>
    </header>
    <article class="card up asc-power"><span class="label">YOUR POWER · LAST 2 WEEKS</span>
      <svg viewBox="0 0 220 208" class="radar" role="img" aria-label="${REALMS.map(r => `${r.name} ${P[r.id]}`).join(', ')}">
        ${[100, 66, 33].map(v => `<polygon points="${REALMS.map((r, i) => pts(r.id, i, v).join(',')).join(' ')}" fill="none" stroke="#2E2420"/>`).join('')}
        ${REALMS.map((r, i) => { const [x, y] = pts(r.id, i, 100); return `<line x1="110" y1="104" x2="${x}" y2="${y}" stroke="#2E2420"/>`; }).join('')}
        <polygon data-radar class="radar-poly" points="${poly}" fill="rgba(229,83,47,.22)" stroke="#E5532F" stroke-width="2"/>
        ${REALMS.map((r, i) => { const [x, y] = pts(r.id, i, P[r.id]); return `<circle cx="${x}" cy="${y}" r="4" fill="${r.hue}"/>`; }).join('')}
        ${REALMS.map((r, i) => { const a = -Math.PI / 2 + i * Math.PI / 2, x = 110 + Math.cos(a) * 98, y = 104 + Math.sin(a) * 96; return `<text x="${x.toFixed(0)}" y="${(y + (i === 0 ? 4 : i === 2 ? 6 : 4)).toFixed(0)}" text-anchor="${i === 1 ? 'end' : i === 3 ? 'start' : 'middle'}" font-family="Anton,Impact,sans-serif" font-size="12" letter-spacing="1.5" fill="${r.hue}">${r.name} ${P[r.id]}</text>`; }).join('')}
      </svg>
      <p class="small">Power grows from the trials you finish and the oaths, sessions and battles you win. Weakest realm: <b style="color:var(--ember2)">${REALMS.slice().sort((a, b) => P[a.id] - P[b.id])[0].name}</b>.</p>
    </article>
    <div class="spread"><span class="label" style="color:var(--ember2)">ACTIVE TRIALS · ${act.length}/${MAX_ACTIVE}</span><span class="meta">${completed().length} COMPLETED</span></div>
    ${act.length ? act.map(a => trialCard(a, t)).join('') : `<p class="small">No trial running. Open a realm, read a scroll, accept its trial. Seven days proves it.</p>`}
    <span class="label">THE FOUR REALMS</span>
    <div class="realms">${REALMS.map(r => { const m = completed().filter(id => scroll(id).realm === r.id).length; return `<button type="button" class="realm up" data-a="realm" data-id="${r.id}" style="--h:${r.hue}"><span class="realm-g">${glyph(r.glyph)}</span><b>${r.name}</b><span class="small">${esc(r.title)}</span><span class="realm-m">${'◆'.repeat(m)}${'◇'.repeat(6 - m)}</span></button>`; }).join('')}</div>
    <article class="card code up"><span class="label" style="color:var(--gold)">THE WARRIOR'S CODE</span><ol>${CODE.map(c => `<li>${esc(c)}</li>`).join('')}</ol>
      <button class="btn ghost" data-a="code">HEAR HIM SAY IT</button></article>`;
}

function trialCard(a, t) {
  const sc = scroll(a.id), r = realm(sc.realm), n = Object.keys(a.days || {}).length, todayDone = !!(a.days || {})[t];
  return `<article class="card trial up" style="--h:${r.hue}"><div class="row" style="gap:12px;align-items:center">
      <span class="trial-g">${sc.fig ? `<span class="figbox" data-fig="${sc.fig}"></span>` : glyph(sc.glyph)}</span>
      <div class="grow" style="min-width:0"><span class="label" style="font-size:11px;color:${r.hue}">${r.name} · DAY ${Math.min(TRIAL_DAYS, n + (todayDone ? 0 : 1))} OF ${TRIAL_DAYS}</span><b style="display:block;font-size:17px">${esc(sc.trial)}</b>
        <span class="tdots">${Array.from({ length: TRIAL_DAYS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div></div>
      <div class="row" style="gap:8px;margin-top:10px">${todayDone ? `<span class="trial-ok grow">KEPT TODAY ✓</span>` : `<button class="btn grow" data-a="mark" data-id="${a.id}">I DID IT TODAY<span class="sheen"></span></button>`}<button class="btn ghost" data-a="scroll" data-id="${a.id}" style="flex:0 0 84px">READ</button></div></article>`;
}

function realmView(id) {
  const r = realm(id), list = SCROLLS.filter(x => x.realm === id), tr = trials();
  return `<div class="top"><button class="icon-btn" data-a="home" aria-label="Back">${ctx.ICON.back}</button><span class="brand">ASCENSION</span><a class="icon-btn" href="#settings" aria-label="Settings">${ctx.ICON.gear}</a></div>
    <header class="realm-hero up" style="--h:${r.hue}"><div class="realm-big">${glyph(r.glyph)}</div>
      <span class="label" style="color:${r.hue}">REALM OF THE ${r.name}</span><h1 class="big" style="font-size:40px;line-height:1">${esc(r.title.toUpperCase())}</h1>
      <p class="cinzel" style="font-weight:600;color:var(--bone2)">“${esc(r.line)}”</p></header>
    <span class="label">SIX SCROLLS</span>
    <div class="stack" style="gap:8px">${list.map((s, i) => { const t = tr[s.id], st = t ? (t.done ? 'MASTERED' : 'IN TRIAL') : 'UNREAD'; return `<button type="button" class="scroll-row up${t && t.done ? ' mastered' : ''}" data-a="scroll" data-id="${s.id}" style="--h:${r.hue}">
      <span class="sr-g">${s.fig ? `<span class="figbox" data-fig="${s.fig}"></span>` : glyph(s.glyph)}</span>
      <span class="tx"><span class="label" style="font-size:11px">SCROLL ${['I', 'II', 'III', 'IV', 'V', 'VI'][i]} · <em class="st-${st.replace(' ', '').toLowerCase()}">${st}</em></span><b>${esc(s.title)}</b><span>${esc(s.line)}</span></span></button>`; }).join('')}</div>
    ${id === 'body' ? '<a class="btn ghost" href="#program?body">TRACK YOUR BODY PROGRESS</a>' : ''}`;
}

function openScroll(id, app) {
  const s = scroll(id), r = realm(s.realm), t = trials()[id], k = dayKey();
  const n = t ? Object.keys(t.days || {}).length : 0;
  const act = active().length;
  let cta;
  if (t && t.done) cta = `<div class="sealed">MASTERED<span class="small">Trial completed ${new Date(t.doneAt).toLocaleDateString()}. It's part of you now.</span></div>`;
  else if (t) cta = (t.days || {})[k] ? `<div class="trial-ok">KEPT TODAY ✓ · DAY ${n} OF ${TRIAL_DAYS}</div>` : `<button class="btn" data-s="mark">I DID IT TODAY · DAY ${n + 1} OF ${TRIAL_DAYS}<span class="sheen"></span></button>`;
  else cta = act >= MAX_ACTIVE ? `<button class="btn ghost" disabled>FINISH A TRIAL FIRST (${MAX_ACTIVE} MAX)</button><p class="small center">Three at a time. A warrior who fights everything wins nothing.</p>` : `<button class="btn" data-s="accept">ACCEPT THE TRIAL · 7 DAYS<span class="sheen"></span></button>`;
  ctx.sheet(`<div class="spread"><span class="label" style="color:${r.hue}">${r.name} · ${esc(r.title.toUpperCase())}</span><button class="icon-btn" data-close aria-label="Close">${ctx.ICON.x}</button></div>
    <div class="scroll-hero" style="--h:${r.hue}">${s.fig ? `<span class="figbox" data-fig2="${s.fig}"></span>` : glyph(s.glyph)}</div>
    <h2 class="big" style="font-size:36px;line-height:1">${esc(s.title.toUpperCase())}</h2>
    <p class="cinzel" style="font-weight:700;font-size:18px;color:var(--bone2);line-height:1.35">“${esc(s.line)}”</p>
    <div class="stack" style="gap:10px">${s.body.map(p => `<p style="font-size:17px;line-height:1.45">${esc(p)}</p>`).join('')}</div>
    <div class="card practice"><span class="label" style="color:var(--gold)">THE PRACTICE · TODAY</span><p style="font-size:17px;font-weight:600">${esc(s.practice)}</p></div>
    <div class="card practice" style="border-color:${r.hue}55"><span class="label" style="color:${r.hue}">THE TRIAL · 7 DAYS</span><p style="font-size:17px;font-weight:600">${esc(s.trial)}</p>
      ${t ? `<span class="tdots">${Array.from({ length: TRIAL_DAYS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>
    ${cta}
    ${s.link ? `<a class="btn ghost" href="#${s.link === 'judgment' ? 'judgment' : 'program?' + s.link}" data-close>OPEN ${s.link === 'body' ? 'BODY PROGRESS' : s.link.toUpperCase()}</a>` : ''}
    <button class="btn ghost" data-s="hear">HEAR HIM READ IT</button>`, p => {
    const fh = p.querySelector('[data-fig2]'); if (fh) figure(fh, fh.dataset.fig2, { vb: '10 0 220 196' });
    p.addEventListener('click', e => {
      const b = e.target.closest('[data-s]'); if (!b) return;
      const a = b.dataset.s;
      if (a === 'hear') { unlockAudio(); say(`${s.title}. ${s.line} ${s.body.join(' ')} Today: ${s.practice}`, { mood: 'good' }); return; }
      if (a === 'accept') { trials()[id] = { start: k, days: {} }; B.addXP(5); save(); say('Seven days. Prove it.', { mood: 'good' }); ctx.toast('Trial accepted. Seven days.'); }
      if (a === 'mark') markDay(id);
      p.closest('.sheet-wrap, .sheet')?.querySelector('[data-close]')?.click();
      draw(app); setTimeout(() => openScroll(id, app), 260);
    });
  });
}

function markDay(id) {
  const t = trials()[id], k = dayKey(); if (!t || t.done) return;
  t.days = t.days || {}; t.days[k] = Date.now();
  B.addXP(3);
  if (Object.keys(t.days).length >= TRIAL_DAYS) {
    const before = rank().name;
    t.done = true; t.doneAt = Date.now(); B.addXP(30);
    const sc = scroll(id); B.remember(`trial:${id}`, `You finished the trial of “${sc.title}”. Seven days. That's not a mood — that's who you are now.`, 'milestone');
    const after = rank();
    save();
    if (after.name !== before) rankUp(after); else { ctx && ctx.toast(`Trial complete: ${sc.title}. Mastered.`); playSlot('rock-good', { exclusive: false }); say('Seven days. Mastered.', { mood: 'good' }); }
    return;
  }
  save();
  ctx && ctx.toast(`Trial “${scroll(id).title}” · day ${Object.keys(t.days).length} of ${TRIAL_DAYS}. Kept.`);
}

// other screens call this when you prove a trial by doing it (win a battle, seal the day, finish the night stretch)
export function autoMark(id, toast) {
  const t = trials()[id]; if (!t || t.done || (t.days || {})[dayKey()]) return;
  if (toast) ctx = ctx || { toast, ICON: {} };
  markDay(id);
}
function rankUp(R) {
  B.remember(`rank:${R.name}`, `You ascended to ${R.name}. ${R.line}`, 'milestone');
  save();
  const el = document.createElement('div'); el.className = 'rankup';
  el.innerHTML = `<div class="ru-inner"><span class="label" style="color:var(--gold)">YOU ASCENDED</span><div class="ru-n">${R.n}</div><h1 class="big gold-text slam" style="font-size:58px">${R.name}</h1><p class="quote">“${esc(R.line)}”</p><button class="btn" data-ru>RISE<span class="sheen"></span></button></div>`;
  document.body.appendChild(el);
  playSlot('rock-good', { exclusive: false }); setTimeout(() => say(`You are ${R.name.toLowerCase()} now. ${R.line}`, { slot: 'outstanding', mood: 'good' }), 700);
  el.querySelector('[data-ru]').addEventListener('click', () => el.remove());
}

function onAct(e, app) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  unlockAudio();
  const a = b.dataset.a;
  if (a === 'realm') { view = b.dataset.id; history.replaceState(null, '', '#ascend?' + view); draw(app); app.scrollTop = 0; }
  else if (a === 'home') { view = null; history.replaceState(null, '', '#ascend'); draw(app); app.scrollTop = 0; }
  else if (a === 'scroll') openScroll(b.dataset.id, app);
  else if (a === 'mark') { markDay(b.dataset.id); draw(app); }
  else if (a === 'code') say(CODE.join(' '), { mood: 'good' });
}
