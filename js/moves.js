// Skull Face — the move engine. A bone-warrior figure that demonstrates every exercise, kick and stretch.
// Poses are joint angles (degrees) or hand/foot targets solved with 2-joint IK, eased between keyframes.

const T = 46, NECK = 14, TH = 36, SH = 36, UA = 27, FA = 25, GROUND = 182;
const rad = d => d * Math.PI / 180;
const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * x);

// angle convention for limbs: 0 = straight down, +90 = forward (right), -90 = backward, 180 = up
const seg = (p, len, a) => [p[0] + len * Math.sin(rad(a)), p[1] + len * Math.cos(rad(a))];
function ik(base, target, l1, l2, bend) {
  const dx = target[0] - base[0], dy = target[1] - base[1];
  let d = Math.hypot(dx, dy);
  d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, d));
  const th = Math.atan2(dy, dx);
  const al = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const c1 = [base[0] + l1 * Math.cos(th + al), base[1] + l1 * Math.sin(th + al)];
  const c2 = [base[0] + l1 * Math.cos(th - al), base[1] + l1 * Math.sin(th - al)];
  const cr = j => dx * (j[1] - base[1]) - dy * (j[0] - base[0]);
  const joint = (bend > 0 ? cr(c1) > 0 : cr(c1) < 0) ? c1 : c2;
  const ang = Math.atan2(target[1] - joint[1], target[0] - joint[0]);
  const end = [joint[0] + l2 * Math.cos(ang), joint[1] + l2 * Math.sin(ang)];
  return [joint, end];
}

// Standing base pose
const B = { hx: 120, hy: 111, t: 0, hdx: 0, hdy: 0, uaR: 8, faR: 14, uaL: -6, faL: 4, fR: [126, 182], fL: [114, 182] };
const GUARD = { hx: 118, hy: 112, t: 2, hR: [131, 60], hL: [140, 66], fR: [104, 182], fL: [132, 182] };
const ARMS_T = { hR: [128, 116], hL: [122, 117] };

export function solve(p) {
  const hip = [p.hx, p.hy];
  const up = [Math.sin(rad(p.t)), -Math.cos(rad(p.t))];
  const sh = [hip[0] + T * up[0], hip[1] + T * up[1]];
  const head = [sh[0] + NECK * up[0] + (p.hdx || 0), sh[1] + NECK * up[1] + (p.hdy || 0)];
  const limb = (base, tgt, a1, a2, l1, l2, bend) => {
    if (tgt) return ik(base, tgt, l1, l2, bend);
    const j = seg(base, l1, a1); return [j, seg(j, l2, a2)];
  };
  const [eR, hR] = limb(sh, p.hR, p.uaR, p.faR, UA, FA, p.ebR ?? 1);
  const [eL, hL] = limb(sh, p.hL, p.uaL, p.faL, UA, FA, p.ebL ?? 1);
  const [kR, fR] = limb(hip, p.fR, p.thR, p.shR, TH, SH, p.kbR ?? -1);
  const [kL, fL] = limb(hip, p.fL, p.thL, p.shL, TH, SH, p.kbL ?? -1);
  const toe = (k, f) => { const a = Math.atan2(f[1] - k[1], f[0] - k[0]); return [f[0] + 9 * Math.cos(a - Math.PI / 2), f[1] + 9 * Math.sin(a - Math.PI / 2)]; };
  return { hip, sh, head, up, eR, hR, eL, hL, kR, fR, kL, fL, tR: toe(kR, fR), tL: toe(kL, fL) };
}

function lerp(a, b, x) {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[k], vb = b[k];
    if (Array.isArray(va) && Array.isArray(vb)) o[k] = [va[0] + (vb[0] - va[0]) * x, va[1] + (vb[1] - va[1]) * x];
    else if (typeof va === 'number' && typeof vb === 'number') o[k] = va + (vb - va) * x;
    else o[k] = x < 0.5 ? (va ?? vb) : (vb ?? va);
  }
  return o;
}

// ---------- the moves ----------
// frames: [pose, ms to the next frame]. Pose keys merge over the move's base.
const P = (base, extra) => ({ ...base, ...extra });
const pushTop = { hx: 110, hy: 150.5, t: 64, hR: [151, 182], hL: [147, 182], fR: [45, 182], fL: [42, 182] };
const pushBot = { hx: 115.8, hy: 168.6, t: 79.3, hR: [151, 182], hL: [147, 182], fR: [45, 182], fL: [42, 182] };
const hang = { hx: 120, hy: 128, t: 0, hR: [124, 31], hL: [118, 31], fR: [104, 166], fL: [100, 164] };
const goblet = { uaR: 25, faR: 170, uaL: 22, faL: 168 };

export const MOVES = {
  idle: { frames: [[B, 1600], [P(B, { hy: 112, uaR: 9, uaL: -5 }), 1600]] },
  pushup: { frames: [[pushTop, 350], [pushTop, 900], [pushBot, 200], [pushBot, 700]] },
  squat: { prop: 'dumbbell', base: P(B, { ...goblet, fR: [128, 182], fL: [116, 182] }), frames: [[{}, 400], [{}, 1100], [{ hx: 104, hy: 150, t: 38 }, 300], [{ hx: 104, hy: 150, t: 38 }, 800]] },
  jumpsquat: {
    base: P(B, { fR: [126, 182], fL: [116, 182] }),
    frames: [[{}, 300], [{}, 600], [{ hx: 105, hy: 148, t: 35, uaR: -40, faR: -30, uaL: -45, faL: -35 }, 120], [{ hx: 105, hy: 148, t: 35, uaR: -40, faR: -30, uaL: -45, faL: -35 }, 260],
      [{ hx: 120, hy: 92, t: -2, fR: [126, 164], fL: [116, 164], uaR: 165, faR: 170, uaL: 160, faL: 165 }, 150], [{ hx: 120, hy: 92, t: -2, fR: [126, 164], fL: [116, 164], uaR: 165, faR: 170, uaL: 160, faL: 165 }, 260],
      [{ hx: 106, hy: 145, t: 32, uaR: 60, faR: 70, uaL: 55, faL: 65 }, 500]]
  },
  pullup: { prop: 'bar', noGround: true, frames: [[hang, 500], [hang, 1000], [P(hang, { hy: 92, t: -6, fR: [104, 130], fL: [100, 128] }), 300], [P(hang, { hy: 92, t: -6, fR: [104, 130], fL: [100, 128] }), 1100]] },
  plank: { base: { hx: 105.4, hy: 166.4, t: 75.6, uaR: 0, faR: 90, uaL: 0, faL: 88, fR: [36, 184], fL: [33, 184] }, frames: [[{}, 1500], [{ hy: 165.2, t: 75 }, 1500]] },
  kneeraise: {
    prop: 'bar', noGround: true, base: { hx: 120, hy: 128, t: 0, hR: [124, 31], hL: [118, 31], thR: 4, shR: -4, thL: 2, shL: -6 },
    frames: [[{}, 400], [{}, 900], [{ thR: 100, shR: 15, thL: 96, shL: 10, t: -4, hy: 126 }, 300], [{ thR: 100, shR: 15, thL: 96, shL: 10, t: -4, hy: 126 }, 1000]]
  },
  row: {
    prop: 'dumbbell', base: { hx: 116, hy: 116, t: 62, hR: [158, 146], hL: [152, 140], fR: [130, 182], fL: [118, 182] },
    frames: [[{}, 400], [{}, 700], [{ hR: [140, 116] }, 300], [{ hR: [140, 116] }, 900]]
  },
  rdl: {
    prop: 'plate', base: P(B, { uaR: 0, faR: 0, uaL: 0, faL: 0, fR: [126, 182], fL: [116, 182] }),
    frames: [[{}, 400], [{}, 1300], [{ hx: 104, hy: 116, t: 78 }, 200], [{ hx: 104, hy: 116, t: 78 }, 900]]
  },
  ohp: {
    prop: 'dumbbells', base: P(B, { hR: [131, 63], hL: [127, 66] }),
    frames: [[{}, 400], [{}, 900], [{ hR: [124, 13], hL: [121, 14] }, 200], [{ hR: [124, 13], hL: [121, 14] }, 900]]
  },
  teep: {
    trail: 'fR', base: GUARD,
    frames: [[{}, 500], [{}, 260], [{ fR: [150, 138], t: -4 }, 60], [{ fR: [150, 138], t: -4 }, 220], [{ hx: 114, fR: [188, 104], t: -14 }, 200], [{ hx: 114, fR: [188, 104], t: -14 }, 250], [{ fR: [150, 138], t: -4 }, 330]]
  },
  roundhouse: {
    trail: 'fR', base: GUARD,
    frames: [[{}, 500], [{}, 260], [{ fR: [146, 122], t: -8, hR: [116, 84] }, 60], [{ fR: [146, 122], t: -8, hR: [116, 84] }, 230], [{ hx: 112, fR: [190, 70], t: -28, hR: [104, 100] }, 180], [{ hx: 112, fR: [190, 70], t: -28, hR: [104, 100] }, 260], [{ fR: [146, 122], t: -8, hR: [116, 84] }, 340]]
  },
  knee: {
    trail: 'kR', base: GUARD,
    frames: [[{}, 450], [{}, 250], [{ hR: [160, 60], hL: [156, 64], t: 6 }, 120], [{ hR: [160, 60], hL: [156, 64], t: 6 }, 200], [{ hR: [150, 96], hL: [146, 98], t: 14, hx: 124, fR: [143, 133] }, 180], [{ hR: [150, 96], hL: [146, 98], t: 14, hx: 124, fR: [143, 133] }, 300], [{}, 200]]
  },
  jabcross: {
    base: GUARD,
    frames: [[{}, 380], [{}, 150], [{ hL: [178, 62] }, 130], [{ hL: [178, 62] }, 170], [{}, 160], [{}, 150], [{ hR: [180, 60], t: 10, hx: 122 }, 130], [{ hR: [180, 60], t: 10, hx: 122 }, 220]]
  },
  bagwork: {
    prop: 'bag', base: GUARD,
    frames: [[{}, 320], [{}, 140], [{ hL: [176, 62] }, 110], [{ hL: [176, 62] }, 150], [{}, 140], [{}, 130], [{ hR: [178, 60], t: 10, hx: 122 }, 110], [{ hR: [178, 60], t: 10, hx: 122 }, 160], [{}, 140], [{}, 130], [{ hL: [176, 64] }, 110], [{ hL: [176, 64] }, 260]]
  },
  jumprope: {
    prop: 'rope', base: P(B, { hR: [136, 112], hL: [130, 114], fR: [124, 182], fL: [117, 182] }),
    frames: [[{}, 225], [{ hy: 104, fR: [124, 175], fL: [117, 175] }, 225]]
  },
  highknees: {
    base: P(B, { fR: [126, 182], fL: [114, 182] }),
    frames: [[{ fR: [138, 148], uaR: -35, faR: 60, uaL: 55, faL: 140, hy: 109 }, 230], [{ fL: [130, 148], fR: [126, 182], uaL: -35, faL: 60, uaR: 55, faR: 140, hy: 109 }, 230]]
  },
  burpee: {
    base: P(B, { ...ARMS_T }),
    frames: [[{}, 300], [{}, 400], [{ hx: 112, hy: 150, t: 62, hR: [150, 182], hL: [146, 182], fR: [124, 182], fL: [118, 182] }, 100], [{ hx: 112, hy: 150, t: 62, hR: [150, 182], hL: [146, 182], fR: [124, 182], fL: [118, 182] }, 350],
      [pushTop, 250], [pushTop, 350], [{ hx: 112, hy: 150, t: 62, hR: [150, 182], hL: [146, 182], fR: [124, 182], fL: [118, 182] }, 100], [{ hx: 112, hy: 150, t: 62, hR: [150, 182], hL: [146, 182], fR: [124, 182], fL: [118, 182] }, 350],
      [{ hx: 120, hy: 95, t: -2, hR: [126, 12], hL: [121, 14], fR: [126, 166], fL: [116, 166] }, 200], [{ hx: 120, hy: 95, t: -2, hR: [126, 12], hL: [121, 14], fR: [126, 166], fL: [116, 166] }, 300]]
  },
  legswing: {
    prop: 'wall', trail: 'fR', base: { hx: 118, hy: 111, t: 0, hL: [94, 100], hR: [150, 96], fL: [118, 182], thR: -50, shR: -50 },
    frames: [[{}, 680], [{ thR: 78, shR: 78 }, 120], [{ thR: 80, shR: 80 }, 680], [{ thR: -52, shR: -52 }, 120]]
  },
  hipflexor: {
    base: { hx: 114, hy: 150, t: -6, thL: -28, shL: -92, fR: [160, 182], uaR: 172, faR: 176, uaL: 168, faL: 172 },
    frames: [[{}, 1200], [{}, 1500], [{ hx: 122, thL: -32, t: -10 }, 1300], [{ hx: 122, thL: -32, t: -10 }, 1500]]
  },
  pike: {
    base: { hx: 88, hy: 174, t: -6, thR: 90, shR: 90, thL: 90, shL: 90, uaR: 40, faR: 80, uaL: 36, faL: 76 },
    frames: [[{}, 900], [{}, 1800], [{ t: 62, uaR: 100, faR: 96, uaL: 98, faL: 94 }, 1600], [{ t: 62, uaR: 100, faR: 96, uaL: 98, faL: 94 }, 1500]]
  },
  deepsquat: {
    base: { hx: 114, hy: 166, t: 22, fR: [134, 182], fL: [122, 182], hR: [142, 134], hL: [140, 137] },
    frames: [[{}, 1800], [{ hy: 169, t: 27 }, 1800]]
  },
  frontsplit: {
    base: { hx: 110, hy: 150, t: 6, fR: [182, 182], fL: [36, 183], uaR: 30, faR: 60, uaL: 26, faL: 56 },
    frames: [[{}, 1400], [{}, 2000], [{ hy: 165, hx: 109, t: 10 }, 1500], [{ hy: 165, hx: 109, t: 10 }, 1600]]
  },
  armcircles: {
    base: P(B, {}),
    frames: [[{ uaR: 0, faR: 0, uaL: 10, faL: 10 }, 380], [{ uaR: 90, faR: 90, uaL: 100, faL: 100 }, 380], [{ uaR: 180, faR: 180, uaL: 190, faL: 190 }, 380], [{ uaR: 270, faR: 270, uaL: 280, faL: 280 }, 380], [{ uaR: 360, faR: 360, uaL: 370, faL: 370 }, 0]]
  },
  breathe: {
    // seated, knees up, hands resting on the knees; the chest rises and falls on a 4-4-4-4 box
    base: { hx: 112, hy: 176, t: -4, fR: [150, 182], fL: [146, 183], hR: [140, 140], hL: [136, 142] },
    frames: [[{}, 4000], [{ t: -9, hy: 173, hR: [141, 137], hL: [137, 139] }, 4000], [{ t: -9, hy: 173, hR: [141, 137], hL: [137, 139] }, 4000], [{}, 4000]]
  },
  posture: {
    base: P(B, {}),
    frames: [[{ t: 14, hdx: 8, hdy: 5, uaR: 14, faR: 24, uaL: 8, faL: 18, hy: 113 }, 900], [{ t: 14, hdx: 8, hdy: 5, uaR: 14, faR: 24, uaL: 8, faL: 18, hy: 113 }, 900], [{ t: -2, hdx: -1, hdy: -2, uaR: 2, faR: 6, uaL: -4, faL: 0, hy: 109 }, 1600], [{ t: -2, hdx: -1, hdy: -2, uaR: 2, faR: 6, uaL: -4, faL: 0, hy: 109 }, 900]]
  }
};

function framesOf(id) {
  const m = MOVES[id] || MOVES.idle;
  if (!m._f) {
    // a move's base is a complete pose; moves without one are written as full poses over the standing stance
    m._f = m.frames.map(([p, ms]) => [{ ...(m.base || B), ...p }, ms]);
    m._total = m._f.reduce((a, f) => a + f[1], 0) || 1;
  }
  return m;
}
export function poseAt(id, ms) {
  const m = framesOf(id), f = m._f;
  let t = ms % m._total;
  for (let i = 0; i < f.length; i++) {
    const [p, d] = f[i];
    if (t < d) return lerp(p, f[(i + 1) % f.length][0], ease(t / d));
    t -= d; // a 0 ms frame is an instant jump (used to wrap arm circles)
  }
  return f[0][0];
}

// ---------- drawing ----------
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const pts = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
let uid = 0;

export function figure(host, id, { accent = '#E5532F', label = '', vb = '0 0 240 200' } = {}) {
  const k = 'mv' + (++uid);
  const svg = el('svg', { viewBox: vb, class: 'mv', role: 'img', 'aria-label': label || `${id} demonstration` });
  const defs = el('defs', {}, svg);
  const g = el('radialGradient', { id: k + 'g', cx: '.5', cy: '.5', r: '.5' }, defs);
  el('stop', { offset: '0', 'stop-color': accent, 'stop-opacity': '.35' }, g); el('stop', { offset: '1', 'stop-color': accent, 'stop-opacity': '0' }, g);
  const bl = el('filter', { id: k + 'b', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); el('feGaussianBlur', { stdDeviation: '2.2' }, bl);
  const m = MOVES[id] || MOVES.idle;
  const glow = el('ellipse', { cx: 120, cy: 120, rx: 90, ry: 80, fill: `url(#${k}g)` }, svg);
  if (!m.noGround) { el('line', { x1: 14, y1: GROUND + 1, x2: 226, y2: GROUND + 1, stroke: '#3A302B', 'stroke-width': 2 }, svg); }
  const shadow = m.noGround ? null : el('ellipse', { cx: 120, cy: GROUND + 2, rx: 34, ry: 4, fill: '#000', opacity: '.45' }, svg);
  // props
  const prop = m.prop;
  if (prop === 'bar') { el('line', { x1: 86, y1: 30, x2: 156, y2: 30, stroke: '#8C7F6C', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg); el('line', { x1: 86, y1: 30, x2: 86, y2: 0, stroke: '#4A3F39', 'stroke-width': 4 }, svg); el('line', { x1: 156, y1: 30, x2: 156, y2: 0, stroke: '#4A3F39', 'stroke-width': 4 }, svg); }
  if (prop === 'wall') el('rect', { x: 80, y: 0, width: 8, height: GROUND, fill: '#2A2320' }, svg);
  let bag = null;
  if (prop === 'bag') { el('line', { x1: 192, y1: 0, x2: 192, y2: 34, stroke: '#8C7F6C', 'stroke-width': 2, 'stroke-dasharray': '3 2' }, svg); bag = el('rect', { x: 180, y: 34, width: 26, height: 112, rx: 10, fill: '#3A1A12', stroke: '#E5532F', 'stroke-width': 1.5 }, svg); }
  const rope = prop === 'rope' ? el('path', { fill: 'none', stroke: '#D4AF63', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: '.95' }, svg) : null;
  const trail = m.trail ? el('polyline', { fill: 'none', stroke: accent, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '.55', filter: `url(#${k}b)` }, svg) : null;
  const back = { c: '#7E715E', w: 6.5 }, front = { c: '#EDE3D0', w: 7.5 };
  const limb = s => el('polyline', { fill: 'none', stroke: s.c, 'stroke-width': s.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  const armL = limb(back), legL = limb(back);
  const spine = el('line', { stroke: '#E2D6C0', 'stroke-width': 9, 'stroke-linecap': 'round' }, svg);
  const ribs = el('path', { fill: 'none', stroke: '#B8A78C', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg);
  const pelvis = el('circle', { r: 6, fill: '#D8CCB8' }, svg);
  const legR = limb(front);
  const skull = el('g', {}, svg);
  el('circle', { cx: 0, cy: 0, r: 10.5, fill: '#F1EADC' }, skull);
  el('path', { d: 'M-5 7 L6 7 L5 13 L-3 13 Z', fill: '#D8CCB8' }, skull);
  el('path', { d: 'M1.5 -1 L8 0.5 L7 4.5 L2 4 Z', fill: '#0A0505' }, skull);
  el('circle', { cx: 5, cy: 2, r: 2, fill: accent }, skull);
  el('path', { d: 'M-2 -9 L-1 -5', stroke: '#8C7F6C', 'stroke-width': 1.2 }, skull);
  const armR = limb(front);
  const joints = [0, 1, 2, 3].map(() => el('circle', { r: 2.6, fill: accent }, svg));
  const props = el('g', {}, svg);
  const handGear = [];
  if (prop === 'dumbbell' || prop === 'dumbbells') {
    const mk = () => { const gg = el('g', {}, props); el('rect', { x: -9, y: -2, width: 18, height: 4, fill: '#8C7F6C' }, gg); el('rect', { x: -11, y: -6, width: 5, height: 12, rx: 1.5, fill: '#2A221E', stroke: '#D4AF63', 'stroke-width': 1 }, gg); el('rect', { x: 6, y: -6, width: 5, height: 12, rx: 1.5, fill: '#2A221E', stroke: '#D4AF63', 'stroke-width': 1 }, gg); return gg; };
    handGear.push(['hR', mk()]); if (prop === 'dumbbells') handGear.push(['hL', mk()]);
  }
  if (prop === 'plate') { const gg = el('g', {}, props); el('circle', { r: 14, fill: '#1A1412', stroke: '#D4AF63', 'stroke-width': 2 }, gg); el('circle', { r: 3, fill: '#8C7F6C' }, gg); handGear.push(['hR', gg]); }
  host.innerHTML = ''; host.appendChild(svg);
  const hist = [];
  function draw(ms) {
    const p = poseAt(id, ms), s = solve(p);
    armL.setAttribute('points', pts([s.sh, s.eL, s.hL])); legL.setAttribute('points', pts([s.hip, s.kL, s.fL, s.tL]));
    legR.setAttribute('points', pts([s.hip, s.kR, s.fR, s.tR])); armR.setAttribute('points', pts([s.sh, s.eR, s.hR]));
    spine.setAttribute('x1', s.hip[0]); spine.setAttribute('y1', s.hip[1]); spine.setAttribute('x2', s.sh[0]); spine.setAttribute('y2', s.sh[1]);
    const r = [], u = s.up, f = [u[1] * -1, u[0]]; // forward = perpendicular to spine
    for (const d of [10, 18, 26]) { const c = [s.sh[0] - u[0] * d, s.sh[1] - u[1] * d]; r.push(`M${(c[0] - f[0] * 2).toFixed(1)} ${(c[1] - f[1] * 2).toFixed(1)} Q${(c[0] + f[0] * 9).toFixed(1)} ${(c[1] + f[1] * 9 + 3).toFixed(1)} ${(c[0] + f[0] * 10).toFixed(1)} ${(c[1] + f[1] * 10 + 7).toFixed(1)}`); }
    ribs.setAttribute('d', r.join(' '));
    pelvis.setAttribute('cx', s.hip[0]); pelvis.setAttribute('cy', s.hip[1]);
    skull.setAttribute('transform', `translate(${s.head[0].toFixed(1)} ${s.head[1].toFixed(1)}) rotate(${(p.t * 0.6).toFixed(1)})`);
    [s.eR, s.kR, s.eL, s.kL].forEach((j, i) => { joints[i].setAttribute('cx', j[0]); joints[i].setAttribute('cy', j[1]); joints[i].setAttribute('opacity', i < 2 ? 1 : .55); });
    handGear.forEach(([key, gg]) => { const h = s[key]; gg.setAttribute('transform', `translate(${h[0].toFixed(1)} ${h[1].toFixed(1)})`); });
    if (shadow) { shadow.setAttribute('cx', ((s.fR[0] + s.fL[0]) / 2).toFixed(1)); shadow.setAttribute('rx', (30 + Math.abs(s.fR[0] - s.fL[0]) / 2).toFixed(1)); }
    glow.setAttribute('cx', s.hip[0]); glow.setAttribute('cy', s.hip[1] - 20);
    if (trail) { const tp = s[m.trail]; hist.push(tp); if (hist.length > 9) hist.shift(); trail.setAttribute('points', pts(hist)); }
    if (rope) { const a = 2 * Math.PI * (ms % 450) / 450 + Math.PI; const cx = s.hip[0] + 70 * Math.sin(a), cy = 96 - 118 * Math.cos(a); rope.setAttribute('d', `M${s.hR[0]} ${s.hR[1]} C${cx + 12} ${cy} ${cx - 12} ${cy} ${s.hL[0]} ${s.hL[1]}`); }
    if (bag) { const hit = Math.max(0, Math.max(s.hR[0], s.hL[0]) - 170); bag.setAttribute('transform', `rotate(${(hit * 0.9).toFixed(1)} 193 34)`); }
  }
  const fig = { id, draw, svg, t0: performance.now(), on: true };
  draw(0);
  register(fig);
  return fig;
}

// One animation loop for every figure on screen; off-screen figures sleep.
const live = new Set();
let raf = 0;
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const f = e.target.__fig; if (f) f.on = e.isIntersecting; })) : null;
function register(f) {
  f.svg.__fig = f; live.add(f); if (io) io.observe(f.svg);
  if (!raf && !reduce) raf = requestAnimationFrame(tick);
}
function tick(now) {
  for (const f of live) {
    if (!f.svg.isConnected) { live.delete(f); if (io) io.unobserve(f.svg); continue; }
    if (f.on && !f.frozen && !document.hidden) f.draw(now - f.t0);
  }
  raf = live.size ? requestAnimationFrame(tick) : 0;
}
