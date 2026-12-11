// Skull Face — BODY progress: weigh-ins, measurements, V-taper, private progress photos.
import { S, save, dayKey, parseDay, photos } from './store.js';
import * as B from './brain.js';
import { say } from './voice.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const MEAS = [['shoulders', 'Shoulders'], ['chest', 'Chest'], ['arm', 'Arm (flexed)'], ['waist', 'Waist (navel)'], ['neck', 'Neck'], ['thigh', 'Thigh']];
const POSES = ['front', 'side', 'back'];
const body = () => S().body || (S().body = { height: 188, entries: [] });
const entries = () => body().entries.slice().sort((a, b) => a.k < b.k ? -1 : 1);
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const sign = x => (x > 0 ? '+' : x < 0 ? '−' : '±') + f1(Math.abs(x));
let urls = [], cmpPose = 'front', ctxRef = null;

// kg/week over the last ~4 weeks (least squares)
function rate(es) {
  const w = es.filter(e => e.kg).filter(e => parseDay(e.k) >= Date.now() - 35 * 864e5);
  if (w.length < 2) return null;
  const xs = w.map(e => parseDay(e.k).getTime() / (7 * 864e5)), ys = w.map(e => e.kg);
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const num = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0), den = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return den ? num / den : null;
}
function verdict(r) {
  if (r == null) return { t: 'Log your weight every Sunday morning. Two weigh-ins and I start reading the trend.', c: 'var(--muted)' };
  if (r < 0.1) return { t: `${sign(r)} kg/week. Too slow to build. Add a snack a day — nuts and a glass of milk.`, c: 'var(--ember2)' };
  if (r <= 0.55) return { t: `${sign(r)} kg/week. On track. Lean, steady growth.`, c: 'var(--gold2)' };
  return { t: `${sign(r)} kg/week. Faster than you need — ease off the extras a little.`, c: 'var(--ember2)' };
}

function chart(es) {
  const pts = es.filter(e => e.kg); if (pts.length < 2) return '';
  const W = 330, H = 150, P = 26, t0 = parseDay(pts[0].k).getTime(), t1 = Math.max(parseDay(pts[pts.length - 1].k).getTime(), t0 + 7 * 864e5);
  const lo = Math.floor(Math.min(...pts.map(p => p.kg)) - 1), hi = Math.ceil(Math.max(...pts.map(p => p.kg)) + 1);
  const X = t => P + (t - t0) / (t1 - t0) * (W - P - 10), Y = v => H - 18 - (v - lo) / (hi - lo) * (H - 30);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(parseDay(p.k).getTime()).toFixed(1)} ${Y(p.kg).toFixed(1)}`).join(' ');
  // target band: +0.25 to +0.5 kg/week from the first weigh-in
  const wk = (t1 - t0) / (7 * 864e5);
  const band = `M${X(t0)} ${Y(pts[0].kg)} L${X(t1)} ${Y(pts[0].kg + .5 * wk)} L${X(t1)} ${Y(pts[0].kg + .25 * wk)} Z`;
  return `<svg viewBox="0 0 ${W} ${H}" class="wchart" role="img" aria-label="Weight chart from ${pts[0].kg} to ${pts[pts.length - 1].kg} kg">
    ${[lo, (lo + hi) / 2, hi].map(v => `<line x1="${P}" x2="${W - 6}" y1="${Y(v)}" y2="${Y(v)}" stroke="#241C19"/><text x="${P - 4}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="#6B5A50" font-family="Barlow Condensed,sans-serif">${f1(v)}</text>`).join('')}
    <path d="${band}" fill="rgba(212,175,99,.12)" stroke="none"/>
    <path d="${d}" fill="none" stroke="#E5532F" stroke-width="2.5" stroke-linejoin="round" class="wline"/>
    ${pts.map(p => `<circle cx="${X(parseDay(p.k).getTime()).toFixed(1)}" cy="${Y(p.kg).toFixed(1)}" r="3.5" fill="#EDE6DA"/>`).join('')}
    <text x="${W - 8}" y="14" text-anchor="end" font-size="10" fill="#D4AF63" font-family="Barlow Condensed,sans-serif" letter-spacing="1">GOLD BAND = TARGET PACE</text>
  </svg>`;
}

export function tBody() {
  const es = entries(), last = es.filter(e => e.kg).pop(), first = es.filter(e => e.kg)[0];
  const r = rate(es), v = verdict(r), todayE = es.find(e => e.k === dayKey()) || {};
  const mFirst = es.find(e => e.m && Object.keys(e.m).length), mLast = es.filter(e => e.m && Object.keys(e.m).length).pop();
  const taper = e => e && e.m && e.m.shoulders && e.m.waist ? e.m.shoulders / e.m.waist : null;
  const tNow = taper(mLast), tStart = taper(mFirst);
  const sunday = new Date().getDay() === 0;
  return `<article class="card up bodyhead">
      <div class="spread" style="align-items:flex-end"><div><span class="label">WEIGHT</span><div class="big" style="font-size:54px;line-height:1">${last ? f1(last.kg) : '—'}<small style="font-size:18px"> KG</small></div></div>
        <div style="text-align:right"><span class="label">SINCE DAY ONE</span><div class="big" style="font-size:28px;color:${first && last && last.kg - first.kg >= 0 ? 'var(--gold2)' : 'var(--ember2)'}">${first && last && first !== last ? sign(last.kg - first.kg) : '—'}</div></div></div>
      ${chart(es)}
      <p class="small" style="color:${v.c}">${esc(v.t)}</p>
    </article>
    <article class="card up logcard"><div class="spread"><span class="label" style="color:var(--ember2)">${sunday ? 'WEIGH-IN DAY' : 'LOG TODAY'}</span><span class="meta">${new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
      <label class="kgin"><input type="number" inputmode="decimal" step="0.1" min="30" max="200" placeholder="${last ? f1(last.kg) : '70.0'}" value="${todayE.kg || ''}" data-kg aria-label="Weight in kilograms"><span>KG</span></label>
      <details class="set"${todayE.m && Object.keys(todayE.m).length ? ' open' : ''}><summary>MEASUREMENTS (CM) · EVERY 2 WEEKS</summary>
        <div class="mgrid">${MEAS.map(([k, l]) => `<label><span>${l}</span><input type="number" inputmode="decimal" step="0.5" min="10" max="200" data-m="${k}" value="${todayE.m && todayE.m[k] || ''}" placeholder="${mLast && mLast.m[k] || ''}"></label>`).join('')}</div></details>
      <button class="btn" data-b="save">SAVE<span class="sheen"></span></button></article>
    ${mLast ? `<article class="card up"><span class="label">MEASUREMENTS · FIRST → NOW</span>
      <div class="mtable">${MEAS.map(([k, l]) => { const a = mFirst.m[k], b = mLast.m[k]; if (!a && !b) return ''; const d = a && b ? b - a : null; return `<span>${l}</span><span>${a ? f1(a) : '—'}</span><span>${b ? f1(b) : '—'}</span><b style="color:${d == null ? 'var(--dim)' : (k === 'waist' ? (d <= 0 ? 'var(--gold2)' : 'var(--ember2)') : (d >= 0 ? 'var(--gold2)' : 'var(--ember2)'))}">${d == null ? '' : sign(d)}</b>`; }).join('')}</div>
      ${tNow ? `<div class="taper"><div><span class="label">V-TAPER · SHOULDERS ÷ WAIST</span><div class="big" style="font-size:36px;color:var(--gold2)">${tNow.toFixed(2)}</div><span class="small">${tStart && tStart !== tNow ? `from ${tStart.toFixed(2)} · ` : ''}the classic warrior target is 1.6</span></div>
        <svg viewBox="0 0 120 120" class="taper-svg" aria-hidden="true"><path d="M${60 - 26 * Math.min(1.8, tNow)} 20 L${60 + 26 * Math.min(1.8, tNow)} 20 L86 100 L34 100Z" fill="rgba(229,83,47,.18)" stroke="#E5532F" stroke-width="2"/><path d="M${60 - 26 * 1.6} 20 L${60 + 26 * 1.6} 20 L86 100 L34 100Z" fill="none" stroke="#D4AF63" stroke-dasharray="3 4"/></svg></div>` : ''}
    </article>` : ''}
    <article class="card up"><div class="spread"><span class="label">PROGRESS PHOTOS</span><span class="meta">PRIVATE</span></div>
      <p class="small">They never leave this phone and aren't in backups. Every 2 weeks: same place, same light, same time of day.</p>
      <div class="row" style="gap:6px">${POSES.map(p => `<label class="btn ghost grow photo-btn">+ ${p.toUpperCase()}<input type="file" accept="image/*" capture="user" data-photo="${p}" hidden></label>`).join('')}</div>
      <div id="photoarea"><p class="small center" style="padding:10px">Loading…</p></div></article>
    <article class="card"><span class="label" style="color:var(--gold)">HOW TO MEASURE RIGHT</span><ul class="plain">
      <li>Weigh on Sunday morning, after the bathroom, before food or water.</li><li>Tape level, snug not tight, muscles relaxed (arm: flexed, at the peak).</li>
      <li>Shoulders: around the widest point, arms down. Waist: at the navel, breathe out normally.</li><li>Trust the trend over weeks, not one number. Water moves weight up and down every day.</li></ul></article>`;
}

export async function mountBody(root, ctx) {
  ctxRef = ctx;
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  root.querySelector('[data-b=save]').addEventListener('click', () => saveEntry(root));
  root.querySelectorAll('[data-photo]').forEach(inp => inp.addEventListener('change', async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    try { const blob = await shrink(f); await photos.add(inp.dataset.photo, blob); ctx.toast('Saved. Only on this phone.'); cmpPose = inp.dataset.photo; drawPhotos(root); }
    catch (e) { ctx.toast('Could not read that photo.'); }
    inp.value = '';
  }));
  drawPhotos(root);
}

function saveEntry(root) {
  const kg = parseFloat(root.querySelector('[data-kg]').value);
  const m = {}; root.querySelectorAll('[data-m]').forEach(i => { const v = parseFloat(i.value); if (v > 0) m[i.dataset.m] = v; });
  if (!(kg > 25 && kg < 250) && !Object.keys(m).length) { ctxRef.toast('Enter your weight or a measurement first.'); return; }
  const k = dayKey(), bd = body();
  const prevFirst = entries().filter(e => e.kg)[0];
  let e = bd.entries.find(x => x.k === k); if (!e) { e = { k, t: Date.now() }; bd.entries.push(e); }
  if (kg > 25 && kg < 250) e.kg = Math.round(kg * 10) / 10;
  if (Object.keys(m).length) e.m = { ...(e.m || {}), ...m };
  B.addXP(3);
  if (prevFirst && e.kg) {
    const g = e.kg - prevFirst.kg;
    for (const step of [2, 5, 8, 10]) if (g >= step) B.remember(`gain:${step}`, `+${step} kg of warrior since your first weigh-in. The frame is filling out.`, 'milestone');
  }
  save();
  ctxRef.toast('Logged. The trend is what counts.');
  say('Logged. Keep feeding the frame.', { mood: 'good' });
  ctxRef.redraw();
}

// downscale to ~1100px JPEG so the phone doesn't fill up
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/jpeg', 0.85);
    };
    img.onerror = e => { URL.revokeObjectURL(u); rej(e); };
    img.src = u;
  });
}

async function drawPhotos(root) {
  const area = root.querySelector('#photoarea'); if (!area) return;
  let all = [];
  try { all = (await photos.all()).sort((a, b) => a.t - b.t); } catch (e) { area.innerHTML = '<p class="small">Photos need a normal browser window (not private mode).</p>'; return; }
  if (!all.length) { area.innerHTML = '<p class="small center" style="padding:10px 0">No photos yet. Take your day-one photos — you\'ll want them in 12 weeks.</p>'; return; }
  const url = p => { const u = URL.createObjectURL(p.blob); urls.push(u); return u; };
  const ofPose = all.filter(p => p.pose === cmpPose);
  const a = ofPose[0], b = ofPose[ofPose.length - 1];
  const dl = p => new Date(p.t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  area.innerHTML = `<div class="seg" style="margin:10px 0 8px">${POSES.map(p => `<button type="button" data-pose="${p}" aria-pressed="${p === cmpPose}">${p.toUpperCase()}</button>`).join('')}</div>
    ${a && b && a !== b ? `<div class="compare" data-cmp style="--x:50%"><img src="${url(a)}" alt="${cmpPose} photo ${dl(a)}"><div class="after"><img src="${url(b)}" alt="${cmpPose} photo ${dl(b)}"></div><span class="cl l">${dl(a)}</span><span class="cl r">${dl(b)}</span><i class="handle"></i>
      <input type="range" min="0" max="100" value="50" aria-label="Before and after slider" data-cmprange></div>`
      : a ? `<p class="small">One ${cmpPose} photo so far. Take another in 2 weeks and you can slide between them.</p>` : `<p class="small">No ${cmpPose} photo yet.</p>`}
    <div class="pgrid">${all.slice().reverse().map(p => `<figure><img src="${url(p)}" alt="${p.pose} ${dl(p)}" loading="lazy"><figcaption>${p.pose[0].toUpperCase()} · ${dl(p)}<button class="pdel" data-pdel="${p.id}" aria-label="Delete photo">✕</button></figcaption></figure>`).join('')}</div>`;
  area.querySelectorAll('[data-pose]').forEach(bt => bt.addEventListener('click', () => { cmpPose = bt.dataset.pose; drawPhotos(root); }));
  const rg = area.querySelector('[data-cmprange]'); if (rg) rg.addEventListener('input', () => area.querySelector('[data-cmp]').style.setProperty('--x', rg.value + '%'));
  area.querySelectorAll('[data-pdel]').forEach(bt => bt.addEventListener('click', async () => {
    if (bt.dataset.armed) { await photos.del(bt.dataset.pdel); drawPhotos(root); }
    else { bt.dataset.armed = 1; bt.textContent = 'DELETE?'; setTimeout(() => { if (bt.isConnected) { delete bt.dataset.armed; bt.textContent = '✕'; } }, 3000); }
  }));
}
