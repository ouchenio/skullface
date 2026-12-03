// Skull Face — War Hymns. Three engines, one player: your own files (offline), Spotify Premium, YouTube.
import { S, save, tracks } from './store.js';

const listeners = new Set();
export const st = { src: 'files', moment: 'fight', playing: false, title: '', artist: '', progress: 0, duration: 0, ready: false, error: '' };
function emit(patch) { Object.assign(st, patch); listeners.forEach(f => f(st)); }
export function subscribe(f) { listeners.add(f); f(st); return () => listeners.delete(f); }

// ---- learning: which songs you finish, which you skip ----
function learn(key, name, ev) {
  if (!key) return;
  const t = S().music.tracks[key] || (S().music.tracks[key] = { name, plays: 0, skips: 0, finishes: 0, moments: {} });
  t.name = name || t.name;
  if (ev === 'play') t.plays++;
  if (ev === 'skip') t.skips++;
  if (ev === 'finish') { t.finishes++; t.moments[st.moment] = (t.moments[st.moment] || 0) + 1; }
  save();
}
const banned = key => { const t = S().music.tracks[key]; return t && t.skips >= 3 && t.skips > t.finishes; };
const loved = key => { const t = S().music.tracks[key]; return t ? (t.moments?.[st.moment] || 0) * 2 + t.finishes - t.skips : 0; };
export let onSkip = () => {};
export function setOnSkip(f) { onSkip = f; }

// =============== FILES (offline) ===============
const files = (() => {
  let audio, queue = [], i = 0, cur = null;
  function el() {
    if (audio) return audio;
    audio = new Audio(); audio.preload = 'auto';
    audio.addEventListener('timeupdate', () => { if (st.src === 'files') emit({ progress: audio.duration ? audio.currentTime / audio.duration : 0, duration: audio.duration || 0 }); });
    audio.addEventListener('play', () => st.src === 'files' && emit({ playing: true }));
    audio.addEventListener('pause', () => st.src === 'files' && emit({ playing: false }));
    audio.addEventListener('ended', () => { if (cur) learn('f:' + cur.id, cur.name, 'finish'); go(1); });
    return audio;
  }
  async function load(moment) {
    const list = await tracks.byMoment(moment);
    let ok = list.filter(t => !banned('f:' + t.id));
    if (!ok.length) ok = list;
    ok.sort(() => Math.random() - 0.5).sort((a, b) => loved('f:' + b.id) - loved('f:' + a.id));
    queue = ok; i = 0;
    return queue.length;
  }
  async function start() {
    const a = el();
    if (!queue.length) { emit({ playing: false, title: '', artist: '', error: `No songs for ${st.moment.toUpperCase()} yet. Add your music files in Settings.` }); return; }
    cur = queue[i];
    if (a.src) URL.revokeObjectURL(a.src);
    a.src = URL.createObjectURL(cur.blob);
    emit({ title: cur.name, artist: 'Your files · ' + st.moment.toUpperCase(), error: '', progress: 0 });
    learn('f:' + cur.id, cur.name, 'play');
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: cur.name, artist: 'Skull Face · War Hymns', album: st.moment.toUpperCase() });
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
      navigator.mediaSession.setActionHandler('previoustrack', () => prev());
    }
    try { await a.play(); } catch (e) { emit({ playing: false }); }
  }
  async function go(d) { if (!queue.length) return; i = (i + d + queue.length) % queue.length; await start(); }
  async function play(moment) { await load(moment); await start(); }
  function toggle() { const a = el(); if (!a.src) return play(st.moment); a.paused ? a.play() : a.pause(); }
  function next() { const a = el(); if (cur && a.duration && a.currentTime / a.duration < 0.7) { learn('f:' + cur.id, cur.name, 'skip'); onSkip(); } go(1); }
  function prev() { const a = el(); if (a.currentTime > 4) { a.currentTime = 0; return; } go(-1); }
  function stop() { if (audio) audio.pause(); }
  function seek(p) { const a = el(); if (a.duration) a.currentTime = p * a.duration; }
  return { play, toggle, next, prev, stop, seek };
})();

// =============== SPOTIFY (Premium, plays inside the app) ===============
const SP_SCOPES = 'streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state playlist-read-private playlist-read-collaborative';
const TK = 'skullface.sp';
const redirectUri = () => location.origin + location.pathname;
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const spotify = (() => {
  let player, deviceId, last = null, sdkPromise, ticker, pressedNext = false;
  const tok = () => { try { return JSON.parse(localStorage.getItem(TK) || 'null'); } catch (e) { return null; } };
  const setTok = t => localStorage.setItem(TK, JSON.stringify(t));
  const connected = () => !!tok();

  async function connect() {
    const id = S().settings.spotifyClientId.trim();
    if (!id) throw new Error('Add your Spotify Client ID in Settings first.');
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(64)));
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const state = b64url(crypto.getRandomValues(new Uint8Array(12)));
    sessionStorage.setItem('sf.sp.v', verifier); sessionStorage.setItem('sf.sp.s', state);
    const q = new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: redirectUri(), code_challenge_method: 'S256', code_challenge: challenge, scope: SP_SCOPES, state });
    location.href = 'https://accounts.spotify.com/authorize?' + q;
  }
  async function handleRedirect() {
    const p = new URLSearchParams(location.search);
    if (!p.has('code') && !p.has('error')) return false;
    const clean = () => history.replaceState(null, '', redirectUri() + '#hymns');
    if (p.get('error') || p.get('state') !== sessionStorage.getItem('sf.sp.s')) { clean(); return 'Spotify connection was cancelled.'; }
    const body = new URLSearchParams({ client_id: S().settings.spotifyClientId.trim(), grant_type: 'authorization_code', code: p.get('code'), redirect_uri: redirectUri(), code_verifier: sessionStorage.getItem('sf.sp.v') || '' });
    const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    const j = await r.json();
    clean();
    if (!r.ok) return 'Spotify said no: ' + (j.error_description || j.error || r.status);
    setTok({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000 });
    return true;
  }
  async function token() {
    const t = tok(); if (!t) throw new Error('Connect Spotify in Settings.');
    if (Date.now() < t.exp) return t.access;
    const body = new URLSearchParams({ client_id: S().settings.spotifyClientId.trim(), grant_type: 'refresh_token', refresh_token: t.refresh });
    const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    const j = await r.json();
    if (!r.ok) { localStorage.removeItem(TK); throw new Error('Spotify logged out — connect again in Settings.'); }
    setTok({ access: j.access_token, refresh: j.refresh_token || t.refresh, exp: Date.now() + (j.expires_in - 60) * 1000 });
    return j.access_token;
  }
  async function api(path, opts = {}) {
    const r = await fetch('https://api.spotify.com/v1' + path, { ...opts, headers: { Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json', ...(opts.headers || {}) } });
    if (r.status === 204) return null;
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && j.error && j.error.message) || ('Spotify error ' + r.status));
    return j;
  }
  async function playlists() {
    const j = await api('/me/playlists?limit=50');
    return (j.items || []).filter(Boolean).map(p => ({ name: p.name, uri: p.uri }));
  }
  function sdk() {
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((res, rej) => {
      window.onSpotifyWebPlaybackSDKReady = () => res();
      const s = document.createElement('script'); s.src = 'https://sdk.scdn.co/spotify-player.js'; s.onerror = () => rej(new Error('Could not load Spotify — are you online?'));
      document.head.appendChild(s);
    });
    return sdkPromise;
  }
  async function ensure() {
    if (player && deviceId) return;
    await sdk();
    if (!player) {
      player = new window.Spotify.Player({ name: 'Skull Face', getOAuthToken: cb => token().then(cb).catch(e => emit({ error: e.message })), volume: 0.85 });
      player.addListener('ready', ({ device_id }) => { deviceId = device_id; emit({ ready: true }); });
      player.addListener('not_ready', () => { deviceId = null; });
      player.addListener('account_error', () => emit({ error: 'Spotify says this needs full Premium on the account you logged in with.' }));
      player.addListener('authentication_error', () => { localStorage.removeItem(TK); emit({ error: 'Spotify login expired — connect again in Settings.' }); });
      player.addListener('autoplay_failed', () => emit({ playing: false, error: 'Tap play — your phone blocked autoplay.' }));
      player.addListener('player_state_changed', s => {
        if (!s || st.src !== 'spotify') return;
        const tr = s.track_window.current_track;
        if (last && tr && last.id !== tr.id) {
          if (!pressedNext && last.duration && last.pos / last.duration > 0.85) learn('s:' + last.id, last.name, 'finish');
          pressedNext = false;
          learn('s:' + tr.id, tr.name, 'play');
        }
        if (tr) last = { id: tr.id, name: tr.name, pos: s.position, duration: s.duration, at: Date.now(), paused: s.paused };
        emit({ playing: !s.paused, title: tr ? tr.name : '', artist: tr ? tr.artists.map(a => a.name).join(', ') + ' · Spotify' : '', duration: s.duration / 1000, progress: s.duration ? s.position / s.duration : 0, error: '' });
      });
      clearInterval(ticker);
      ticker = setInterval(() => {
        if (st.src !== 'spotify' || !last || last.paused) return;
        const pos = last.pos + (Date.now() - last.at);
        emit({ progress: last.duration ? Math.min(1, pos / last.duration) : 0 });
      }, 500);
    }
    await player.connect();
    for (let n = 0; n < 40 && !deviceId; n++) await new Promise(r => setTimeout(r, 250));
    if (!deviceId) throw new Error('Spotify player did not start. Try again in a moment.');
  }
  async function play(moment) {
    const uri = S().settings.spotifyPlaylists[moment];
    if (!uri) throw new Error(`Pick a Spotify playlist for ${moment.toUpperCase()} in Settings.`);
    if (player && player.activateElement) await player.activateElement();
    await ensure();
    if (player.activateElement) await player.activateElement();
    await api(`/me/player/shuffle?state=true&device_id=${deviceId}`, { method: 'PUT' }).catch(() => {});
    await api(`/me/player/play?device_id=${deviceId}`, { method: 'PUT', body: JSON.stringify({ context_uri: uri }) });
  }
  async function toggle() { if (!player) return play(st.moment); await player.togglePlay(); }
  async function next() {
    if (!player) return;
    if (last && last.duration && (last.pos + (Date.now() - last.at)) / last.duration < 0.7) { learn('s:' + last.id, last.name, 'skip'); onSkip(); }
    pressedNext = true; await player.nextTrack();
  }
  async function prev() { if (player) await player.previousTrack(); }
  async function stop() { if (player) await player.pause().catch(() => {}); }
  async function seek(p) { if (player && last) await player.seek(Math.floor(p * last.duration)); }
  function disconnect() { localStorage.removeItem(TK); if (player) player.disconnect(); player = null; deviceId = null; }
  return { connect, handleRedirect, connected, playlists, play, toggle, next, prev, stop, seek, disconnect };
})();

// =============== YOUTUBE (plays visibly inside the app) ===============
export function ytListId(v) {
  if (!v) return '';
  const m = String(v).match(/[?&]list=([A-Za-z0-9_-]+)/);
  return m ? m[1] : (/^[A-Za-z0-9_-]{12,}$/.test(v.trim()) ? v.trim() : '');
}
export const youtube = (() => {
  let player, apiP, poll, host, pendingList = null;
  function apiReady() {
    if (apiP) return apiP;
    apiP = new Promise((res, rej) => {
      if (window.YT && window.YT.Player) return res();
      window.onYouTubeIframeAPIReady = () => res();
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => rej(new Error('Could not load YouTube — are you online?'));
      document.head.appendChild(s);
    });
    return apiP;
  }
  async function mount(el) {
    host = el;
    await apiReady();
    if (!host || !document.body.contains(host)) return;
    const div = document.createElement('div'); host.innerHTML = ''; host.appendChild(div);
    player = new window.YT.Player(div, {
      width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: () => { emit({ ready: true }); if (pendingList) { const l = pendingList; pendingList = null; load(l); } },
        onStateChange: e => {
          if (st.src !== 'youtube') return;
          const d = player.getVideoData ? player.getVideoData() : {};
          if (e.data === 1) learn('y:' + d.video_id, d.title, 'play');
          if (e.data === 0) learn('y:' + d.video_id, d.title, 'finish');
          emit({ playing: e.data === 1, title: d.title || '', artist: (d.author || '') + ' · YouTube', error: '' });
        },
        onError: () => emit({ error: 'YouTube could not play that one (it may block embedding). Skipping.' })
      }
    });
    clearInterval(poll);
    poll = setInterval(() => {
      if (st.src !== 'youtube' || !player || !player.getDuration) return;
      const d = player.getDuration(), c = player.getCurrentTime();
      if (d) emit({ progress: c / d, duration: d });
    }, 500);
  }
  function load(list) {
    player.loadPlaylist({ list, listType: 'playlist', index: 0 });
    setTimeout(() => { try { player.setShuffle(true); player.playVideoAt(0); } catch (e) { } }, 800);
  }
  async function play(moment) {
    const list = ytListId(S().settings.ytPlaylists[moment]);
    if (!list) throw new Error(`Paste a YouTube playlist link for ${moment.toUpperCase()} in Settings.`);
    if (player && player.loadPlaylist) load(list); else pendingList = list;
  }
  function toggle() { if (!player || !player.getPlayerState) return play(st.moment); player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo(); }
  function next() {
    if (!player || !player.getDuration) return;
    const d = player.getDuration(), c = player.getCurrentTime();
    if (d && c / d < 0.7) { const v = player.getVideoData(); learn('y:' + v.video_id, v.title, 'skip'); onSkip(); }
    player.nextVideo();
  }
  function prev() { if (player && player.previousVideo) player.previousVideo(); }
  function stop() { if (player && player.pauseVideo) player.pauseVideo(); }
  function unmount() { stop(); clearInterval(poll); try { player && player.destroy(); } catch (e) { } player = null; host = null; if (st.src === 'youtube') emit({ playing: false }); }
  function seek(p) { if (player && player.getDuration) player.seekTo(p * player.getDuration(), true); }
  return { mount, unmount, play, toggle, next, prev, stop, seek };
})();

// =============== controller ===============
const engines = { files, spotify, youtube };
export function setSource(src) {
  if (src === st.src) return;
  engines[st.src].stop();
  S().settings.src = src; save();
  emit({ src, playing: false, title: '', artist: '', progress: 0, error: '' });
}
export function setMoment(m) { emit({ moment: m }); }
async function run(f) { try { emit({ error: '' }); await f(); } catch (e) { emit({ error: e.message || String(e), playing: false }); } }
export const play = () => run(() => engines[st.src].play(st.moment));
export const toggle = () => run(() => engines[st.src].toggle());
export const next = () => run(() => engines[st.src].next());
export const prev = () => run(() => engines[st.src].prev());
export const seek = p => run(() => engines[st.src].seek(p));
export function init() { st.src = S().settings.src || 'files'; }
