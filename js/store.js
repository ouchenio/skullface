// Skull Face — storage. Everything lives on your phone: localStorage for state, IndexedDB for audio files.
const KEY = 'skullface.v1';

export const DEFAULT_OATHS = [
  { id: 'train', title: 'Train — the Boyka path', sub: 'Kicks · flexibility · explosive power', when: '7–9 PM' },
  { id: 'study', title: 'Study — one engineering recording', sub: 'Notes in hand, not just watching', when: '7–9 PM' },
  { id: 'read', title: 'Read 20 pages', sub: 'Stoics first', when: 'ANY' },
  { id: 'spirit', title: 'Spiritual practice', sub: 'Quiet. Reflection. Gratitude.', when: 'DAWN' },
  { id: 'looks', title: 'Looks — skin, grooming, posture', sub: 'The face you show the world', when: 'NIGHT' },
  { id: 'ouchenio', title: 'Ouchenio — 5 outreach messages', sub: 'Google Business Profile leads', when: 'LUNCH' }
];

export const MOMENTS = ['dawn', 'fight', 'focus', 'weak', 'night'];

function fresh() {
  return {
    v: 1,
    profile: { name: 'Mouad', born: '2001-10-30', pillars: ['BODY', 'MIND', 'WEALTH', 'SPIRIT', 'LOOKS'], sealedAt: null, seenSummoning: false },
    oaths: DEFAULT_OATHS.map(o => ({ ...o })),
    days: {},            // 'YYYY-MM-DD' -> { done: {oathId: ts}, total: n }
    summons: [],         // { t, pull, moved }
    memories: [],        // { id, t, text, kind: 'rule'|'told'|'milestone', key }
    chat: [],            // { t, who: 'you'|'sf', text }
    bond: { xp: 0 },
    music: { tracks: {} }, // key -> { name, plays, skips, finishes, moments: {m: score} }
    program: { start: null }, // the Boyka path starts the day the pact is sealed unless restarted
    sessions: [],        // { t, id, kind: 'train'|'stretch', week, mins, sets }
    looks: {},           // 'YYYY-MM-DD' -> { checkId: ts }
    body: { height: 188, entries: [] }, // entries: { k: 'YYYY-MM-DD', t, kg, m: { shoulders, chest, arm, waist, neck, thigh } }
    trials: {},          // ascension: scrollId -> { start, days: {k: ts}, done, doneAt }
    settings: {
      sound: 'voice', pitch: 0.45, rate: 0.88, voiceName: '',
      src: 'files', spotifyClientId: '',
      spotifyPlaylists: { dawn: '', fight: '', focus: '', weak: '', night: '' },
      ytPlaylists: { dawn: '', fight: '', focus: '', weak: '', night: '' }
    }
  };
}

function merge(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  for (const k of Object.keys(saved)) {
    if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k])) {
      base[k] = merge(base[k], saved[k]);
    } else {
      base[k] = saved[k];
    }
  }
  return base;
}

let state;
try { state = merge(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null')); }
catch (e) { state = fresh(); }

const listeners = new Set();
export const S = () => state;
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); }
  listeners.forEach(f => f(state));
}
export function onChange(f) { listeners.add(f); return () => listeners.delete(f); }
export function exportData() { return JSON.stringify(state, null, 1); }
export function importData(text) { const d = JSON.parse(text); state = merge(fresh(), d); save(); }
export function resetAll() { state = fresh(); save(); }

// ---- dates (always local time) ----
export function dayKey(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
export function parseDay(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
export function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function today() {
  const k = dayKey();
  if (!state.days[k]) state.days[k] = { done: {}, total: state.oaths.length };
  state.days[k].total = state.oaths.length;
  return state.days[k];
}

export function ageAndDay() {
  const b = state.profile.born ? parseDay(state.profile.born) : null;
  if (!b || isNaN(b)) return { age: null, day: null };
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  let last = new Date(now.getFullYear(), b.getMonth(), b.getDate());
  if (last > now) { age--; last = new Date(now.getFullYear() - 1, b.getMonth(), b.getDate()); }
  const start = new Date(last.getFullYear(), last.getMonth(), last.getDate());
  const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return { age, day: Math.round((t0 - start) / 86400000) + 1 };
}

export function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

// ---- IndexedDB for audio blobs (voice clips + your music files) ----
let dbp;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open('skullface', 2);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('clips')) d.createObjectStore('clips');
      if (!d.objectStoreNames.contains('tracks')) { const s = d.createObjectStore('tracks', { keyPath: 'id' }); s.createIndex('moment', 'moment'); }
      if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
function tx(store, mode, fn) {
  return db().then(d => new Promise((res, rej) => {
    const t = d.transaction(store, mode); const s = t.objectStore(store);
    const out = fn(s);
    t.oncomplete = () => res(out && 'result' in out ? out.result : out);
    t.onerror = () => rej(t.error);
  }));
}
export const clips = {
  put: (slot, blob) => tx('clips', 'readwrite', s => s.put(blob, slot)),
  get: slot => tx('clips', 'readonly', s => s.get(slot)),
  del: slot => tx('clips', 'readwrite', s => s.delete(slot)),
  keys: () => tx('clips', 'readonly', s => s.getAllKeys())
};
export const tracks = {
  add: (moment, file) => tx('tracks', 'readwrite', s => s.put({ id: uid(), moment, name: file.name.replace(/\.[a-z0-9]+$/i, ''), blob: file })),
  byMoment: moment => tx('tracks', 'readonly', s => s.index('moment').getAll(moment)),
  all: () => tx('tracks', 'readonly', s => s.getAll()),
  del: id => tx('tracks', 'readwrite', s => s.delete(id))
};
export const photos = {
  add: (pose, blob, t = Date.now()) => { const id = uid(); return tx('photos', 'readwrite', s => s.put({ id, t, pose, blob })).then(() => id); },
  all: () => tx('photos', 'readonly', s => s.getAll()),
  del: id => tx('photos', 'readwrite', s => s.delete(id))
};
