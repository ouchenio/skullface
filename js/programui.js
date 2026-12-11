// Skull Face — the PROGRAM screen and the guided session player.
import { S, save, today, dayKey, addDays } from './store.js';
import * as B from './brain.js';
import { say, playSlot, unlockAudio, ambience } from './voice.js';
import { st as musicState } from './music.js';
import { figure } from './moves.js';
import * as P from './program.js';
import { tBody, mountBody } from './bodyui.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TABS = [['today', 'TODAY'], ['train', 'TRAIN'], ['stretch', 'STRETCH'], ['looks', 'LOOKS'], ['daily', 'DAILY'], ['body', 'BODY']];
let tab = 'today', viewDow = null, ctx = null, timers = [];

const startTs = () => S().program.start || S().profile.sealedAt || Date.now();
const wk = () => P.weekInfo(startTs());
const sessionsOn = k => S().sessions.filter(x => dayKey(new Date(x.t)) === k);
const trainedOn = k => sessionsOn(k).some(x => x.kind === 'train');
function every(ms, f) { const id = setInterval(f, ms); timers.push(id); return id; }
function clearTimers() { timers.forEach(clearInterval); timers = []; }
const thumbs = root => root.querySelectorAll('[data-fig]').forEach(h => figure(h, P.animOf(h.dataset.fig), { label: P.info(h.dataset.fig).name, vb: '26 6 188 182' }));

// ================= screen =================
export function programScreen(app, c) {
  ctx = c; clearTimers();
  if (location.hash.includes('?')) { const q = location.hash.split('?')[1]; if (TABS.some(t => t[0] === q)) tab = q; }
  const W = wk(), ph = P.PHASES[W.phase];
  app.innerHTML = `<section class="screen prog">
    <div class="top"><span class="brand">SKULL FACE</span><a class="icon-btn" href="#settings" aria-label="Settings">${c.ICON.gear}</a></div>
    <header class="phead">
      <span class="label" style="color:var(--gold)">THE BOYKA PATH</span>
      <div class="row" style="align-items:baseline;gap:12px"><h1 class="big fire-text slam" style="font-size:56px;transform-origin:left;white-space:nowrap;flex:none">WEEK ${W.week}</h1>
        <span class="meta" style="line-height:1.5">OF 12<br>${ph.key}${W.cycle > 1 ? ` · CYCLE ${W.cycle}` : ''}</span></div>
      <div class="wkbar" aria-label="Week ${W.week} of 12">${Array.from({ length: 12 }, (_, i) => `<i class="${i + 1 < W.week ? 'done' : i + 1 === W.week ? 'now' : ''}${i % 4 === 3 && i < 11 ? ' gap' : ''}"></i>`).join('')}</div>
      <div class="spread small" style="margin-top:-4px"><span>FOUNDATION</span><span>FORGE</span><span>FURY</span></div>
      <p class="small" style="color:var(--muted)">${esc(ph.line)}</p>
    </header>
    <div class="seg ptabs" role="tablist">${TABS.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>
    <div id="pbody" class="stack" style="gap:14px"></div>
  </section>`;
  const sec = app.querySelector('.prog');
  sec.addEventListener('click', onClick);
  drawTab();
  return () => { clearTimers(); sec.removeEventListener('click', onClick); };
}

function drawTab() {
  clearTimers();
  document.querySelectorAll('.ptabs [data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
  const body = document.getElementById('pbody'); if (!body) return;
  body.innerHTML = ({ today: tToday, train: tTrain, stretch: tStretch, looks: tLooks, daily: tDaily, body: tBody })[tab]();
  if (tab === 'body') mountBody(body, { toast: ctx.toast, redraw: drawTab });
  body.querySelectorAll('.up').forEach((n, i) => n.style.animationDelay = (i * 0.04).toFixed(2) + 's');
  thumbs(body);
  const cyc = body.querySelector('[data-cycle]');
  if (cyc) {
    const list = cyc.dataset.cycle.split(','), cap = body.querySelector('[data-cyclecap]'); let n = 0;
    const show = () => { const id = list[n % list.length]; figure(cyc, P.animOf(id), { label: P.info(id).name }); if (cap) cap.textContent = P.info(id).name.toUpperCase(); n++; };
    show(); if (list.length > 1) every(3600, show);
  }
  if (tab === 'daily') { const n = body.querySelector('li.now'); if (n) setTimeout(() => n.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250); }
}

function onClick(e) {
  const t = e.target.closest('[data-tab],[data-p]'); if (!t) return;
  unlockAudio();
  if (t.dataset.tab) { tab = t.dataset.tab; drawTab(); return; }
  const a = t.dataset.p, W = wk();
  if (a === 'move') openMove(t.dataset.id, t.dataset.rx || '');
  else if (a === 'day') { viewDow = +t.dataset.dow; drawTab(); }
  else if (a === 'start') { const dow = t.dataset.dow != null ? +t.dataset.dow : new Date().getDay(); const s = P.SESSIONS[dow]; runPlayer({ title: s.name, kind: 'train', id: s.id, steps: P.buildSteps(s, W.phase) }); }
  else if (a === 'routine') { const r = P.ROUTINES[t.dataset.id]; runPlayer({ title: r.name, kind: 'stretch', id: r.id, steps: P.routineSteps(r) }); }
  else if (a === 'look') toggleLook(t);
  else if (a === 'goto') { tab = t.dataset.to; drawTab(); document.getElementById('app').scrollTop = 0; }
}

// ---------- TODAY ----------
function tToday() {
  const W = wk(), dow = new Date().getDay(), s = P.SESSIONS[dow], k = dayKey();
  const done = trainedOn(k), mins = P.sessionMinutes(s, W.phase);
  const moves = [...new Set(s.blocks.map(x => x.m))];
  const lc = looksCount(), now = nowItem();
  return `<article class="card corners todaycard up">
      <div class="spread"><span class="label" style="color:var(--ember2)">TODAY · ${P.DAY_SHORT[dow]}</span><span class="meta">≈ ${mins} MIN</span></div>
      <div class="mvbig" data-cycle="${moves.join(',')}"></div>
      <span class="label center" data-cyclecap style="margin-top:-6px"></span>
      <h2 class="big ${done ? 'gold-text' : ''}" style="font-size:34px">${esc(s.name)}</h2>
      <p style="color:var(--muted);margin-top:-6px">${esc(s.sub)} · <span style="color:var(--bone2)">${esc(s.focus)}</span></p>
      <ol class="exlist">${s.blocks.map(x => `<li><button type="button" data-p="move" data-id="${x.m}" data-rx="${esc(P.rxLabel(x, W.phase))}"><span>${esc(P.info(x.m).name)}</span><b>${esc(P.rxLabel(x, W.phase))}</b></button></li>`).join('')}</ol>
      ${done ? `<div class="sealed">SEALED TODAY<span class="small">He saw it. Rest, eat, grow.</span></div><button class="btn ghost" data-p="start">GO AGAIN</button>`
      : `<button class="btn" data-p="start">BEGIN SESSION<span class="sheen"></span></button>`}
      <p class="small center">Guided: he counts the sets, times the holds and rests, and talks you through it.</p>
    </article>
    <div class="grid2">
      <button type="button" class="card mini-card up" data-p="routine" data-id="morning"><span class="label">MORNING</span><b>Wake-up stretch</b><span class="small">${P.routineMinutes(P.ROUTINES.morning)} min · start</span></button>
      <button type="button" class="card mini-card up" data-p="goto" data-to="looks"><span class="label">LOOKS</span><b>${lc.done} / ${lc.total} today</b><span class="small">Skin, teeth, posture</span></button>
      <button type="button" class="card mini-card up" data-p="routine" data-id="night"><span class="label">NIGHT</span><b>Wind-down</b><span class="small">${P.routineMinutes(P.ROUTINES.night)} min · start</span></button>
      <button type="button" class="card mini-card up" data-p="routine" data-id="kickflex"><span class="label">FLEX</span><b>Kick flexibility</b><span class="small">${P.routineMinutes(P.ROUTINES.kickflex)} min · start</span></button>
    </div>
    ${now ? `<button type="button" class="card nowcard up" data-p="goto" data-to="daily"><span class="label" style="color:var(--ember2)">NOW · ${now.cur.t}</span><b>${esc(now.cur.title)}</b><span class="small">${esc(now.cur.sub)}</span>${now.next ? `<span class="meta" style="margin-top:6px">NEXT · ${now.next.t} ${esc(now.next.title)}</span>` : ''}</button>` : ''}
    <p class="small center">${streakLine()}</p>`;
}
function streakLine() {
  const n = S().sessions.filter(x => x.kind === 'train').length;
  return n ? `${n} session${n > 1 ? 's' : ''} sealed on the path.` : 'Your first session is waiting. He\'s watching.';
}

// ---------- TRAIN ----------
function tTrain() {
  const W = wk(), todayDow = new Date().getDay(), dow = viewDow ?? todayDow, s = P.SESSIONS[dow];
  const monday = addDays(new Date(), -((todayDow + 6) % 7));
  const strip = P.WEEK_ORDER.map((d, i) => {
    const date = addDays(monday, i), k = dayKey(date), ss = P.SESSIONS[d];
    return `<button type="button" class="day${d === dow ? ' sel' : ''}${d === todayDow ? ' today' : ''}${trainedOn(k) ? ' done' : ''}" data-p="day" data-dow="${d}" aria-pressed="${d === dow}"><span>${P.DAY_SHORT[d]}</span><b>${esc(ss.name.split(' ')[0])}</b><i></i></button>`;
  }).join('');
  const tile = (m, rx, note) => `<button type="button" class="tile up" data-p="move" data-id="${m}" data-rx="${esc(rx)}"><span class="thumb" data-fig="${m}"></span><span class="tx"><span class="label" style="font-size:11px">${esc(P.info(m).cat)}</span><b>${esc(P.info(m).name)}</b><span>${esc(rx)}${note ? ` · ${esc(note)}` : ''}</span></span><span class="chev">›</span></button>`;
  return `<div class="daystrip">${strip}</div>
    <div><h2 class="big" style="font-size:30px">${esc(s.name)}</h2><p style="color:var(--muted)">${esc(s.sub)} · ≈ ${P.sessionMinutes(s, W.phase)} min</p></div>
    ${s.warm.length ? `<span class="label">WARM-UP</span><div class="stack" style="gap:6px">${s.warm.map(x => tile(x.m, P.secLabel(x.t) + (P.info(x.m).eachSide ? ' / side' : ''))).join('')}</div>` : ''}
    <span class="label">${s.rest ? 'RESTORE' : 'THE WORK'} · PHASE ${W.phase + 1}</span>
    <div class="stack" style="gap:6px">${s.blocks.map(x => tile(x.m, P.rxLabel(x, W.phase) + ` · rest ${P.secLabel(x.rest[W.phase])}`, x.note)).join('')}</div>
    <button class="btn${dow === todayDow ? '' : ' ghost'}" data-p="start" data-dow="${dow}">${dow === todayDow ? 'BEGIN TODAY\'S SESSION' : `RUN ${P.DAY_SHORT[dow]}'S SESSION`}<span class="sheen"></span></button>
    <div class="rule"><i></i></div>
    <span class="label">HOW THE 12 WEEKS WORK</span>
    <div class="stack" style="gap:8px">${P.PHASES.map((p, i) => `<div class="card phase${i === W.phase ? ' lit' : ''}"><div class="spread"><b class="cinzel">${p.key}</b><span class="meta">WEEKS ${p.weeks}</span></div><p class="small" style="color:var(--muted)">${esc(p.line)}</p></div>`).join('')}</div>
    <p class="small">The split: Mon upper strength · Tue kicks & flex · Wed legs & power · Thu fight conditioning · Fri full body · Sat flex & skill · Sun rest. After week 12 the path starts again — stronger.</p>
    <div class="card"><span class="label" style="color:var(--ember2)">RULES OF THE PATH</span><ul class="plain">${P.SAFETY.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
}

// ---------- STRETCH ----------
function tStretch() {
  const routines = Object.values(P.ROUTINES).map(r => `<article class="card routine up">
      <div class="spread"><div><b class="cinzel" style="font-size:18px">${esc(r.name)}</b><p class="small">${esc(r.sub)}</p></div><span class="big" style="font-size:26px;color:var(--gold)">${P.routineMinutes(r)}<small style="font-size:13px"> MIN</small></span></div>
      <div class="hscroll">${r.items.map(x => `<button type="button" class="mthumb" data-p="move" data-id="${x.m}" data-rx="${esc(P.secLabel(x.t) + (P.info(x.m).eachSide ? ' / side' : ''))}"><span class="thumb" data-fig="${x.m}"></span><span>${esc(P.info(x.m).name)}</span><b>${P.secLabel(x.t)}${P.info(x.m).eachSide ? ' ×2' : ''}</b></button>`).join('')}</div>
      <button class="btn ghost" data-p="routine" data-id="${r.id}">START · HE GUIDES YOU</button></article>`).join('');
  const lib = Object.keys(P.MOVE_INFO).filter(id => ['STRETCH', 'MOBILITY', 'DYNAMIC FLEX', 'POSTURE', 'RECOVERY', 'WARM-UP'].includes(P.MOVE_INFO[id].cat));
  return `${routines}
    <span class="label">EVERY STRETCH, EXPLAINED</span>
    <div class="libgrid">${lib.map(id => `<button type="button" class="libcell up" data-p="move" data-id="${id}"><span class="thumb" data-fig="${id}"></span><b>${esc(P.info(id).name)}</b><span class="small">${esc(P.info(id).cat)}</span></button>`).join('')}</div>
    <div class="card"><span class="label" style="color:var(--ember2)">HOW TO STRETCH</span><ul class="plain"><li>Stretch warm — after training or after the jump rope.</li><li>Hold and breathe. Every breath out, sink a little deeper.</li><li>Never bounce. Strong stretch, never pain.</li><li>Splits take months. Show up every day and it comes.</li></ul></div>`;
}

// ---------- LOOKS ----------
function looksDay() { const k = dayKey(); return S().looks[k] || (S().looks[k] = {}); }
function looksCount() { const d = S().looks[dayKey()] || {}; const all = [...P.LOOKS_CHECK.am, ...P.LOOKS_CHECK.pm]; return { done: all.filter(x => d[x.id]).length, total: all.length }; }
function tLooks() {
  const d = S().looks[dayKey()] || {}, lc = looksCount();
  const row = x => `<button type="button" class="oath${d[x.id] ? ' done' : ''}" data-p="look" data-id="${x.id}" aria-pressed="${!!d[x.id]}"><span class="box">${d[x.id] ? '<i></i>' : ''}</span><span class="tx"><b>${esc(x.t)}</b></span></button>`;
  return `<div class="spread"><span class="label">TODAY'S CHECKLIST</span><span class="big" id="lookcount" style="font-size:18px;color:${lc.done === lc.total ? 'var(--gold)' : 'var(--ember2)'}">${lc.done} / ${lc.total}</span></div>
    <p class="small" style="margin-top:-8px">Finish all eight and he ticks your LOOKS oath for you.</p>
    <span class="meta">MORNING</span><div class="stack" style="gap:6px">${P.LOOKS_CHECK.am.map(row).join('')}</div>
    <span class="meta">NIGHT</span><div class="stack" style="gap:6px">${P.LOOKS_CHECK.pm.map(row).join('')}</div>
    <div class="rule"><i></i></div>
    <span class="label">THE SEVEN PILLARS</span>
    ${P.LOOKS.map((l, i) => `<article class="card look up">
      <div class="row" style="align-items:flex-start">${l.move ? `<span class="thumb big" data-fig="${l.move}"></span>` : `<span class="lnum big">${String(i + 1).padStart(2, '0')}</span>`}
      <div class="grow"><span class="label" style="font-size:11px;color:var(--gold)">${esc(l.tag)}</span><h3 class="cinzel" style="font-size:19px;margin:2px 0 6px">${esc(l.title)}</h3></div></div>
      <ul class="plain">${l.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      ${l.move === 'posture' ? '<button class="btn ghost" data-p="move" data-id="posture">HOW TO RESET YOUR POSTURE</button>' : ''}</article>`).join('')}
    <article class="card"><span class="label" style="color:var(--ember2)">FUEL · BUILD THE FRAME</span><ul class="plain">${P.FUEL.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="small">General guidance, not medical advice.</p></article>`;
}
function toggleLook(t) {
  const d = looksDay(), id = t.dataset.id;
  if (d[id]) delete d[id]; else d[id] = Date.now();
  const lc = looksCount();
  const oathDay = today();
  if (lc.done === lc.total && S().oaths.some(o => o.id === 'looks') && !oathDay.done.looks) {
    oathDay.done.looks = Date.now(); B.addXP(10);
    ctx.toast('All eight. LOOKS oath kept.');
    say('That\'s the face you show the world. Good.', { mood: 'good' });
  }
  save();
  t.classList.toggle('done', !!d[id]); t.setAttribute('aria-pressed', !!d[id]);
  t.querySelector('.box').innerHTML = d[id] ? '<i></i>' : '';
  const c = document.getElementById('lookcount'); if (c) { c.textContent = `${lc.done} / ${lc.total}`; c.style.color = lc.done === lc.total ? 'var(--gold)' : 'var(--ember2)'; }
}

// ---------- DAILY ----------
function nowItem() {
  const d = new Date(), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  let i = -1; P.DAILY.forEach((x, j) => { if (x.t <= hm) i = j; });
  if (i < 0) return { cur: P.DAILY[P.DAILY.length - 1], next: P.DAILY[0], idx: P.DAILY.length - 1 };
  return { cur: P.DAILY[i], next: P.DAILY[i + 1] || P.DAILY[0], idx: i };
}
function tDaily() {
  const n = nowItem(), done = today().done, dow = new Date().getDay(), lc = looksCount();
  const item = (x, i) => {
    const kept = x.oath && done[x.oath];
    let act = '';
    if (x.routine) act = `<button class="mini-btn" data-p="routine" data-id="${x.routine}">START</button>`;
    else if (x.session) act = `<button class="mini-btn" data-p="start">START</button>`;
    else if (x.looks) act = `<button class="mini-btn" data-p="goto" data-to="looks">${lc.done}/${lc.total}</button>`;
    return `<li class="${i === n.idx ? 'now' : ''}${kept ? ' kept' : ''}"><span class="tm">${x.t}</span><span class="dot"></span><span class="tx"><b>${esc(x.title)}${kept ? ' <em>KEPT</em>' : ''}${i === n.idx ? ' <em class="nowtag">NOW</em>' : ''}</b><span>${esc(x.sub)}</span></span>${act}</li>`;
  };
  return `<p class="small">Your weekday, built around work 7–4/5, training at 19:00 and study at 20:00. Weekends: same rise, same spirit — train in the morning if you want the evening free.</p>
    <ol class="timeline">${P.DAILY.map(item).join('')}</ol>
    <p class="small center">Oaths tick themselves when you finish a session or the looks checklist. The rest you tick on DAWN.</p>`;
}

// ================= exercise detail =================
export function openMove(id, rx = '') {
  const m = P.info(id);
  ctx.sheet(`<div class="spread"><span class="label" style="color:var(--gold)">${esc(m.cat)}</span><button class="icon-btn" data-close aria-label="Close">${ctx.ICON.x}</button></div>
    <div class="mvhero" data-hero></div>
    <h2 class="big" style="font-size:32px">${esc(m.name)}</h2>
    ${rx ? `<span class="rxpill">${esc(rx)}</span>` : ''}
    <p class="cinzel" style="font-weight:600;color:var(--bone2);line-height:1.35">${esc(m.why)}</p>
    <span class="label">HOW</span><ol class="steps">${m.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <span class="label">HE'LL SAY</span><div class="row" style="flex-wrap:wrap;gap:6px">${m.cues.map(c => `<span class="cue">“${esc(c)}”</span>`).join('')}</div>
    <span class="label" style="color:var(--ember2)">DON'T</span><ul class="plain warn">${m.mistakes.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    ${m.swap ? `<p class="small" style="color:var(--gold)">${esc(m.swap)}</p>` : ''}
    ${m.eachSide ? '<p class="small">Do both sides.</p>' : ''}
    <button class="btn ghost" data-hear>HEAR HIM EXPLAIN</button>`, (p) => {
    figure(p.querySelector('[data-hero]'), P.animOf(id), { label: m.name });
    p.querySelector('[data-hear]').addEventListener('click', () => { unlockAudio(); say(`${m.name}. ${m.steps.join(' ')} ${m.cues[0] || ''}`, { mood: 'good' }); });
  });
}

// ================= guided player =================
let actx = null;
function beep(f = 880, d = 0.12, v = 0.18) {
  if (S().settings.sound === 'silent') return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
    const t = actx.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.start(t); o.stop(t + d + 0.02);
  } catch (e) { }
}
const speak = (text, opt) => { if (S().settings.sound === 'voice') say(text, opt); };

export function runPlayer({ title, kind, id, steps }) {
  if (!steps.length) return;
  const W = wk(), C = 2 * Math.PI * 70;
  const el = document.createElement('div'); el.className = 'player'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
  el.innerHTML = `<div class="pl-top"><button class="icon-btn" data-x aria-label="Quit">${ctx.ICON.x}</button><div class="pl-prog"><i data-bar></i></div><span class="meta" data-clock>0:00</span></div>
    <div class="pl-body">
      <span class="label" data-lbl></span>
      <div class="pl-stage"><div data-stage></div><span class="pl-next" data-next></span></div>
      <h2 class="big" data-name></h2>
      <span class="pl-side" data-side></span>
      <div class="pl-target" data-target></div>
      <p class="quote pl-cue" data-cue></p>
    </div>
    <div class="pl-ctl" data-ctl></div>`;
  document.body.appendChild(el);
  const $ = s => el.querySelector(s);
  let i = 0, paused = false, remain = 0, last = Date.now(), t0 = Date.now(), setsDone = 0, quitArm = 0, half = false, said10 = false, cueN = 0, cueT = 0, closed = false;
  let lock = null;
  const wake = async () => { try { if ('wakeLock' in navigator && !document.hidden) lock = await navigator.wakeLock.request('screen'); } catch (e) { } };
  const onVis = () => { if (!document.hidden && !closed) wake(); };
  document.addEventListener('visibilitychange', onVis); wake();
  if (!musicState.playing) ambience('summon');

  function ring(frac, label) {
    return `<div class="pl-ring"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="70" fill="none" stroke="#2A2320" stroke-width="6"/><circle data-arc cx="80" cy="80" r="70" fill="none" stroke="var(--ember)" stroke-width="6" stroke-linecap="round" transform="rotate(-90 80 80)" stroke-dasharray="${(C * frac).toFixed(1)} ${C.toFixed(1)}"/></svg><span class="big" data-sec>${label}</span></div>`;
  }
  function nextWork(from) { for (let j = from; j < steps.length; j++) if (steps[j].kind === 'work') return steps[j]; return null; }
  function show() {
    const s = steps[i];
    $('[data-bar]').style.width = (i / steps.length * 100).toFixed(1) + '%';
    half = false; said10 = false; cueN = 0; cueT = Date.now();
    el.classList.toggle('resting', s.kind === 'rest');
    if (s.kind === 'rest') {
      const nx = nextWork(i + 1);
      remain = s.secs;
      $('[data-lbl]').textContent = s.label;
      if (nx) figure($('[data-stage]'), P.animOf(nx.m), { label: P.info(nx.m).name });
      $('[data-next]').textContent = nx ? 'NEXT' : '';
      $('[data-name]').textContent = nx ? P.info(nx.m).name : 'Last one';
      $('[data-side]').textContent = nx ? (nx.reps ? `${nx.reps} REPS` : P.secLabel(nx.secs)) + (nx.side ? ` · ${nx.side}` : '') : '';
      $('[data-target]').innerHTML = ring(1, Math.ceil(remain));
      $('[data-cue]').textContent = nx && nx.note ? nx.note : (nx ? P.info(nx.m).cues[0] || '' : '');
      $('[data-ctl]').innerHTML = `<button class="btn ghost grow" data-c="add">+15 S</button><button class="btn grow" data-c="next">SKIP REST</button>`;
      speak(nx ? `Rest. Next, ${P.info(nx.m).name}.` : 'Rest.');
    } else {
      const m = P.info(s.m);
      $('[data-lbl]').textContent = s.label;
      figure($('[data-stage]'), P.animOf(s.m), { label: m.name });
      $('[data-next]').textContent = '';
      $('[data-name]').textContent = m.name;
      $('[data-side]').textContent = s.side ? `${s.side} SIDE` : '';
      $('[data-cue]').textContent = m.cues[0] || '';
      if (s.secs) {
        remain = s.secs;
        $('[data-target]').innerHTML = ring(1, Math.ceil(remain));
        $('[data-ctl]').innerHTML = `<button class="btn ghost grow" data-c="pause">PAUSE</button><button class="btn ghost grow" data-c="info">HOW</button><button class="btn grow" data-c="next">SKIP</button>`;
        const prevSame = steps[i - 1] && steps[i - 1].m === s.m && steps[i - 1].kind === 'work';
        speak(prevSame && s.side ? 'Switch sides.' : `${m.name}${s.side ? ', ' + s.side.toLowerCase() + ' side' : ''}. ${P.secLabel(s.secs).replace('s', ' seconds').replace('min', 'minutes')}.`);
      } else {
        remain = 0;
        $('[data-target]').innerHTML = `<div class="pl-reps"><span class="big">${esc(s.reps)}</span><span class="label">REPS</span></div>`;
        $('[data-ctl]').innerHTML = `<button class="btn ghost" data-c="info" style="flex:0 0 96px">HOW</button><button class="btn gold grow" data-c="next">DONE ✓<span class="sheen"></span></button>`;
        speak(`${m.name}. ${String(s.reps).replace('–', ' to ').replace('/ SIDE', 'each side').replace('max −1', 'one short of max')}${/max/.test(s.reps) ? '' : ' reps'}.`);
      }
      if (s.note && s.secs) $('[data-cue]').textContent = s.note;
    }
    paused = false;
  }
  function advance() {
    const s = steps[i];
    if (s.kind === 'work') setsDone++;
    if (s.kind === 'work' && s.secs) beep(1320, 0.25);
    i++;
    if (i >= steps.length) return finish();
    show();
  }
  function tick() {
    if (closed) return;
    const now = Date.now(), dt = (now - last) / 1000; last = now;
    const el2 = Math.floor((now - t0) / 1000); $('[data-clock]').textContent = `${Math.floor(el2 / 60)}:${String(el2 % 60).padStart(2, '0')}`;
    const s = steps[i]; if (!s) return;
    if (s.kind === 'work' && Date.now() - cueT > 7000) { const cues = P.info(s.m).cues; if (cues.length > 1) { cueN = (cueN + 1) % cues.length; const c = $('[data-cue]'); c.textContent = cues[cueN]; c.classList.remove('up'); void c.offsetWidth; c.classList.add('up'); } cueT = Date.now(); }
    if (!s.secs || paused) return;
    const before = remain; remain -= dt;
    for (const n of [3, 2, 1]) if (before > n && remain <= n) beep(660, 0.1);
    if (s.kind === 'work' && s.secs >= 40 && !half && remain <= s.secs / 2) { half = true; speak('Halfway. Breathe.'); }
    if (s.kind === 'rest' && s.secs >= 30 && !said10 && remain <= 10) { said10 = true; speak('Ten seconds.'); }
    const arc = $('[data-arc]'), sec = $('[data-sec]');
    if (arc) arc.setAttribute('stroke-dasharray', `${(C * Math.max(0, remain) / s.secs).toFixed(1)} ${C.toFixed(1)}`);
    if (sec) sec.textContent = Math.max(0, Math.ceil(remain));
    if (remain <= 0) advance();
  }
  const iv = setInterval(tick, 200);
  el.addEventListener('click', e => {
    unlockAudio();
    if (e.target.closest('[data-x]')) {
      if (Date.now() - quitArm < 3000) return close();
      quitArm = Date.now(); ctx.toast('Tap ✕ again to quit. He\'ll remember.'); return;
    }
    const b = e.target.closest('[data-c]'); if (!b) return;
    const c = b.dataset.c;
    if (c === 'next') advance();
    else if (c === 'add') { remain += 15; steps[i].secs += 15; }
    else if (c === 'pause') { paused = !paused; b.textContent = paused ? 'GO' : 'PAUSE'; el.classList.toggle('paused', paused); if (paused) speak('Paused.'); }
    else if (c === 'info') { paused = true; const pb = el.querySelector('[data-c=pause]'); if (pb) pb.textContent = 'GO'; openMove(steps[i].m, ''); }
    else if (c === 'home') close();
  });
  function finish() {
    clearInterval(iv);
    const mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    const rec = { t: Date.now(), id, kind, week: W.week, mins, sets: setsDone };
    S().sessions.push(rec); if (S().sessions.length > 1000) S().sessions.splice(0, 200);
    B.addXP(kind === 'train' ? 15 : 5);
    let ticked = false;
    const d = today();
    if (kind === 'train' && S().oaths.some(o => o.id === 'train') && !d.done.train) { d.done.train = Date.now(); B.addXP(10); ticked = true; }
    const n = S().sessions.filter(x => x.kind === 'train').length;
    if (kind === 'train' && [1, 10, 25, 50, 100, 200].includes(n)) B.remember(`path:${n}`, n === 1 ? 'Your first session on the Boyka path. I was there.' : `${n} sessions on the Boyka path. Most people never reach ${n}.`, 'milestone');
    save();
    if (ctx.autoMark && id === 'night') ctx.autoMark('mobility', ctx.toast);
    if (ctx.autoMark && id === 'night') ctx.autoMark('armour', ctx.toast);
    el.classList.remove('resting');
    el.querySelector('.pl-body').innerHTML = `<div class="pl-done"><span class="label" style="color:var(--gold)">${esc(title)}</span>
      <h2 class="big gold-text slam" style="font-size:52px;line-height:1">${kind === 'train' ? 'SESSION<br>SEALED' : 'DONE'}</h2>
      <div class="pl-stats"><div><b class="big">${mins}</b><span class="label">MIN</span></div><div><b class="big">${setsDone}</b><span class="label">${kind === 'train' ? 'SETS' : 'HOLDS'}</span></div><div><b class="big">+${kind === 'train' ? 15 + (ticked ? 10 : 0) : 5}</b><span class="label">BOND</span></div></div>
      ${ticked ? '<p class="quote">TRAIN oath kept. He ticked it for you.</p>' : ''}
      <p class="quote" style="color:var(--muted)">“${kind === 'train' ? 'That\'s my warrior. Eat. Sleep. We go again tomorrow.' : 'Good. The body remembers what you give it.'}”</p></div>`;
    $('[data-ctl]').innerHTML = `<button class="btn grow" data-c="home">BACK TO THE PATH<span class="sheen"></span></button>`;
    $('[data-bar]').style.width = '100%';
    beep(990, 0.18); setTimeout(() => beep(1320, 0.3), 180);
    if (kind === 'train') say('That\'s my warrior.', { slot: 'moving', mood: 'good' }); else speak('Good. The body remembers.');
  }
  function close() {
    closed = true; clearInterval(iv);
    document.removeEventListener('visibilitychange', onVis);
    try { lock && lock.release(); } catch (e) { }
    el.remove();
    if (window.speechSynthesis) speechSynthesis.cancel();
    ctx.after();
  }
  show();
  return close;
}
