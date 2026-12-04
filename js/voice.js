// Skull Face — his voice. Your own recordings first, then a deep phone voice, or rock-and-roll hits.
import { S, clips } from './store.js';

export const SLOTS = [
  ['pact', 'The Pact — his first words'],
  ['dawn', 'Dawn — morning greeting'],
  ['oath', 'An oath kept'],
  ['outstanding', 'Verdict — OUTSTANDING'],
  ['weak', 'Verdict — WEAK'],
  ['summon-gym', 'Summon — skip the gym'],
  ['summon-study', 'Summon — too tired to study'],
  ['summon-scroll', 'Summon — just scroll'],
  ['summon-junk', 'Summon — eat junk'],
  ['summon-quit', 'Summon — quit everything'],
  ['summon-disrespect', 'Summon — got disrespected'],
  ['moving', '“That’s my warrior”'],
  ['skip', 'You skipped a song'],
  ['rock-good', 'Rock — victory chord'],
  ['rock-bad', 'Rock — failure chord'],
  ['rock-hit', 'Rock — short hit'],
  ['intro', 'Summoning — rock intro'],
  ['amb-dawn', 'Background — Dawn'],
  ['amb-summon', 'Background — Summon'],
  ['amb-mind', 'Background — Mind'],
  ['amb-night', 'Background — Judgment']
];

// Sounds that ship with the app (the audio/ folder). audio/index.json lists which slots exist.
let bundled = new Set();
export const ready = fetch('audio/index.json').then(r => r.ok ? r.json() : []).then(a => { bundled = new Set(a); }).catch(() => {});
export const hasBundled = slot => bundled.has(slot);
async function clipURL(slot) {
  try { const b = await clips.get(slot); if (b) return URL.createObjectURL(b); } catch (e) { }
  return bundled.has(slot) ? `audio/${slot}.mp3` : null;
}
// Plays a slot's sound if one exists (your upload first, then the built-in one). Returns the Audio, or null.
export async function playSlot(slot, { volume = 1, exclusive = true } = {}) {
  const url = await clipURL(slot); if (!url) return null;
  const a = new Audio(url); a.volume = volume;
  if (exclusive) { if (current) current.pause(); current = a; }
  a.addEventListener('loadedmetadata', () => duck(a.duration || 3), { once: true });
  try { await a.play(); return a; } catch (e) { return null; }
}

// ---------- background ambience: gapless loops that crossfade between screens ----------
const AMB_FOR = { dawn: 'amb-dawn', settings: 'amb-dawn', program: 'amb-dawn', pact: 'amb-mind', summon: 'amb-summon', mind: 'amb-mind', judgment: 'amb-night' };
const buffers = {};
let amb = null, ambSlot = null, wantSlot = null;
async function buffer(slot) {
  if (buffers[slot]) return buffers[slot];
  const url = await clipURL(slot); if (!url) return null;
  const a = ac(); if (!a) return null;
  const data = await (await fetch(url)).arrayBuffer();
  buffers[slot] = await new Promise((res, rej) => a.decodeAudioData(data, res, rej));
  return buffers[slot];
}
const ambLevel = () => (S().settings.ambience === false || S().settings.sound === 'silent') ? 0 : (S().settings.ambVol ?? 0.35);
function fadeOut(node, secs = 1.5) {
  if (!node) return; const a = ac(); const t = a.currentTime;
  node.gain.gain.cancelScheduledValues(t); node.gain.gain.setValueAtTime(node.gain.gain.value, t); node.gain.gain.linearRampToValueAtTime(0, t + secs);
  setTimeout(() => { try { node.src.stop(); } catch (e) { } }, secs * 1000 + 100);
}
// Called on every screen change. route = the screen's name.
export async function ambience(route) {
  const slot = AMB_FOR[route] || null;
  wantSlot = slot;
  if (!slot || ambLevel() === 0) { fadeOut(amb); amb = null; ambSlot = null; return; }
  if (slot === ambSlot && amb) return;
  const a = ac(); if (!a) return;
  if (a.state === 'suspended') await a.resume().catch(() => {});
  if (a.state !== 'running') return; // waits for your first tap
  await ready;
  const buf = await buffer(slot).catch(() => null);
  if (!buf || wantSlot !== slot) return;
  fadeOut(amb);
  const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
  src.loopStart = 0.025; src.loopEnd = Math.max(0.1, buf.duration - 0.025); // skips MP3 padding, so the seam never clicks
  const gain = a.createGain(); gain.gain.value = 0;
  src.connect(gain).connect(a.destination);
  src.start(0, Math.random() * buf.duration);
  gain.gain.linearRampToValueAtTime(ambLevel(), a.currentTime + 2);
  amb = { src, gain }; ambSlot = slot;
}
// After a settings change: apply the new volume, or switch it off/on.
export function ambienceRefresh(route) {
  const lvl = ambLevel();
  if (lvl === 0) { fadeOut(amb, 0.4); amb = null; ambSlot = null; return; }
  if (amb) amb.gain.gain.setTargetAtTime(lvl, ac().currentTime, 0.2); else ambience(route);
}
// Dips the background while he speaks, then brings it back.
function duck(secs) {
  if (!amb) return; const a = ac(), t = a.currentTime, lvl = ambLevel();
  amb.gain.gain.cancelScheduledValues(t); amb.gain.gain.setValueAtTime(amb.gain.gain.value, t);
  amb.gain.gain.linearRampToValueAtTime(lvl * 0.3, t + 0.25);
  amb.gain.gain.setValueAtTime(lvl * 0.3, t + secs);
  amb.gain.gain.linearRampToValueAtTime(lvl, t + secs + 1.2);
}
document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });

let ctx;
function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Distorted power chord, made from scratch — no files needed, works offline.
export function rock(mood = 'good') {
  const a = ac(); if (!a) return;
  const t = a.currentTime;
  const notes = mood === 'bad' ? [73.4, 103.8, 146.8] : mood === 'hit' ? [82.4, 123.5] : [82.4, 123.5, 164.8, 246.9];
  const len = mood === 'hit' ? 0.25 : 1.4;
  const shaper = a.createWaveShaper();
  const k = 60, n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; curve[i] = (3 + k) * x * 20 * Math.PI / 180 / (Math.PI + k * Math.abs(x)); }
  shaper.curve = curve; shaper.oversample = '4x';
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = mood === 'bad' ? 1400 : 2600;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  shaper.connect(lp).connect(g).connect(a.destination);
  notes.forEach((f, i) => {
    ['sawtooth', 'square'].forEach((type, j) => {
      const o = a.createOscillator(); o.type = type; o.frequency.value = f * (j ? 1.004 : 1);
      if (mood === 'bad') o.frequency.exponentialRampToValueAtTime(f * 0.94, t + len);
      const og = a.createGain(); og.gain.value = j ? 0.25 : 0.4;
      o.connect(og).connect(shaper); o.start(t + i * 0.012); o.stop(t + len + 0.05);
    });
  });
}

function pickVoice() {
  const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  const want = S().settings.voiceName;
  if (want) { const v = vs.find(x => x.name === want); if (v) return v; }
  const en = vs.filter(v => /^en/i.test(v.lang));
  return en.find(v => /male|daniel|george|arthur|guy|ryan|uk english male|david/i.test(v.name) && !/female/i.test(v.name)) || en[0] || vs[0] || null;
}
export function voices() { return ((window.speechSynthesis && speechSynthesis.getVoices()) || []).filter(v => /^en/i.test(v.lang)); }
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => {};

let current;
function talkAnim() {
  document.querySelectorAll('[data-jaw]').forEach(el => { el.classList.remove('talk'); void el.getBoundingClientRect(); el.classList.add('talk'); });
}

// say(): what he says out loud. slot = your recording if you uploaded one.
export async function say(text, { slot = null, mood = 'good' } = {}) {
  const mode = S().settings.sound;
  talkAnim();
  if (mode === 'silent') return;
  if (mode === 'rock') { rockSound(mood); return; }
  if (slot && await playSlot(slot)) return;
  if (!window.speechSynthesis || !text) { rockSound(mood); return; }
  speechSynthesis.cancel();
  duck(Math.max(2, text.length / 12));
  const u = new SpeechSynthesisUtterance(text.replace(/[“”]/g, ''));
  const v = pickVoice(); if (v) u.voice = v;
  u.pitch = S().settings.pitch; u.rate = S().settings.rate; u.volume = 1;
  speechSynthesis.speak(u);
}
export function unlockAudio() { ac(); }
// ElevenLabs rock stings when available, the built-in synth chord otherwise.
export async function rockSound(mood = 'good') {
  if (S().settings.sound === 'silent') return;
  if (await playSlot('rock-' + mood, { exclusive: false })) return;
  rock(mood);
}
