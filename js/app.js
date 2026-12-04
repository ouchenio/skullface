// Skull Face — screens and wiring.
import { S, save, today, dayKey, ageAndDay, parseDay, addDays, WEEKDAYS, MOMENTS, uid, clips, tracks, exportData, importData, resetAll } from './store.js';
import * as B from './brain.js';
import { say, rock, rockSound, playSlot, hasBundled, ready as audioReady, SLOTS, unlockAudio, voices, ambience, ambienceRefresh } from './voice.js';
import * as M from './music.js';
import { portrait, summoningFigure, deck } from './art.js';
import { programScreen } from './programui.js';
import * as PG from './program.js';

const GOLD = '#D4AF63', EMBER = '#E5532F';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
const ICON = {
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5 19 12 8 19Z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M6 5l9 7-9 7zM18 5v14"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M18 5l-9 7 9 7zM6 5v14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.5 3 2.5 3-1-3 0-6 0-8z"/></svg>'
};

// ---------- small UI helpers ----------
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function embers() {
  const e = $('#embers'); e.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('span'); const z = 2 + (i % 3);
    s.style.cssText = `left:${5 + i * 9.5}%;width:${z}px;height:${z}px;animation-duration:${6 + (i * 7) % 6}s;animation-delay:-${(i * 13) % 9}s;--dx:${(i % 2 ? -1 : 1) * (8 + i * 2)}px`;
    e.appendChild(s);
  }
}
function sheet(html, mount) {
  const w = document.createElement('div'); w.className = 'sheet'; w.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => w.remove();
  w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-close]')) close(); });
  document.body.appendChild(w);
  if (mount) mount(w.querySelector('.panel'), close);
  const f = w.querySelector('input,button,select,textarea'); if (f) f.focus();
  return close;
}
function confirmSheet(text, yes, onYes) {
  sheet(`<p class="quote">${esc(text)}</p><div class="row"><button class="btn ghost grow" data-close>CANCEL</button><button class="btn grow" data-yes>${esc(yes)}</button></div>`,
    (p, close) => p.querySelector('[data-yes]').addEventListener('click', () => { close(); onYes(); }));
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
}
function replay(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

// ---------- router ----------
let cleanup = null;
const ROUTES = { summoning, pact, dawn, program, summon, hymns, mind, judgment, settings };
function route() {
  const sealed = !!S().profile.sealedAt;
  let r = location.hash.slice(1).split('?')[0];
  if (!ROUTES[r]) r = sealed ? 'dawn' : 'summoning';
  if (!sealed && !['summoning', 'pact'].includes(r)) r = 'summoning';
  if (cleanup) { cleanup(); cleanup = null; }
  document.querySelectorAll('.summoning').forEach(n => n.remove());
  const noNav = r === 'summoning' || r === 'pact';
  document.body.classList.toggle('nonav', noNav);
  $('#nav').hidden = noNav;
  document.querySelectorAll('#nav a').forEach(a => a.dataset.tab === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  app.scrollTop = 0;
  cleanup = ROUTES[r]() || null;
  updateMini();
  syncAmbience();
}
// Background sound follows the screen — silent during the summoning, on War Hymns and while music plays.
const curRoute = () => { const r = location.hash.slice(1).split('?')[0]; return ROUTES[r] ? r : 'dawn'; };
function syncAmbience() {
  const r = document.querySelector('.summoning') ? 'summoning' : document.querySelector('.player') ? 'summon' : curRoute();
  ambience(M.st.playing ? null : r);
}
document.addEventListener('pointerdown', () => { unlockAudio(); syncAmbience(); }, { capture: true });
window.addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

// ---------- actions (event delegation) ----------
const ACT = {};
app.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || !app.contains(t)) return;
  unlockAudio();
  const f = ACT[t.dataset.act]; if (f) f(t, e);
});

// =================== SUMMONING ===================
function summoning() {
  const w = document.createElement('div'); w.className = 'summoning gate';
  w.innerHTML = `<button class="gate-btn" data-gate><span class="cinzel">TAP TO SUMMON HIM</span><span class="small">sound on</span></button>
  <div class="fig">${summoningFigure()}</div><div class="flash"></div>
  <div class="txt">
    <h1 class="rv-title cinzel gold-text" style="font-weight:900;font-size:34px;line-height:1.1;padding-left:.2em;white-space:nowrap">SKULL FACE</h1>
    <span class="label up" style="animation-delay:3.8s;letter-spacing:.18em;white-space:nowrap">GUARDIAN · SINCE THE AGE OF EIGHT</span>
    <p class="quote up" style="animation-delay:4.1s">“Rise. I'll stand between you and the fear.”</p>
    <button class="btn up" style="align-self:stretch;animation-delay:4.5s;font-family:Cinzel,serif;font-weight:900;letter-spacing:.3em" data-rise>RISE<span class="sheen"></span></button>
  </div>`;
  document.body.appendChild(w);
  let intro = null;
  w.querySelector('[data-gate]').addEventListener('click', async () => {
    unlockAudio();
    w.classList.remove('gate');
    if (S().settings.sound === 'silent') return;
    await audioReady;
    intro = await playSlot('intro', { volume: 0.9, exclusive: false });
    if (!intro) setTimeout(() => rockSound('good'), 2300);
  });
  const fade = () => { if (!intro) return; const a = intro; intro = null; const t = setInterval(() => { a.volume = Math.max(0, a.volume - 0.08); if (a.volume <= 0.01) { a.pause(); clearInterval(t); } }, 80); };
  w.querySelector('[data-rise]').addEventListener('click', () => {
    unlockAudio(); fade();
    S().profile.seenSummoning = true; save();
    say("Rise. I'll stand between you and the fear.", { slot: 'pact', mood: 'good' });
    go(S().profile.sealedAt ? 'dawn' : 'pact');
  });
  app.innerHTML = '';
  return () => { fade(); w.remove(); };
}

// =================== PACT ===================
function pact() {
  const p = S().profile;
  const PILLARS = ['BODY', 'MIND', 'WEALTH', 'SPIRIT', 'LOOKS'];
  app.innerHTML = `<section class="screen">
    <div style="height:min(42vh,340px);margin:0 -20px;position:relative;overflow:hidden">${portrait({ p: 'pc', vb: '20 10 350 380' })}
      <div style="position:absolute;inset:auto 0 0 0;height:90px;background:linear-gradient(180deg,transparent,#0E0C0B)"></div></div>
    <h1 class="cinzel center up" style="font-weight:700;font-size:25px;line-height:1.25;text-wrap:balance">Since you were eight, I've stood behind you.</h1>
    <p class="center up" style="color:var(--muted);font-size:18px;animation-delay:.3s">I took the hits you couldn't take. I sharpened what was dull. Now you're grown — and the real fight starts.</p>
    <div class="rule"><i></i></div>
    <div class="field"><label for="pname">WHAT DO I CALL YOU?</label><input id="pname" type="text" value="${esc(p.name)}" autocomplete="given-name"></div>
    <div class="field"><label for="pborn">WHEN WERE YOU BORN?</label><input id="pborn" type="date" value="${esc(p.born)}"></div>
    <div class="field"><span class="label">WHAT ARE WE FORGING?</span>
      <div class="row" style="flex-wrap:wrap;gap:8px">${PILLARS.map(x => `<button type="button" class="chip" aria-pressed="${p.pillars.includes(x)}" data-pillar="${x}">${x}</button>`).join('')}</div></div>
    <button class="btn" data-act="seal" style="margin-top:6px">SEAL THE PACT<span class="sheen"></span></button>
    <p class="small center">Lives on your phone. Works without internet.</p>
  </section>`;
  app.querySelectorAll('[data-pillar]').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
}
ACT.seal = () => {
  const p = S().profile;
  p.name = $('#pname').value.trim() || 'warrior';
  p.born = $('#pborn').value || p.born;
  p.pillars = [...app.querySelectorAll('[data-pillar][aria-pressed=true]')].map(b => b.dataset.pillar);
  const first = !p.sealedAt;
  p.sealedAt = p.sealedAt || Date.now();
  if (first) { B.remember('pact', `You sealed the pact on ${new Date().toDateString()}. ${p.pillars.join(', ')}. No going back.`, 'milestone'); B.addXP(20); }
  save();
  say(`It's sealed, ${p.name}. Now we work.`, { slot: 'pact' });
  go('dawn');
};

// =================== DAWN ===================
function ringSVG(kept, total, accent) {
  const C = 2 * Math.PI * 84, frac = total ? kept / total : 0;
  return `<svg class="halo" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="105" fill="none" stroke="${accent}" opacity=".45" stroke-dasharray="10 6"/><circle cx="110" cy="110" r="97" fill="none" stroke="${accent}" opacity=".85" stroke-width="8" stroke-dasharray="1.4 23.99"/></svg>
  <svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="84" fill="none" stroke="#2A2320" stroke-width="5"/><circle class="ring-prog" data-ring cx="110" cy="110" r="84" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" transform="rotate(-90 110 110)" stroke-dasharray="${(C * frac).toFixed(1)} ${C.toFixed(1)}"/></svg>`;
}
function dawn() {
  B.analyze();
  const d = today(), oaths = B.orderedOaths(), total = oaths.length, kept = oaths.filter(o => d.done[o.id]).length;
  const full = total && kept >= total, accent = full ? GOLD : EMBER;
  const { age, day } = ageAndDay();
  app.innerHTML = `<section class="screen">
    <div class="top"><span class="brand">SKULL FACE</span><span class="row" style="gap:4px"><span class="meta">${age !== null ? `AGE ${age} · DAY ${day}` : ''}</span><a class="icon-btn" href="#settings" aria-label="Settings">${ICON.gear}</a></span></div>
    <div class="hero">
      <div class="ringwrap" id="ring">${ringSVG(kept, total, accent)}
        <div style="position:absolute;inset:24px;border-radius:50%;overflow:hidden;box-shadow:0 0 40px rgba(229,83,47,.25)">${portrait({ p: 'dw', accent, core: full ? '#FFF3D0' : '#FFE2C8', vb: '62 52 266 266', hood: false })}</div>
      </div>
      <div id="verdict" class="big slam ${full ? 'gold-text' : 'fire-text'}" style="font-size:38px;margin-top:8px">${B.verdict(kept, total)}</div>
      <p id="dline" class="quote up" style="margin-top:6px;max-width:330px">“${esc(B.dawnLine(kept, total))}”</p>
      <span id="streak" class="meta" style="margin-top:6px"></span>
    </div>
    ${pathCard()}
    <div class="rule"><i></i></div>
    <div class="spread"><span class="label">TODAY'S OATHS</span><span class="row" style="gap:2px"><span id="count" class="big" style="font-size:18px;color:${accent}">${kept} / ${total}</span><button class="icon-btn" data-act="edit-oaths" aria-label="Edit your oaths">${ICON.pen}</button></span></div>
    <div id="oaths" class="stack" style="gap:6px"></div>
  </section>`;
  drawOaths();
  return null;
}
function pathCard() {
  const W = PG.weekInfo(S().program.start || S().profile.sealedAt), ses = PG.SESSIONS[new Date().getDay()];
  const done = S().sessions.some(x => x.kind === 'train' && dayKey(new Date(x.t)) === dayKey());
  return `<a class="card pathcard up" href="#program"><span class="label" style="color:${done ? 'var(--gold)' : 'var(--ember2)'}">TODAY ON THE PATH · WEEK ${W.week}</span>
    <span class="row" style="justify-content:space-between"><b class="big" style="font-size:24px">${esc(ses.name)}</b><span class="meta">${done ? 'SEALED ✓' : `≈ ${PG.sessionMinutes(ses, W.phase)} MIN ›`}</span></span>
    <span class="small">${esc(ses.sub)}</span></a>`;
}
function drawOaths() {
  const d = today(), oaths = B.orderedOaths(), total = oaths.length, kept = oaths.filter(o => d.done[o.id]).length;
  const box = $('#oaths'); if (!box) return;
  box.innerHTML = oaths.map((o, i) => `<button type="button" class="oath up${d.done[o.id] ? ' done' : ''}" style="animation-delay:${(.1 + i * .05).toFixed(2)}s" data-act="oath" data-id="${esc(o.id)}" aria-pressed="${!!d.done[o.id]}">
    <span class="box">${d.done[o.id] ? '<i></i>' : ''}</span>
    <span class="tx"><b>${esc(o.title)}</b><span>${B.isDodged(o.id) ? '<span style="color:var(--ember2)">You dodge this one. ' : '<span>'}</span>${esc(o.sub)}</span></span>
    <span class="when">${esc(o.when)}</span></button>`).join('') || '<p class="small">No oaths yet. Tap the pen to write them.</p>';
  const st = B.stats();
  const s = $('#streak'); if (s) s.textContent = st.streak ? `STREAK · ${st.streak} ${st.streak > 1 ? 'DAYS' : 'DAY'}${st.best > st.streak ? ` · BEST ${st.best}` : ''}` : (st.best ? `BEST STREAK · ${st.best}` : '');
  return { kept, total };
}
ACT.oath = t => {
  const d = today(), id = t.dataset.id, was = !!d.done[id];
  const before = Object.keys(d.done).length, total = S().oaths.length;
  if (was) { delete d.done[id]; B.addXP(-10); } else { d.done[id] = Date.now(); B.addXP(10); }
  const kept = Object.keys(d.done).filter(k => S().oaths.some(o => o.id === k)).length;
  const full = total && kept >= total;
  if (full && before < total) B.addXP(30);
  save();
  const fresh = B.analyze();
  // update in place: ring, verdict, line, list
  const accent = full ? GOLD : EMBER;
  const ring = $('#ring');
  if (ring) { const C = 2 * Math.PI * 84; const r = ring.querySelector('[data-ring]'); r.setAttribute('stroke-dasharray', `${(C * kept / total).toFixed(1)} ${C.toFixed(1)}`); r.setAttribute('stroke', accent); ring.querySelectorAll('.halo circle').forEach(c => c.setAttribute('stroke', accent)); }
  const v = $('#verdict'); if (v) { v.textContent = B.verdict(kept, total); v.className = `big ${full ? 'gold-text' : 'fire-text'}`; replay(v, 'slam'); }
  const line = B.dawnLine(kept, total);
  const l = $('#dline'); if (l) { l.textContent = `“${line}”`; replay(l, 'up'); }
  const c = $('#count'); if (c) { c.textContent = `${kept} / ${total}`; c.style.color = accent; }
  if (!was && full) { say(`Outstanding. ${line}`, { slot: 'outstanding', mood: 'good' }); }
  else if (!was && before === 0 && d.greeted !== true) { d.greeted = true; save(); say('Get up. The weak ones are still asleep. We have work to do.', { slot: 'dawn', mood: 'good' }); }
  else if (!was) { say(['Good.', 'Again.', 'Keep moving.', 'That’s one.', 'Yes.'][kept % 5], { slot: 'oath', mood: 'hit' }); }
  else rockSound('bad');
  drawOaths();
  if (fresh.length) toast('Skull Face learned something about you. See MIND.');
};
ACT['edit-oaths'] = () => editOaths();
function editOaths() {
  const rows = () => S().oaths.map(o => `<div class="stack card" style="gap:8px;padding:12px" data-oid="${esc(o.id)}">
      <div class="field"><label>OATH</label><input type="text" data-k="title" value="${esc(o.title)}"></div>
      <div class="row"><div class="field grow"><label>DETAIL</label><input type="text" data-k="sub" value="${esc(o.sub)}"></div><div class="field" style="width:96px"><label>WHEN</label><input type="text" data-k="when" value="${esc(o.when)}"></div></div>
      <button type="button" class="btn ghost" data-del>REMOVE</button></div>`).join('');
  sheet(`<div class="spread"><h2 class="cinzel" style="font-size:20px">Your oaths</h2><button class="icon-btn" data-close aria-label="Close">${ICON.x}</button></div>
    <p class="small">He judges you by these. Keep them few and real.</p><div class="stack" data-list>${rows()}</div>
    <button type="button" class="btn ghost" data-add>+ ADD AN OATH</button><button type="button" class="btn" data-save>SWEAR TO THESE</button>`, (p, close) => {
    const list = p.querySelector('[data-list]');
    const collect = () => [...list.querySelectorAll('[data-oid]')].map(r => ({ id: r.dataset.oid, title: r.querySelector('[data-k=title]').value.trim(), sub: r.querySelector('[data-k=sub]').value.trim(), when: r.querySelector('[data-k=when]').value.trim().toUpperCase() || 'ANY' })).filter(o => o.title);
    list.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d) d.closest('[data-oid]').remove(); });
    p.querySelector('[data-add]').addEventListener('click', () => {
      const div = document.createElement('div');
      div.innerHTML = `<div class="stack card" style="gap:8px;padding:12px" data-oid="${uid()}"><div class="field"><label>OATH</label><input type="text" data-k="title" placeholder="e.g. Learn 20 French words"></div><div class="row"><div class="field grow"><label>DETAIL</label><input type="text" data-k="sub"></div><div class="field" style="width:96px"><label>WHEN</label><input type="text" data-k="when" value="ANY"></div></div><button type="button" class="btn ghost" data-del>REMOVE</button></div>`;
      list.appendChild(div.firstElementChild); list.lastElementChild.querySelector('input').focus();
    });
    p.querySelector('[data-save]').addEventListener('click', () => {
      S().oaths = collect(); today(); save(); close(); toast('Oaths sworn.'); route();
    });
  });
}

// =================== PROGRAM ===================
function program() {
  return programScreen(app, { sheet, toast, ICON, after: () => { syncAmbience(); if (curRoute() === 'program') route(); } });
}

// =================== SUMMON ===================
function summon() {
  app.innerHTML = `<section class="screen">
    <div class="top"><span class="brand">SKULL FACE</span><a class="icon-btn" href="#settings" aria-label="Settings">${ICON.gear}</a></div>
    <div><h1 class="big fire-text slam" style="font-size:64px;transform-origin:left">SUMMON</h1><p class="cinzel" style="color:var(--muted);font-weight:500">Tell me what's pulling you down.</p></div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${B.PULLS.map(p => `<button type="button" class="chip" data-act="pull" data-id="${p.id}" aria-pressed="false">${esc(p.label)}</button>`).join('')}</div>
    <section id="answer" class="card corners" aria-live="polite" style="display:flex;flex-direction:column;gap:14px">
      <div class="row" style="align-items:flex-start;gap:14px">
        <div style="flex:none;width:64px;height:76px">${portrait({ p: 'sm2', vb: '84 56 222 300', hood: false, bg: false })}</div>
        <p id="reply" class="cinzel" style="font-weight:700;font-size:19px;line-height:1.3;color:var(--bone2)">“I'm here. Pick what's pulling at you.”</p>
      </div>
      <div class="rule"><i style="background:var(--ember);border:0"></i></div>
      <div><span class="label" style="color:var(--ember2)">YOUR ORDER</span><p id="order" style="font-size:21px;font-weight:600;line-height:1.25;color:var(--bone2)">Pick one. Be honest.</p></div>
    </section>
    <button id="move" class="btn" data-act="move" disabled>I'M MOVING<span class="sheen"></span></button>
  </section>`;
}
ACT.pull = t => {
  app.querySelectorAll('[data-act=pull]').forEach(b => b.setAttribute('aria-pressed', b === t));
  const r = B.summonReply(t.dataset.id);
  S().summons.push({ t: Date.now(), pull: t.dataset.id, moved: false });
  if (S().summons.length > 500) S().summons.splice(0, 100);
  save(); const fresh = B.analyze();
  $('#reply').textContent = `“${r.reply}”`; replay($('#reply'), 'up');
  $('#order').textContent = r.order; replay($('#order'), 'up');
  const m = $('#move'); m.disabled = false; m.innerHTML = 'I\'M MOVING<span class="sheen"></span>'; m.classList.remove('gold');
  say(`${r.reply} ${r.order}`, { slot: r.slot, mood: 'bad' });
  if (fresh.length) toast('He noticed a pattern. See MIND.');
};
ACT.move = t => {
  const last = S().summons[S().summons.length - 1];
  if (last && !last.moved) { last.moved = true; B.addXP(5); save(); }
  t.innerHTML = 'THAT\'S MY WARRIOR<span class="sheen"></span>'; t.classList.add('gold'); replay(t, 'shake');
  say("That's my warrior.", { slot: 'moving', mood: 'good' });
};

// =================== HYMNS ===================
const MOMENT_LINES = {
  dawn: 'Rise slow. Then rise hard. Start here.', fight: 'Gym in ten minutes. This is what you bleed to.',
  focus: 'No words. No excuses. One recording, start to end.', weak: 'You called me. Put this on and stand up.', night: 'You fought today. Let it go quiet.'
};
const accentOf = m => (m === 'fight' || m === 'weak') ? EMBER : GOLD;
function hymns() {
  const st = M.st, acc = accentOf(st.moment);
  app.innerHTML = `<section class="screen" style="--acc:${acc}">
    <div class="top"><span class="brand">WAR HYMNS</span><a class="icon-btn" href="#settings" aria-label="Music settings">${ICON.gear}</a></div>
    <div id="stage">${st.src === 'youtube' ? '<div class="ytbox corners" style="--c:var(--gold)"><div id="yt"></div></div><p class="small center" style="margin-top:8px">The video stays on screen while it plays — YouTube’s rule.</p>' : `<div class="deck ${st.playing ? '' : 'paused'}" id="deck">${deck(acc)}</div>`}</div>
    <p id="hline" class="quote up" style="min-height:46px">“${esc(MOMENT_LINES[st.moment])}”</p>
    <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px" role="group" aria-label="Moment">${MOMENTS.map(m => `<button type="button" class="chip" style="text-align:center;padding:0;font-size:14px;letter-spacing:.08em;font-weight:700" data-act="moment" data-m="${m}" aria-pressed="${m === st.moment}">${m.toUpperCase()}</button>`).join('')}</div>
    <div class="spread" style="align-items:flex-end"><div class="stack" style="gap:2px"><b id="ttl" class="anton" style="font-size:22px;line-height:1.1;letter-spacing:.04em"></b><span id="art" class="small" style="font-size:15px;color:var(--muted)"></span></div><span id="eq" class="eq" hidden><i></i><i></i><i></i><i></i></span></div>
    <div class="bar" id="bar" role="slider" aria-label="Seek" tabindex="0" aria-valuemin="0" aria-valuemax="100"><i id="prog" style="width:0%"></i></div>
    <div class="row" style="justify-content:center;gap:28px">
      <button class="icon-btn" data-act="prev" aria-label="Previous">${ICON.prev}</button>
      <button id="pp" class="btn" data-act="toggle" aria-label="Play" style="width:72px;height:72px;min-height:72px;padding:0">${ICON.play}</button>
      <button class="icon-btn" data-act="next" aria-label="Skip">${ICON.next}</button>
    </div>
    <div class="stack" style="gap:6px"><div class="seg" role="group" aria-label="Play from">${[['files', 'MY FILES'], ['spotify', 'SPOTIFY'], ['youtube', 'YOUTUBE']].map(([k, l]) => `<button type="button" data-act="src" data-src="${k}" aria-pressed="${k === st.src}">${l}</button>`).join('')}</div>
      <p id="snote" class="small center"></p></div>
  </section>`;
  const pp = $('#pp'); pp.querySelector('svg').style.cssText = 'width:30px;height:30px';
  $('#bar').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); M.seek((e.clientX - r.left) / r.width); });
  if (st.src === 'youtube') M.youtube.mount($('#yt'));
  const un = M.subscribe(paintPlayer);
  return () => { un(); if (M.st.src === 'youtube') M.youtube.unmount(); };
}
const SRC_NOTE = { files: 'Your own music files · plays with no internet', spotify: 'Plays inside Skull Face · Spotify Premium', youtube: 'Plays inside the app · stops when you leave this screen' };
function paintPlayer(st) {
  const pp = $('#pp'); if (!pp) return;
  pp.innerHTML = st.playing ? ICON.pause : ICON.play; pp.querySelector('svg').style.cssText = 'width:30px;height:30px';
  pp.setAttribute('aria-label', st.playing ? 'Pause' : 'Play');
  const d = $('#deck'); if (d) { d.classList.toggle('paused', !st.playing); const arm = d.querySelector('[data-arm]'); if (arm) arm.style.transform = st.playing ? 'rotate(0deg)' : 'rotate(-16deg)'; }
  $('#ttl').textContent = st.title || 'Nothing playing';
  $('#art').textContent = st.artist || `${st.moment.toUpperCase()} · tap play`;
  $('#prog').style.width = (st.progress * 100).toFixed(1) + '%';
  $('#bar').setAttribute('aria-valuenow', Math.round(st.progress * 100));
  $('#eq').hidden = !st.playing;
  const n = $('#snote'); n.textContent = st.error || SRC_NOTE[st.src]; n.style.color = st.error ? 'var(--ember2)' : '';
}
ACT.moment = t => {
  M.setMoment(t.dataset.m);
  app.querySelectorAll('[data-act=moment]').forEach(b => b.setAttribute('aria-pressed', b === t));
  const acc = accentOf(t.dataset.m);
  app.querySelector('.screen').style.setProperty('--acc', acc);
  const d = $('#deck'); if (d) { const p = d.classList.contains('paused'); d.innerHTML = deck(acc); d.classList.toggle('paused', p); }
  const l = $('#hline'); l.textContent = `“${MOMENT_LINES[t.dataset.m]}”`; replay(l, 'up');
  M.play();
};
ACT.toggle = () => M.toggle();
ACT.next = () => M.next();
ACT.prev = () => M.prev();
ACT.src = t => {
  if (t.dataset.src === M.st.src) return;
  if (M.st.src === 'youtube') M.youtube.unmount();
  M.setSource(t.dataset.src); route();
};
M.setOnSkip(() => {
  const l = $('#hline'); if (l) { l.textContent = '“You skipped it. I’m writing that down.”'; replay(l, 'up'); }
  say('You skipped it. I’m writing that down.', { slot: 'skip', mood: 'bad' });
});
function updateMini() {
  const mini = $('#mini'), st = M.st;
  const r = location.hash.slice(1);
  const show = !!st.title && st.src !== 'youtube' && r !== 'hymns' && !document.body.classList.contains('nonav');
  mini.hidden = !show; document.body.classList.toggle('withmini', show);
  if (!show) return;
  mini.innerHTML = `<span class="eq" ${st.playing ? '' : 'hidden'} style="--acc:${accentOf(st.moment)}"><i></i><i></i><i></i><i></i></span>
    <a class="t" href="#hymns" style="text-decoration:none"><b></b><span></span></a>
    <button class="icon-btn" data-mini="toggle" aria-label="${st.playing ? 'Pause' : 'Play'}">${st.playing ? ICON.pause : ICON.play}</button>
    <button class="icon-btn" data-mini="next" aria-label="Skip">${ICON.next}</button>`;
  mini.querySelector('b').textContent = st.title; mini.querySelector('.t span').textContent = st.artist;
}
$('#mini').addEventListener('click', e => { const b = e.target.closest('[data-mini]'); if (!b) return; b.dataset.mini === 'toggle' ? M.toggle() : M.next(); });
let miniKey = '';
let wasPlaying = false;
M.subscribe(st => {
  const k = [st.title, st.playing, st.src, st.moment].join('|'); if (k !== miniKey) { miniKey = k; updateMini(); }
  if (st.playing !== wasPlaying) { wasPlaying = st.playing; syncAmbience(); }
});

// =================== MIND ===================
function mind() {
  const b = B.bond(), s = S();
  app.innerHTML = `<section class="screen" style="padding-top:0">
    <div style="height:min(46vh,380px);margin:0 -20px;position:relative;overflow:hidden">${portrait({ p: 'mn', vb: '0 0 390 430' })}
      <div style="position:absolute;inset:auto 0 0 0;height:110px;background:linear-gradient(180deg,transparent,#0E0C0B 85%)"></div>
      <div class="top" style="position:absolute;left:12px;right:12px;top:calc(8px + var(--safe-t))"><span class="brand" style="padding-left:8px">THE MIND</span><a class="icon-btn" href="#settings" aria-label="Settings">${ICON.gear}</a></div></div>
    <div class="stack up" style="gap:6px;margin-top:-30px;position:relative">
      <div class="spread"><span class="label">BOND · <span style="color:var(--gold)">${b.level}</span></span><span class="small" style="letter-spacing:.1em">${b.next ? 'NEXT: ' + b.next : 'MAXED'}</span></div>
      <div class="bond"><i style="width:${(b.pct * 100).toFixed(0)}%"></i></div>
    </div>
    <div class="chat" id="chat"></div>
    <form id="say" class="stack" style="gap:6px">
      <label for="sayin" class="label">SPEAK — I'M LISTENING</label>
      <div class="row" style="gap:8px"><input id="sayin" type="text" placeholder="Tell me something, ${esc(s.profile.name)}…" autocomplete="off" class="grow">
      <button class="btn" type="submit" aria-label="Tell him" style="width:52px;min-height:48px;padding:0">${ICON.flame.replace('<svg', '<svg style="width:22px;height:22px;fill:none;stroke:#0E0C0B;stroke-width:2"')}</button></div>
      <p class="small">Try: “remember I want to compete by 2027”, “how am I doing”, “I'm tired”.</p>
    </form>
    <h2 class="cinzel" style="font-size:17px;margin-top:4px">What I've learned about you</h2>
    <div id="mems" class="stack" style="gap:8px"></div>
    <div class="card corners" style="--c:var(--gold);display:flex;flex-direction:column;gap:10px;margin-top:6px">
      <span class="label" style="color:var(--gold)">THE DEEP MIND</span>
      <p style="font-size:16px">For questions my rules can't answer, take your whole record to Claude — free with your Claude account. I'll pack everything: your oaths, your last 14 days, what I've learned.</p>
      <button class="btn gold" data-act="deep">COPY &amp; OPEN CLAUDE</button>
    </div>
  </section>`;
  drawChat(); drawMems();
  $('#say').addEventListener('submit', e => {
    e.preventDefault(); unlockAudio();
    const inp = $('#sayin'), text = inp.value.trim(); if (!text) return;
    inp.value = '';
    const s = S(); s.chat.push({ t: Date.now(), who: 'you', text });
    const r = B.chat(text);
    s.chat.push({ t: Date.now(), who: 'sf', text: r.reply });
    if (s.chat.length > 200) s.chat.splice(0, 50);
    B.addXP(2); save();
    drawChat(); say(r.reply, { mood: 'good' });
    if (r.memory) { drawMems(); toast('Written in bone.'); }
  });
}
function drawChat() {
  const c = $('#chat'); if (!c) return;
  const msgs = S().chat.slice(-8);
  c.innerHTML = msgs.map(m => `<div class="msg ${m.who} up"></div>`).join('');
  [...c.children].forEach((el, i) => el.textContent = msgs[i].text);
}
function drawMems() {
  const box = $('#mems'); if (!box) return;
  const mems = S().memories;
  if (!mems.length) { box.innerHTML = '<p class="small">Nothing yet. Keep your oaths for a few days — I learn from what you do, not what you say.</p>'; return; }
  const day = 86400000;
  box.innerHTML = mems.slice(0, 40).map(m => `<article class="mem${Date.now() - m.t < day ? ' new' : ''}"><div class="spread"><span class="d">${new Date(m.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()} · ${m.kind === 'told' ? 'YOU TOLD ME' : m.kind === 'milestone' ? 'MILESTONE' : 'I NOTICED'}</span><button class="icon-btn" style="width:36px;height:36px" data-act="forget" data-id="${esc(m.id)}" aria-label="Forget this">${ICON.x}</button></div><p></p></article>`).join('');
  [...box.querySelectorAll('.mem p')].forEach((p, i) => { p.textContent = mems[i].text; if (Date.now() - mems[i].t < day) p.classList.add('ink'); });
}
ACT.forget = t => { B.forget(t.dataset.id); save(); drawMems(); };
ACT.deep = async () => {
  const text = B.deepMindPrompt();
  const ok = await copy(text);
  if (ok) { toast('Copied. Paste it into Claude.'); window.open('https://claude.ai/new', '_blank', 'noopener'); }
  else sheet(`<div class="spread"><h2 class="cinzel" style="font-size:18px">Copy this into Claude</h2><button class="icon-btn" data-close aria-label="Close">${ICON.x}</button></div><textarea readonly style="min-height:50vh"></textarea><a class="btn gold" href="https://claude.ai/new" target="_blank" rel="noopener">OPEN CLAUDE</a>`, p => { const ta = p.querySelector('textarea'); ta.value = text; ta.select(); });
};

// =================== JUDGMENT ===================
function judgment() {
  B.analyze();
  const d = today(), oaths = S().oaths, total = oaths.length, kept = oaths.filter(o => d.done[o.id]).length;
  const v = B.verdict(kept, total), win = v === 'OUTSTANDING', acc = win ? GOLD : EMBER;
  const st = B.stats();
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const dd = addDays(new Date(), -i), k = dayKey(dd), rec = S().days[k];
    const r = rec ? Object.keys(rec.done).length / (rec.total || total || 1) : 0;
    week.push({ l: WEEKDAYS[dd.getDay()][0], r: Math.min(1, r), today: i === 0 });
  }
  const nextOath = B.orderedOaths().find(o => !d.done[o.id]) || B.orderedOaths()[0];
  const now = new Date();
  app.innerHTML = `<section class="screen" style="--acc:${acc}">
    <div class="top"><span class="brand">NIGHT JUDGMENT</span><span class="meta">${WEEKDAYS[now.getDay()].slice(0, 3).toUpperCase()} · ${now.toLocaleDateString('en', { month: 'short', day: 'numeric' }).toUpperCase()}</span></div>
    <div class="hero">
      <div class="ringwrap" style="width:170px;height:170px">
        <svg class="halo" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="105" fill="none" stroke="${acc}" opacity=".45" stroke-dasharray="10 6"/><circle cx="110" cy="110" r="97" fill="none" stroke="${acc}" opacity=".85" stroke-width="8" stroke-dasharray="1.4 23.99"/></svg>
        <div style="position:absolute;inset:18px;border-radius:50%;overflow:hidden">${portrait({ p: 'jd', accent: acc, core: win ? '#FFF3D0' : '#FFE2C8', vb: '62 52 266 266', hood: false })}</div>
      </div>
      <div class="${win ? '' : 'shake'}" style="animation-delay:1s"><div class="big slam ${win ? 'gold-text' : 'fire-text'}" style="font-size:clamp(48px,15vw,64px);animation-delay:.3s">${v}</div></div>
      <span class="label up" style="animation-delay:.9s;margin-top:4px">${kept} OF ${total} OATHS KEPT</span>
      <p class="quote up" style="animation-delay:1.1s;margin-top:6px;max-width:330px">“${esc(B.judgmentLine(kept, total))}”</p>
    </div>
    <ul class="jlist">${oaths.map(o => `<li>${d.done[o.id] ? `<svg viewBox="0 0 24 24" role="img" aria-label="Kept"><path d="M5 12.5 10 17 19 7" stroke="${acc}"/></svg>` : '<svg viewBox="0 0 24 24" role="img" aria-label="Broken"><path d="M7 7l10 10M17 7 7 17" stroke="#8A8177"/></svg>'}<span style="color:${d.done[o.id] ? 'var(--bone)' : 'var(--dim)'}">${esc(o.title)}</span></li>`).join('')}</ul>
    <div class="stack" style="gap:8px"><span class="label">THIS WEEK</span>
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:84px">${week.map(w => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><div style="width:100%;height:${Math.max(4, w.r * 64)}px;background:${w.r >= 1 ? 'linear-gradient(180deg,#FBEBB8,#D4AF63)' : w.r > 0 ? 'linear-gradient(180deg,#F07A55,#8C3A20)' : '#241C18'};${w.today ? 'box-shadow:0 0 0 1px var(--bone)' : ''}"></div><span class="small" style="font-weight:700;${w.today ? 'color:var(--bone)' : ''}">${w.l}</span></div>`).join('')}</div>
      <p class="small">Streak ${st.streak} · Best ${st.best}${st.last7avg !== null ? ` · Last 7 days ${Math.round(st.last7avg * 100)}%` : ''}</p></div>
    ${nextOath ? `<div class="card corners" style="--c:${acc}"><div class="spread"><span class="stack" style="gap:2px"><span class="label">TOMORROW · FIRST ORDER</span><b style="font-size:18px"></b></span><span class="anton" style="color:${acc};letter-spacing:.14em">REST</span></div></div>` : ''}
    <button class="btn ${win ? 'gold' : ''}" data-act="seal-day">HEAR MY VERDICT<span class="sheen"></span></button>
  </section>`;
  if (nextOath) app.querySelector('.card b').textContent = nextOath.title;
}
ACT['seal-day'] = () => {
  const d = today(), total = S().oaths.length, kept = S().oaths.filter(o => d.done[o.id]).length, v = B.verdict(kept, total);
  say(`${v}. ${B.judgmentLine(kept, total)}`, { slot: v === 'OUTSTANDING' ? 'outstanding' : (v === 'WEAK' ? 'weak' : null), mood: v === 'OUTSTANDING' ? 'good' : 'bad' });
};

// =================== SETTINGS ===================
function settings() {
  const s = S(), set = s.settings, red = location.origin + location.pathname;
  const vs = voices();
  app.innerHTML = `<section class="screen">
    <div class="top"><a class="icon-btn" href="#dawn" aria-label="Back">${ICON.back}</a><span class="brand">SETTINGS</span><span style="width:48px"></span></div>

    <details class="set" open><summary>VOICE &amp; SOUND</summary><div class="in">
      <div class="seg" role="group" aria-label="Sound">${[['voice', 'VOICE'], ['rock', 'ROCK'], ['silent', 'SILENT']].map(([k, l]) => `<button type="button" data-act="sound" data-v="${k}" aria-pressed="${set.sound === k}">${l}</button>`).join('')}</div>
      <div class="field"><label for="vname">PHONE VOICE</label><select id="vname"><option value="">Deepest available</option>${vs.map(v => `<option ${v.name === set.voiceName ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="vpitch">DEPTH</label><input id="vpitch" type="range" min="0.1" max="1.2" step="0.05" value="${set.pitch}"></div>
      <div class="field"><label for="vrate">SPEED</label><input id="vrate" type="range" min="0.6" max="1.2" step="0.02" value="${set.rate}"></div>
      <button class="btn ghost" data-act="test-voice">TEST HIS VOICE</button>
      <div class="field"><span class="label">BACKGROUND SOUNDS</span>
        <div class="seg" role="group" aria-label="Background sounds">${[[true, 'ON'], [false, 'OFF']].map(([v, l]) => `<button type="button" data-act="amb" data-v="${v}" aria-pressed="${(set.ambience !== false) === v}">${l}</button>`).join('')}</div></div>
      <div class="field"><label for="ambvol">BACKGROUND VOLUME</label><input id="ambvol" type="range" min="0.05" max="0.8" step="0.05" value="${set.ambVol ?? 0.35}"></div>
      <p class="small">Your own recordings beat the phone voice. Upload one per moment (MP3 or WAV):</p>
      <div id="slots"></div>
    </div></details>

    <details class="set"><summary>MY MUSIC FILES</summary><div class="in">
      <p class="small">Songs saved here play with no internet. Pick the moment, then add files.</p>
      <div id="tracks"></div>
    </div></details>

    <details class="set"><summary>SPOTIFY</summary><div class="in">
      <p class="small">One-time setup: create a free app at developer.spotify.com, paste its Client ID here, and add this exact Redirect URI to it:</p>
      <div class="row"><code style="flex:1;font-size:14px;overflow-wrap:anywhere;color:var(--gold)">${esc(red)}</code><button class="btn ghost" style="min-height:40px" data-act="copy-red">COPY</button></div>
      <div class="field"><label for="spid">CLIENT ID</label><input id="spid" type="text" value="${esc(set.spotifyClientId)}" autocomplete="off" spellcheck="false"></div>
      <div class="row"><span id="spstat" class="tag ${M.spotify.connected() ? 'gold' : 'off'}">${M.spotify.connected() ? 'CONNECTED' : 'NOT CONNECTED'}</span><span class="grow"></span>
        <button class="btn ghost" data-act="sp-${M.spotify.connected() ? 'off' : 'on'}" style="min-height:42px">${M.spotify.connected() ? 'DISCONNECT' : 'CONNECT'}</button></div>
      <div id="sppl" class="stack" style="gap:8px"></div>
    </div></details>

    <details class="set"><summary>YOUTUBE</summary><div class="in">
      <p class="small">Paste a YouTube or YouTube Music playlist link for each moment.</p>
      ${MOMENTS.map(m => `<div class="field"><label for="yt-${m}">${m.toUpperCase()}</label><input id="yt-${m}" type="url" data-yt="${m}" value="${esc(set.ytPlaylists[m])}" placeholder="https://music.youtube.com/playlist?list=…"></div>`).join('')}
    </div></details>

    <details class="set"><summary>PROFILE &amp; OATHS</summary><div class="in">
      <div class="field"><label for="sname">NAME</label><input id="sname" type="text" value="${esc(s.profile.name)}"></div>
      <div class="field"><label for="sborn">BORN</label><input id="sborn" type="date" value="${esc(s.profile.born)}"></div>
      <button class="btn ghost" data-act="edit-oaths">EDIT MY OATHS</button>
      <button class="btn ghost" data-act="replay">REPLAY THE SUMMONING</button>
    </div></details>

    <details class="set"><summary>BACKUP</summary><div class="in">
      <p class="small">Everything lives on this phone. Back it up before you clear your browser or switch phones. (Music files and recordings are not in the backup.)</p>
      <button class="btn ghost" data-act="export">SAVE A BACKUP FILE</button>
      <label class="btn ghost" for="imp" style="cursor:pointer">RESTORE FROM A BACKUP</label><input id="imp" type="file" accept="application/json,.json" hidden>
      <button class="btn ghost" data-act="reset" style="color:var(--ember2)">ERASE EVERYTHING</button>
    </div></details>
    <p class="small center">Skull Face · runs on your phone · no accounts, no tracking<br>Voice, rock sounds and intro made with ElevenLabs</p>
  </section>`;
  drawSlots(); drawTracks(); drawSpotifyPlaylists();
  const bind = (id, f, ev = 'change') => $('#' + id).addEventListener(ev, f);
  bind('vname', e => { set.voiceName = e.target.value; save(); });
  bind('vpitch', e => { set.pitch = +e.target.value; save(); });
  bind('vrate', e => { set.rate = +e.target.value; save(); });
  bind('ambvol', e => { set.ambVol = +e.target.value; save(); ambienceRefresh('settings'); }, 'input');
  bind('spid', e => { set.spotifyClientId = e.target.value.trim(); save(); });
  bind('sname', e => { s.profile.name = e.target.value.trim() || 'warrior'; save(); });
  bind('sborn', e => { s.profile.born = e.target.value; save(); });
  app.querySelectorAll('[data-yt]').forEach(i => i.addEventListener('change', () => { set.ytPlaylists[i.dataset.yt] = i.value.trim(); save(); if (i.value && !M.ytListId(i.value)) toast('That link has no playlist in it (look for list=).'); }));
  bind('imp', async e => { const f = e.target.files[0]; if (!f) return; try { importData(await f.text()); toast('Restored.'); route(); } catch (err) { toast('That file is not a Skull Face backup.'); } });
}
async function drawSlots() {
  const box = $('#slots'); if (!box) return;
  const have = new Set(await clips.keys().catch(() => []));
  await audioReady;
  const upload = k => `<label class="btn ghost" style="min-height:40px;cursor:pointer" for="clip-${k}">${hasBundled(k) ? 'REPLACE' : 'UPLOAD'}</label><input id="clip-${k}" type="file" accept="audio/*" hidden data-clip="${k}">`;
  const play = k => `<button class="icon-btn" data-act="clip-play" data-k="${k}" aria-label="Play">${ICON.play}</button>`;
  box.innerHTML = SLOTS.map(([k, l]) => `<div class="file-row"><span class="grow">${esc(l)}</span>${have.has(k)
    ? `<span class="tag gold">YOURS</span>${play(k)}<button class="icon-btn" data-act="clip-del" data-k="${k}" aria-label="Delete">${ICON.x}</button>`
    : hasBundled(k) ? `<span class="tag">BUILT IN</span>${play(k)}${upload(k)}` : upload(k)}</div>`).join('');
  box.querySelectorAll('[data-clip]').forEach(i => i.addEventListener('change', async () => { const f = i.files[0]; if (!f) return; await clips.put(i.dataset.clip, f); toast('He has your voice now.'); drawSlots(); }));
}
ACT['clip-play'] = t => playSlot(t.dataset.k);
ACT['clip-del'] = async t => { await clips.del(t.dataset.k); drawSlots(); };
async function drawTracks() {
  const box = $('#tracks'); if (!box) return;
  const all = await tracks.all().catch(() => []);
  box.innerHTML = MOMENTS.map(m => {
    const list = all.filter(t => t.moment === m);
    return `<div class="stack" style="gap:4px;padding:8px 0;border-bottom:1px solid var(--line)"><div class="spread"><b style="letter-spacing:.12em">${m.toUpperCase()} <span class="small">· ${list.length} song${list.length === 1 ? '' : 's'}</span></b>
      <label class="btn ghost" style="min-height:40px;cursor:pointer" for="tr-${m}">ADD</label><input id="tr-${m}" type="file" accept="audio/*" multiple hidden data-tr="${m}"></div>
      ${list.map(t => `<div class="file-row" style="min-height:38px"><span class="grow small" style="color:var(--bone)" data-name="${esc(t.id)}"></span><button class="icon-btn" style="width:36px;height:36px" data-act="tr-del" data-id="${esc(t.id)}" aria-label="Remove">${ICON.x}</button></div>`).join('')}</div>`;
  }).join('');
  all.forEach(t => { const el = box.querySelector(`[data-name="${CSS.escape(t.id)}"]`); if (el) el.textContent = t.name; });
  box.querySelectorAll('[data-tr]').forEach(i => i.addEventListener('change', async () => {
    const fs = [...i.files]; for (const f of fs) await tracks.add(i.dataset.tr, f);
    toast(`${fs.length} song${fs.length === 1 ? '' : 's'} added to ${i.dataset.tr.toUpperCase()}.`); drawTracks();
  }));
}
ACT['tr-del'] = async t => { await tracks.del(t.dataset.id); drawTracks(); };
async function drawSpotifyPlaylists() {
  const box = $('#sppl'); if (!box || !M.spotify.connected()) return;
  box.innerHTML = '<p class="small">Loading your playlists…</p>';
  try {
    const pls = await M.spotify.playlists();
    const set = S().settings.spotifyPlaylists;
    box.innerHTML = MOMENTS.map(m => `<div class="field"><label for="sp-${m}">${m.toUpperCase()}</label><select id="sp-${m}" data-sp="${m}"><option value="">— pick a playlist —</option>${pls.map(p => `<option value="${esc(p.uri)}" ${p.uri === set[m] ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>`).join('');
    box.querySelectorAll('[data-sp]').forEach(sel => sel.addEventListener('change', () => { set[sel.dataset.sp] = sel.value; save(); }));
  } catch (e) { box.innerHTML = ''; const p = document.createElement('p'); p.className = 'small'; p.style.color = 'var(--ember2)'; p.textContent = e.message; box.appendChild(p); }
}
ACT.sound = t => { S().settings.sound = t.dataset.v; save(); ambienceRefresh('settings'); app.querySelectorAll('[data-act=sound]').forEach(b => b.setAttribute('aria-pressed', b === t)); say('This is how I sound.', { mood: 'good' }); };
ACT.amb = t => { S().settings.ambience = t.dataset.v === 'true'; save(); app.querySelectorAll('[data-act=amb]').forEach(b => b.setAttribute('aria-pressed', b === t)); ambienceRefresh('settings'); };
ACT['test-voice'] = () => say(`${S().profile.name}. Get up. We have work to do.`, { slot: 'dawn' });
ACT['copy-red'] = async () => toast(await copy(location.origin + location.pathname) ? 'Copied.' : 'Copy it by hand.');
ACT['sp-on'] = async () => { try { await M.spotify.connect(); } catch (e) { toast(e.message); } };
ACT['sp-off'] = () => { M.spotify.disconnect(); toast('Spotify disconnected.'); route(); };
ACT.replay = () => { S().profile.seenSummoning = false; save(); go('summoning'); };
ACT.export = () => {
  const blob = new Blob([exportData()], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `skullface-backup-${dayKey()}.json`; document.body.appendChild(a); a.click(); a.remove();
  toast('Backup saved.');
};
ACT.reset = () => confirmSheet('Erase every oath, memory and day? He forgets everything. This cannot be undone.', 'ERASE', () => { resetAll(); localStorage.removeItem('skullface.sp'); go('summoning'); });

// =================== boot ===================
(async function boot() {
  embers();
  M.init();
  const r = await M.spotify.handleRedirect().catch(e => e.message);
  if (r === true) { toast('Spotify connected. Pick your playlists.'); location.hash = 'settings'; }
  else if (typeof r === 'string') toast(r);
  if (!location.hash && S().profile.sealedAt) location.hash = S().profile.seenSummoning ? 'dawn' : 'summoning';
  route();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ['dawn', 'judgment'].includes(location.hash.slice(1))) route(); });
  const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
  if ('serviceWorker' in navigator && secure) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
