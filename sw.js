// Skull Face — offline. The app itself is cached on your phone; music services still need internet.
const VERSION = 'skullface-v5';
const SHELL = ['./', './index.html', './css/app.css', './js/app.js', './js/store.js', './js/brain.js', './js/voice.js', './js/music.js', './js/art.js', './js/moves.js', './js/program.js', './js/programui.js', './js/battle.js', './js/ascend.js', './js/glyphs.js', './js/bodyui.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(SHELL);
    // his voice and rock sounds, so they work offline too
    try { const list = await (await fetch('./audio/index.json')).json(); await c.addAll(['./audio/index.json', ...list.map(s => `./audio/${s}.mp3`)]); } catch (err) { }
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin === location.origin) {
    // app files: network first (so updates arrive), cache as fallback when offline
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (isFont) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })));
  }
  // Spotify, YouTube: always live, never cached.
});
