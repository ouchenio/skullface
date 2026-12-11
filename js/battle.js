// Skull Face — SUMMON: THE BATTLE.
// Hold the sigil, he rises. Name what's attacking you. Kill it with real actions while the urge wave passes.
import { S, save, dayKey } from './store.js';
import * as B from './brain.js';
import { say, playSlot, unlockAudio } from './voice.js';
import { portrait } from './art.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WAVE = 90; // seconds — an urge rises, peaks and passes in about this long

export const ENEMIES = {
  scroll: { name: 'THE SCROLL', chip: 'SCROLLING', hue: '#6E7BFF', whispers: ['Just five more minutes…', 'You deserve a break.', 'One more video. Then you start.'], acts: ['Phone face-down in another room', 'Stand up. 20 push-ups', 'Open your next oath — 5 minutes only'] },
  junk: { name: 'THE CRAVING', chip: 'JUNK FOOD', hue: '#E0A42E', whispers: ['You trained, you earned it.', 'Just this once.', 'Nobody will know.'], acts: ['Drink a big glass of water', 'Eat real food — protein first', 'Walk outside for 5 minutes'] },
  gym: { name: 'THE COUCH', chip: 'SKIP GYM', hue: '#8C6E5A', whispers: ['You\'re tired. Tomorrow.', 'One day off won\'t matter.', 'It\'s too late now.'], acts: ['Shoes on. Right now', 'Gear in the bag, bag by the door', 'First exercise only — then decide'] },
  study: { name: 'THE FOG', chip: 'SKIP STUDY', hue: '#7FA6A0', whispers: ['You can watch it at the weekend.', 'You won\'t understand it anyway.', 'You\'re too tired to learn.'], acts: ['Phone away, notebook open', 'Press play on one recording', 'Write three notes'] },
  quit: { name: 'THE VOID', chip: 'QUITTING', hue: '#9A6FD0', whispers: ['What\'s the point?', 'You always fall off anyway.', 'Others have it easier. Stop.'], acts: ['Breathe: 4 in, 4 hold, 4 out — four times', 'Do the smallest oath on your list', 'Write one thing you already won'] },
  disrespect: { name: 'THE RAGE', chip: 'ANGER', hue: '#D8402A', whispers: ['Answer them. Now.', 'They need to hear it.', 'Make them pay.'], acts: ['Walk away. No reply for one hour', '50 push-ups or 3 rounds of shadowboxing', 'Write what you\'ll build that they can\'t'] }
};
const HIT = 35, WAVE_HIT = 30;

// shadow creature — smoke body, enemy-coloured eyes
function shadowSVG(id, hue, big = true) {
  return `<svg class="shadow" viewBox="0 0 200 220" aria-hidden="true" style="filter:drop-shadow(0 0 ${big ? 18 : 10}px ${hue}66)"><defs>
    <filter id="sm${id}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".02 .05" numOctaves="3" seed="${id.length * 7}"><animate attributeName="baseFrequency" dur="6s" values=".02 .05;.03 .07;.02 .05" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="${big ? 22 : 14}"/></filter>
    <linearGradient id="sg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B3246"/><stop offset=".45" stop-color="#1A1520"/><stop offset="1" stop-color="#08070A" stop-opacity="0"/></linearGradient>
    <radialGradient id="se${id}"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${hue}"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="100" cy="208" rx="62" ry="8" fill="#000" opacity=".6"/>
    <g filter="url(#sm${id})">
      <path d="M100 30 C84 30 74 18 70 4 C64 22 64 34 68 44 C52 58 46 80 50 100 C34 104 18 98 6 86 C14 110 30 124 50 128 C46 150 36 172 30 200 C50 194 66 204 80 196 C88 206 112 206 120 196 C134 204 150 194 170 200 C164 172 154 150 150 128 C170 124 186 110 194 86 C182 98 166 104 150 100 C154 80 148 58 132 44 C136 34 136 22 130 4 C126 18 116 30 100 30Z" fill="url(#sg${id})" stroke="${hue}" stroke-opacity=".55" stroke-width="1.6"/>
      <path d="M58 150c-6 18-16 30-28 40M142 150c6 18 16 30 28 40M100 170v34" stroke="#0A080C" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    </g>
    <g class="eyes">
      <path d="M62 70 L94 82 L72 90 Q62 84 62 70Z" fill="url(#se${id})"/><path d="M138 70 L106 82 L128 90 Q138 84 138 70Z" fill="url(#se${id})"/>
      <circle cx="78" cy="82" r="2.6" fill="#fff"/><circle cx="122" cy="82" r="2.6" fill="#fff"/>
      <path d="M70 112 l8 9 7-8 8 9 7-9 7 9 8-9 7 8 8-9" fill="none" stroke="${hue}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M72 116 q28 16 56 0" fill="#000" opacity=".6"/>
    </g>
  </svg>`;
}

function sigilSVG() {
  const runes = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<rect x="${(130 + Math.cos(a) * 104 - 2).toFixed(1)}" y="${(130 + Math.sin(a) * 104 - 7).toFixed(1)}" width="4" height="14" fill="#D4AF63" opacity=".55" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(1)} ${(130 + Math.cos(a) * 104).toFixed(1)} ${(130 + Math.sin(a) * 104).toFixed(1)})"/>`; }).join('');
  return `<svg viewBox="0 0 260 260" class="sigil" aria-hidden="true">
    <defs><radialGradient id="sigCore"><stop offset="0" stop-color="#FF8A5A" stop-opacity=".55"/><stop offset=".55" stop-color="#E5532F" stop-opacity=".12"/><stop offset="1" stop-color="#E5532F" stop-opacity="0"/></radialGradient>
    <filter id="sigFire"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2"><animate attributeName="seed" dur="1.2s" values="1;8;3;9" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="5"/></filter></defs>
    <circle cx="130" cy="130" r="125" fill="url(#sigCore)" class="sig-core"/>
    <g class="sig-spin"><circle cx="130" cy="130" r="112" fill="none" stroke="#5A3A2C" stroke-width="1.5" stroke-dasharray="2 7"/>${runes}</g>
    <circle cx="130" cy="130" r="92" fill="none" stroke="#3A2A22" stroke-width="10"/>
    <circle data-fill cx="130" cy="130" r="92" fill="none" stroke="#E5532F" stroke-width="10" stroke-linecap="round" transform="rotate(-90 130 130)" stroke-dasharray="0 600" style="filter:drop-shadow(0 0 8px #E5532F)"/>
    <g class="sig-spin rev"><path d="M130 54 196 168H64z" fill="none" stroke="#D4AF63" stroke-width="1.6" opacity=".7"/><path d="M130 206 64 92h132z" fill="none" stroke="#D4AF63" stroke-width="1.6" opacity=".45"/></g>
    <g filter="url(#sigFire)"><text x="130" y="158" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="86" fill="#E5532F" style="filter:drop-shadow(0 0 10px #E5532F)">8</text></g>
  </svg>`;
}

// rising rumble while holding the sigil
let actx = null, hum = null;
function rumble(on) {
  if (S().settings.sound === 'silent') return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (on) {
      const o = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
      o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = 42; o2.frequency.value = 84; f.type = 'lowpass'; f.frequency.value = 220;
      const t = actx.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 1.1);
      o.frequency.linearRampToValueAtTime(70, t + 1.1); o2.frequency.linearRampToValueAtTime(150, t + 1.1); f.frequency.linearRampToValueAtTime(900, t + 1.1);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(actx.destination); o.start(); o2.start();
      hum = { o, o2, g };
    } else if (hum) {
      const t = actx.currentTime; hum.g.gain.cancelScheduledValues(t); hum.g.gain.setValueAtTime(hum.g.gain.value, t); hum.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      const h = hum; setTimeout(() => { try { h.o.stop(); h.o2.stop(); } catch (e) { } }, 300); hum = null;
    }
  } catch (e) { }
}

// ---------- the record ----------
const battles = () => S().summons.filter(x => x.battle && !x.battle.open && !x.battle.fled);
function record() {
  const all = battles(), wins = all.filter(x => x.battle.won).length;
  const per = Object.keys(ENEMIES).map(k => { const b = all.filter(x => x.pull === k); return { k, n: b.length, w: b.filter(x => x.battle.won).length }; }).filter(x => x.n).sort((a, b) => b.n - a.n);
  return { all, wins, losses: all.length - wins, per };
}
// when does each enemy attack? → { pull, hour, n } for the strongest pattern of the last 30 days
export function attackPatterns() {
  const since = Date.now() - 30 * 864e5, out = [];
  for (const k of Object.keys(ENEMIES)) {
    const hrs = {}; S().summons.filter(x => x.pull === k && x.t >= since).forEach(x => { const h = new Date(x.t).getHours(); hrs[h] = (hrs[h] || 0) + 1; hrs[(h + 1) % 24] = (hrs[(h + 1) % 24] || 0) + 0.5; });
    const top = Object.entries(hrs).sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] >= 3) out.push({ pull: k, hour: +top[0], n: Math.floor(top[1]) });
  }
  return out.sort((a, b) => b.n - a.n);
}
export const hh = h => String(h).padStart(2, '0') + ':00';
// a warning if an enemy usually attacks within the next hour (shown once a day per enemy)
export function warningNow() {
  const h = new Date().getHours(), k = dayKey(), s = S();
  s.warned = s.warned || {};
  for (const p of attackPatterns()) {
    if ((p.hour - h + 24) % 24 <= 1 && !s.warned[k + p.pull]) {
      s.warned[k + p.pull] = 1; Object.keys(s.warned).filter(x => !x.startsWith(k)).forEach(x => delete s.warned[x]); save();
      return `${ENEMIES[p.pull].name} usually attacks around ${hh(p.hour)}. ${ENEMIES[p.pull].acts[0]} — before it starts.`;
    }
  }
  return null;
}

// ================= screen =================
export function battleScreen(app, ctx) {
  let phase = 'sigil', foe = null, hp = 100, done = [], waveLeft = WAVE, waveDone = false, t0 = 0, iv = 0, last = 0, whisperIv = 0, holdRaf = 0;
  const cleanups = [];
  app.innerHTML = `<section class="screen battle">
    <div class="top"><span class="brand">SKULL FACE</span><a class="icon-btn" href="#settings" aria-label="Settings">${ctx.ICON.gear}</a></div>
    <div id="bstage"></div>
  </section>`;
  const stage = app.querySelector('#bstage');
  const $ = s => stage.querySelector(s);

  function draw() {
    clearInterval(iv); clearInterval(whisperIv); cancelAnimationFrame(holdRaf);
    if (phase === 'sigil') drawSigil();
    else if (phase === 'choose') drawChoose();
    else if (phase === 'fight') drawFight();
    stage.querySelectorAll('.up').forEach((n, i) => n.style.animationDelay = (i * 0.05).toFixed(2) + 's');
  }

  // ---- 1. the sigil ----
  function drawSigil() {
    const r = record(), pats = attackPatterns();
    stage.innerHTML = `<div class="stack center" style="gap:4px;margin-top:4px"><h1 class="big fire-text slam" style="font-size:60px">SUMMON</h1><p class="cinzel" style="color:var(--muted);font-weight:600">Something attacking you? Hold the sigil. I'll rise.</p></div>
      <button type="button" class="sigil-btn" data-hold aria-label="Press and hold to summon Skull Face">${sigilSVG()}<span class="hold-lbl">HOLD</span></button>
      ${warRecord(r, pats)}`;
    const btn = $('[data-hold]'), fill = btn.querySelector('[data-fill]'), lbl = btn.querySelector('.hold-lbl');
    let start = 0;
    const loop = () => {
      const p = Math.min(1, (performance.now() - start) / 1100);
      fill.setAttribute('stroke-dasharray', `${(p * 578).toFixed(1)} 600`);
      btn.style.setProperty('--p', p);
      if (p >= 1) { finishHold(); return; }
      holdRaf = requestAnimationFrame(loop);
    };
    const down = e => { if (start) return; e.preventDefault(); unlockAudio(); start = performance.now(); btn.classList.add('holding'); lbl.textContent = 'RISING…'; rumble(true); if (navigator.vibrate) navigator.vibrate(30); holdRaf = requestAnimationFrame(loop); };
    const up = () => { if (!start) return; start = 0; cancelAnimationFrame(holdRaf); rumble(false); btn.classList.remove('holding'); lbl.textContent = 'HOLD'; fill.setAttribute('stroke-dasharray', '0 600'); btn.style.setProperty('--p', 0); };
    const finishHold = () => {
      start = 0; rumble(false); if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
      playSlot('rock-hit', { volume: 0.9, exclusive: false });
      btn.classList.add('burst'); setTimeout(() => { phase = 'choose'; draw(); }, 520);
    };
    btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
    btn.addEventListener('contextmenu', e => e.preventDefault());
    btn.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) down(e); });
    btn.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') up(); });
  }

  function warRecord(r, pats) {
    if (!r.all.length) return `<p class="small center" style="margin-top:6px">Every battle you fight here goes on your war record. He learns when your enemies come for you — and warns you before they do.</p>`;
    const max = Math.max(...r.per.map(x => x.n));
    return `<article class="card warrec up"><div class="spread"><span class="label">WAR RECORD</span><span class="meta"><b style="color:var(--gold2)">${r.wins}</b> WON · ${r.losses} LOST</span></div>
      <div class="stack" style="gap:8px;margin-top:10px">${r.per.map(x => `<div class="wr-row"><span>${ENEMIES[x.k].name}</span><span class="wr-bar"><i style="width:${(x.n / max * 100).toFixed(0)}%;background:linear-gradient(90deg,#3A2A22,${ENEMIES[x.k].hue})"></i></span><b>${x.w}/${x.n}</b></div>`).join('')}</div>
      ${pats.length ? `<div class="rule"><i></i></div><span class="label" style="color:var(--ember2)">HE KNOWS WHEN THEY COME</span>${pats.slice(0, 3).map(p => `<p class="small" style="color:var(--bone)">${ENEMIES[p.pull].name} attacks most around <b style="color:var(--gold2)">${hh(p.hour)}</b> — ${p.n}× this month.</p>`).join('')}` : ''}
    </article>`;
  }

  // ---- 2. name the enemy ----
  function drawChoose() {
    stage.innerHTML = `<div class="rise up"><div class="rise-skull">${portrait({ p: 'bt', vb: '70 40 250 330', hood: true, bg: false })}</div></div>
      <p class="cinzel center up" style="font-weight:700;font-size:22px;color:var(--bone2);margin-top:-6px">“I'm here. What's attacking you?”</p>
      <div class="foes">${Object.entries(ENEMIES).map(([k, e]) => `<button type="button" class="foe up" data-foe="${k}" style="--h:${e.hue}"><span class="foe-art">${shadowSVG('c' + k, e.hue, false)}</span><b>${e.chip}</b><span>${e.name}</span></button>`).join('')}</div>
      <button class="btn ghost up" data-back>NOTHING. I WAS TESTING YOU.</button>`;
    say("I'm here. What's attacking you?", { mood: 'good' });
    stage.querySelectorAll('[data-foe]').forEach(b => b.addEventListener('click', () => startFight(b.dataset.foe)));
    $('[data-back]').addEventListener('click', () => { phase = 'sigil'; draw(); });
  }

  // ---- 3. the fight ----
  function startFight(k) {
    foe = k; hp = 100; done = []; waveLeft = WAVE; waveDone = false; t0 = Date.now();
    S().summons.push({ t: Date.now(), pull: k, moved: false, battle: { won: false, open: true } });
    if (S().summons.length > 500) S().summons.splice(0, 100);
    save();
    phase = 'fight'; draw();
    const r = B.summonReply(k);
    say(`${r.reply} ${r.order}`, { slot: r.slot, mood: 'bad' });
    const fresh = B.analyze(); if (fresh.length) ctx.toast('He noticed a pattern. See MIND.');
  }
  function drawFight() {
    const e = ENEMIES[foe], r = B.summonReply(foe);
    stage.innerHTML = `<div class="arena corners" style="--h:${e.hue}">
        <div class="ar-hp"><span class="label" style="color:${e.hue}">${e.name}</span><span class="hpbar"><i data-hp style="width:${hp}%"></i></span><b data-hpn>${hp}</b></div>
        <div class="ar-fighters">
          <div class="ar-me" data-me>${portrait({ p: 'bm', vb: '84 56 222 300', hood: false, bg: false })}</div>
          <span class="ar-vs">VS</span>
          <div class="ar-foe" data-foe-art>${shadowSVG('f' + foe, e.hue)}<span class="whisper" data-whisper>“${esc(e.whispers[0])}”</span></div>
        </div>
      </div>
      <p class="cinzel up" style="font-weight:700;font-size:19px;line-height:1.3;color:var(--bone2)">“${esc(r.reply)}”</p>
      <span class="label" style="color:var(--ember2)">STRIKE IT DOWN — EACH ONE HITS</span>
      <div class="stack" style="gap:8px">${e.acts.map((a, i) => `<button type="button" class="strike up${done.includes(i) ? ' hit' : ''}" data-strike="${i}" ${done.includes(i) ? 'disabled' : ''}><span class="sw">⚔</span><span class="tx">${esc(a)}</span><b>−${HIT}</b></button>`).join('')}</div>
      <div class="wave card up"><div class="spread"><span class="label">THE URGE WAVE</span><b class="anton" data-wt style="font-size:24px;letter-spacing:.05em">1:30</b></div>
        <svg viewBox="0 0 300 64" class="wave-svg" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62 C60 62 90 6 150 6 S240 62 300 62" fill="none" stroke="#3A2A22" stroke-width="3"/><path data-wp d="M0 62 C60 62 90 6 150 6 S240 62 300 62" fill="none" stroke="${e.hue}" stroke-width="3" stroke-dasharray="0 400" style="filter:drop-shadow(0 0 6px ${e.hue})"/><circle data-wd r="6" fill="#fff" cx="0" cy="62"/></svg>
        <p class="small">Urges rise, peak and pass. Don't feed it — ride it. When the wave breaks, it takes damage too.</p></div>
      <button class="btn ghost" data-lose style="opacity:.75">IT GOT ME THIS TIME</button>`;
    const wp = $('[data-wp]'), wd = $('[data-wd]'), len = wp.getTotalLength ? wp.getTotalLength() : 340;
    let wi = 0;
    whisperIv = setInterval(() => { const w = $('[data-whisper]'); if (!w) return; wi = (wi + 1) % e.whispers.length; w.textContent = `“${e.whispers[wi]}”`; w.classList.remove('wfade'); void w.offsetWidth; w.classList.add('wfade'); }, 4200);
    last = Date.now();
    iv = setInterval(() => {
      const now = Date.now(); waveLeft -= (now - last) / 1000; last = now;
      const p = Math.min(1, 1 - waveLeft / WAVE);
      if (wp.getPointAtLength) { const pt = wp.getPointAtLength(p * len); wd.setAttribute('cx', pt.x); wd.setAttribute('cy', pt.y); }
      wp.setAttribute('stroke-dasharray', `${(p * len).toFixed(1)} 400`);
      const s = Math.max(0, Math.ceil(waveLeft)); const wt = $('[data-wt]'); if (wt) wt.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (waveLeft <= 0 && !waveDone) { waveDone = true; clearInterval(iv); if (wt) wt.textContent = 'BROKEN'; hit(WAVE_HIT, 'THE WAVE BROKE'); }
    }, 100);
    stage.querySelectorAll('[data-strike]').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.strike; if (done.includes(i)) return;
      done.push(i); b.classList.add('hit'); b.disabled = true;
      hit(HIT, null);
    }));
    $('[data-lose]').addEventListener('click', lose);
  }
  function hit(n, msg) {
    if (phase !== 'fight') return;
    hp = Math.max(0, hp - n);
    const bar = $('[data-hp]'), hn = $('[data-hpn]'), fa = $('[data-foe-art]'), me = $('[data-me]');
    if (bar) bar.style.width = hp + '%'; if (hn) hn.textContent = hp;
    if (me) { me.classList.remove('lunge'); void me.offsetWidth; me.classList.add('lunge'); }
    if (fa) {
      fa.classList.remove('struck'); void fa.offsetWidth; fa.classList.add('struck');
      const d = document.createElement('span'); d.className = 'dmg'; d.textContent = msg ? `−${n} · ${msg}` : `−${n}`; fa.appendChild(d); setTimeout(() => d.remove(), 1100);
      for (let k = 0; k < 10; k++) { const sp = document.createElement('i'); sp.className = 'spark'; sp.style.setProperty('--dx', (Math.random() * 120 - 60).toFixed(0) + 'px'); sp.style.setProperty('--dy', (-Math.random() * 90 - 10).toFixed(0) + 'px'); fa.appendChild(sp); setTimeout(() => sp.remove(), 700); }
      fa.style.setProperty('--life', (0.35 + hp / 100 * 0.65).toFixed(2));
    }
    playSlot('rock-hit', { volume: 0.7, exclusive: false });
    if (navigator.vibrate) navigator.vibrate(40);
    if (hp <= 0) setTimeout(win, 650);
  }
  function close(won) {
    clearInterval(iv); clearInterval(whisperIv);
    const rec = S().summons.filter(x => x.battle && x.battle.open).pop();
    const secs = Math.round((Date.now() - t0) / 1000);
    if (rec) { rec.battle = { won, secs, acts: done.slice(), wave: waveDone }; rec.moved = won; }
    if (won) { B.addXP(10); if (ctx.autoMark) ctx.autoMark('wave', ctx.toast); }
    const pats = attackPatterns().filter(p => p.pull === foe);
    if (pats[0]) B.remember(`hour:${foe}`, `${ENEMIES[foe].name} comes for you around ${hh(pats[0].hour)}. I'll warn you before it does.`, 'rule');
    save();
    return { secs, pats };
  }
  function win() {
    const { secs, pats } = close(true), e = ENEMIES[foe];
    const fa = $('[data-foe-art]'); if (fa) fa.classList.add('dying');
    playSlot('rock-good', { volume: 0.9, exclusive: false });
    setTimeout(() => {
      const r = record();
      stage.innerHTML = `<div class="victory">
        <span class="label" style="color:${e.hue}">${e.name}</span>
        <h1 class="big gold-text slam" style="font-size:64px;line-height:.95">ENEMY<br>SLAIN</h1>
        <div class="pl-stats"><div><b class="big">${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><span class="label">TIME</span></div><div><b class="big">${r.wins}</b><span class="label">WINS</span></div><div><b class="big">+10</b><span class="label">BOND</span></div></div>
        <p class="quote">“That's my warrior. It'll come back — and you'll kill it again.”</p>
        ${pats[0] ? `<p class="small center" style="color:var(--gold)">He learned: ${e.name} hits you around ${hh(pats[0].hour)}. He'll warn you before.</p>` : ''}
        <a class="btn" href="#dawn">BACK TO THE OATHS<span class="sheen"></span></a>
        <button class="btn ghost" data-again>SUMMON AGAIN</button></div>`;
      $('[data-again]').addEventListener('click', () => { phase = 'sigil'; draw(); });
      say("That's my warrior.", { slot: 'moving', mood: 'good' });
    }, 900);
  }
  function lose() {
    const { pats } = close(false), e = ENEMIES[foe];
    playSlot('rock-bad', { volume: 0.7, exclusive: false });
    const r = record();
    stage.innerHTML = `<div class="victory">
      <span class="label" style="color:${e.hue}">${e.name}</span>
      <h1 class="big slam" style="font-size:46px;line-height:1;color:var(--bone2)">ONE BATTLE.<br>NOT THE WAR.</h1>
      <p class="quote">“It got you this time. Now you know its face. Next time I'll be standing in front of you before it opens its mouth.”</p>
      <p class="small center">${r.wins} won · ${r.losses} lost. ${pats[0] ? `It usually comes around ${hh(pats[0].hour)}.` : 'Every fight you log makes me sharper.'}</p>
      <button class="btn" data-again>FIGHT IT AGAIN NOW<span class="sheen"></span></button>
      <a class="btn ghost" href="#dawn">BACK TO THE OATHS</a></div>`;
    $('[data-again]').addEventListener('click', () => startFight(foe));
    say('One battle. Not the war. Get up.', { mood: 'bad' });
  }

  draw();
  return () => {
    clearInterval(iv); clearInterval(whisperIv); cancelAnimationFrame(holdRaf); rumble(false);
    if (phase === 'fight') { const rec = S().summons.filter(x => x.battle && x.battle.open).pop(); if (rec) { rec.battle = { won: false, fled: true, acts: done.slice() }; save(); } }
  };
}
