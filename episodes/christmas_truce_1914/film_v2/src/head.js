// head: the face of every full-body character. Front / 3-4 view -> the detailed portrait renderer; profile and back
// views are drawn here in the same language. Also: the rig's expression vocabulary -> portrait expression channels,
// automatic blinks and eye saccades (deterministic per character), breathing.
'use strict';
const C = require('./core');
const K = require('./ink');
const PT = require('./portrait');
const { clamp, lerp, TAU, noise, hash } = C;
const { INK } = K;
const soft = PT.soft;

// ---------------------------------------------------------------- life: blinks + saccades
function life(t, seed = 1) {
  // blink every 2.4-4.6 s (per-character rhythm), 0.14 s long; saccades every ~0.6-1.4 s
  const per = 2.4 + 2.2 * hash(seed * 3.1);
  const ph = (t + hash(seed * 7.7) * per) % per;
  const blink = ph < .14 ? Math.sin(Math.PI * ph / .14) : 0;
  const sp = .6 + .8 * hash(seed * 5.3);
  const k = Math.floor((t + seed) / sp);
  const sac = [(hash(k * 1.7 + seed) - .5) * .5, (hash(k * 2.3 + seed) - .5) * .25];
  return { blink, sac };
}

// rig face vocabulary -> portrait channels
const EYES = { open: 1, wide: 1.32, half: .58, sleepy: .36, closed: 0, narrow: .72 };
function expr(f = {}, t = 0, seed = 1) {
  const L = life(t, seed);
  const e = { lid: EYES[f.eyes || 'open'] ?? 1, gaze: f.look ? [f.look[0], f.look[1]] : [L.sac[0], L.sac[1]], blink: f.eyes === 'closed' ? 0 : (f.blink ?? L.blink) };
  if (f.lid != null) e.lid = f.lid;
  const b = f.brow || 'neutral';
  if (b === 'worry') { e.browIn = 1; } else if (b === 'raised') { e.browIn = .5; e.browOut = .6; } else if (b === 'angry') { e.browIn = -.9; } else if (b === 'sly') { e.browIn = -.3; e.browOut = .4; }
  const m = f.mouth || 'closed';
  const M = { closed: [0, 0], smile: [0, .6], peace: [0, .3], grin: [.16, .85, 1], laugh: [.5, .9, 1], o: [.35, -.3], gasp: [.6, -.2], frown: [0, -.6], flat: [0, 0], flute: [.1, -.5], talk: [.2 + .2 * Math.abs(Math.sin(t * 13 + seed)), .1] };
  const mm = M[m] || M.closed; e.open = mm[0]; e.wide = mm[1]; e.teeth = mm[2] || 0;
  if (f.open != null) e.open = f.open;
  if (f.chatter) { e.chatter = f.chatter; e.teeth = 1; e.wide = -.35; }
  e.flush = f.flush ? Math.min(1, f.flush * .5) : 0; e.pale = f.pale || 0; e.wet = f.wet || (f.sweat ? .6 : 0);
  if (f.sweat) {
    // a few drops crawling down the forehead and temples (deterministic in t)
    e.sweat = [0, 1, 2].map(i => { const per = 1.1 + i * .37, u = ((t + i * .41 + seed) % per) / per; return { x: [-150, 170, -240][i], y: -300 + 380 * u * u, r: 26, trail: 380 * u * u * .8, a: u < .9 ? 1 : (1 - u) * 10 }; });
  }
  if (f.tear) e.tear = f.tear;
  return e;
}

// ---------------------------------------------------------------- the head of a body character
// D: portrait identity; x,y head centre (screen); s: px per unit; yaw: head yaw (rad); pitch; e: portrait expression
function head(g, D, x, y, s, yaw, e, o = {}) {
  const fc = Math.cos(yaw), sn = Math.sin(yaw);
  const lwPx = o.lwPx ?? clamp(1.8 + s * 14, 2, 5.5);
  if (o.sil) { g.save(); g.translate(x, y); g.rotate(e.roll || 0); g.scale(s, s); K.ellipse(g, 0, 0, 380, 520, { fill: o.sil, lw: 0 }); hatSil(g, D, o.sil); g.restore(); return; }
  if (fc > .5) {
    PT.portrait(g, D, x, y, s, { ...e, yaw: clamp(sn * .62, -.4, .4), bust: false, lwPx });
  } else if (fc > -.4) profile(g, D, x, y, s, sn >= 0 ? 1 : -1, e, lwPx / s);
  else back(g, D, x, y, s, e, lwPx / s);
}
function hatSil(g, D, col) {
  require('./ww1').hatSil(g, D, col);
  if (D.hat === 'flatcap') K.shape(g, [[-470, -330], [-520, -430], [-330, -600], [60, -650], [420, -590], [540, -450], [480, -330]], { fill: col, lw: 0 });
  if (D.hat === 'gable' || D.hairStyle === 'gable') K.shape(g, [[-450, 300], [-460, -290], [0, -700], [460, -290], [450, 300]], { fill: col, lw: 0, smooth: false });
}

// ---------------------------------------------------------------- profile (facing fd = +1 right / -1 left)
const PROF = [[-330, -120], [-310, -330], [-170, -480], [40, -525], [230, -445], [318, -300], [336, -150], [318, -72], [348, 20], [402, 122], [372, 152], [336, 176], [346, 214], [354, 254], [332, 286], [348, 318], [322, 352], [314, 410], [270, 470], [180, 505], [60, 470], [-20, 420], [-80, 300], [-200, 180]];
function profile(g, D, x, y, s, fd, e, lw) {
  g.save(); g.translate(x, y); g.rotate(e.roll || 0); g.scale(s * fd, s);
  const skin = K.cmix(K.cmix(D.skin, '#e48a6c', (e.flush || 0) * .35), '#b7c3cf', (e.pale || 0) * .45);
  // back hair / headwear behind
  if (D.hairStyle === 'bob') K.shape(g, [[-390, 300], [-410, 0], [-360, -340], [-180, -545], [60, -580], [260, -490], [330, -330], [300, -260], [150, -330], [-20, -300], [-120, -180], [-150, 200], [-220, 330]], { fill: K.shade(D.hair, -.12), lw, tension: .4 });
  if (D.hat === 'hood' || D.hat === 'coif' || D.hat === 'physcap') K.shape(g, [[-420, 420], [-440, -120], [-330, -500], [-60, -640], [230, -560], [330, -380], [280, -330], [200, 300], [100, 420]], { fill: D.hat === 'coif' ? '#efe6d2' : D.hat === 'physcap' ? '#1d1a20' : D.hatCol, lw, tension: .4 });
  if (D.hat === 'gable' || D.hairStyle === 'gable') K.shape(g, [[-480, 640], [-470, -150], [-360, -560], [-80, -760], [120, -680], [0, 300], [-40, 640]], { fill: '#1e1a22', lw, tension: .3 });
  // head
  K.shape(g, PROF, { fill: skin, lw, tension: .45, inner: g2 => {
    soft(g2, -120, 0, 260, 400, D.skinSh, .45); soft(g2, 230, 150, 90, 70, '#e2876c', .22 + (e.flush || 0) * .4); soft(g2, 120, -330, 200, 100, '#fff1de', .2);
    if (e.wet) soft(g2, 200, -250, 120, 70, '#fffaf0', .4 * e.wet);
  } });
  // ear (hidden by hoods/coifs/bob)
  if (!['bob', 'gable'].includes(D.hairStyle) && !['hood', 'coif', 'physcap', 'gable'].includes(D.hat)) K.shape(g, [[-40, -60], [10, -90], [30, 20], [0, 130], [-50, 120], [-70, 20]], { fill: skin, lw: lw * .85, tension: .5, inner: g2 => K.line(g2, [[-10, -40], [5, 20], [-20, 90]], lw * .5, INK, .5) });
  // eye
  const open = clamp((e.lid ?? 1) * (1 - (e.blink || 0)), 0, 1.4);
  const ex = 248, ey = -40;
  g.save();
  const A = [[200, ey + 2], [238, ey - 28 * Math.max(.05, open)], [282, ey - 14 * Math.max(.05, open)], [292, ey + 4], [262, ey + 18], [215, ey + 12]];
  g.beginPath(); K.smooth(g, A, true, .5); g.fillStyle = '#f6efe4'; g.fill(); g.clip();
  const gx = ex + 22 + (e.gaze ? e.gaze[0] * fd * 10 : 0);
  K.ellipse(g, gx, ey - 2, 22, 26, { fill: D.iris, lw: lw * .4 }); K.ellipse(g, gx + 4, ey - 2, 10, 13, { fill: '#120a08', lw: 0 }); K.ellipse(g, gx - 6, ey - 10, 5, 6, { fill: '#fff', lw: 0 });
  g.restore();
  K.line(g, [[198, ey + 2], [236, ey - 30 * Math.max(.05, open)], [282, ey - 14 * Math.max(.05, open)], [298, ey - 2]], lw * 1.4, INK);
  K.line(g, [[284, ey - 16], [302, ey - 30]], lw * .6, INK);
  K.line(g, [[214, ey + 14], [262, ey + 20], [290, ey + 6]], lw * .5, INK, .45);
  // brow
  const bi = (e.browIn || 0) * 30, bo = (e.browOut || 0) * 20;
  K.shape(g, [[170, -118 - bo], [250, -138 - bi * .5], [318, -122 - bi], [318, -102 - bi], [250, -116 - bi * .5], [170, -98 - bo]], { fill: D.brow, lw: lw * .4, tension: .45 });
  // nostril + mouth
  K.line(g, [[338, 150], [356, 162], [340, 172]], lw * .6, INK, .7);
  const op = clamp((e.open || 0) + (e.chatter || 0), 0, 1);
  if (op < .05) K.line(g, [[348, 286], [310, 290 - (e.wide || 0) * 14], [282, 284 - (e.wide || 0) * 22]], lw * .9, INK);
  else K.shape(g, [[350, 276], [300, 280 - (e.wide || 0) * 10], [290, 300 + op * 40], [342, 300 + op * 70]], { fill: '#3a1410', lw: lw * .8, tension: .3, inner: g2 => { g2.fillStyle = '#f1e9dc'; g2.fillRect(290, 270, 70, 16 + (e.chatter ? 10 : 0)); } });
  if (D.beard) K.shape(g, [[-40, 200], [60, 320], [180, 380], [270, 360], [320, 330], [330, 400], [290, 520], [170, 560], [40, 500], [-60, 360]], { fill: D.beard, lw, tension: .45 });
  K.shape(g, PROF, { fill: null, lw, tension: .45 });
  // front hair / headwear
  if (D.hairStyle === 'bob') K.shape(g, [[-350, 210], [-380, -60], [-340, -360], [-170, -550], [60, -590], [270, -500], [345, -330], [300, -290], [180, -320], [40, -300], [-60, -170], [-90, 40], [-130, 230], [-230, 300]], { fill: D.hair, lw, tension: .4 });
  else if (D.hairStyle === 'crop' || D.hairStyle === 'short') K.shape(g, [[-320, -60], [-320, -340], [-170, -520], [60, -555], [270, -470], [320, -340], [200, -380], [40, -360], [-120, -240], [-180, -40]], { fill: D.hair, lw, tension: .4 });
  else if (D.hairStyle === 'bald') K.shape(g, [[-320, -60], [-300, -260], [-200, -280], [-150, -60], [-200, 120]], { fill: D.hair, lw: lw * .8, tension: .4 });
  if (D.hat === 'flatcap') { g.save(); g.rotate(-.12); K.shape(g, [[-420, -340], [-460, -440], [-250, -590], [120, -630], [430, -520], [470, -420], [380, -360], [0, -400]], { fill: D.hatCol || '#1e1b22', lw, tension: .5 });
    if (D.feather) K.shape(g, [[-100, -560], [-420, -780], [-640, -800], [-520, -690], [-160, -520]], { fill: D.feather, lw: lw * .8, tension: .6 }); g.restore(); }
  if (D.hat === 'coif' || D.hat === 'hood' || D.hat === 'physcap') K.shape(g, [[-330, 300], [-360, -150], [-270, -470], [-40, -600], [220, -530], [330, -340], [280, -300], [190, -440], [-20, -480], [-200, -380], [-260, -150], [-240, 250]], { fill: D.hat === 'coif' ? '#efe6d2' : D.hat === 'physcap' ? '#1d1a20' : D.hatCol, lw, tension: .4 });
  if (D.hat === 'physcap') K.shape(g, [[-330, -420], [-300, -680], [40, -740], [330, -620], [320, -440]], { fill: '#25212a', lw, tension: .45 });
  if (D.hat === 'gable' || D.hairStyle === 'gable') {
    // English gable hood seen from the side: dark hood over the crown and back, its stiff front edge running down behind the eye
    K.shape(g, [[255, -330], [318, -300], [300, -360], [240, -420]], { fill: D.hair, lw: lw * .6, tension: .4 });
    const E = [[150, -640], [300, -430], [200, -360], [120, -120], [115, 120], [140, 360]];
    K.shape(g, [[-470, 640], [-470, -150], [-360, -560], [-80, -780], ...E, [60, 640]], { fill: '#1e1a22', lw, tension: .35, inner: g2 => { g2.strokeStyle = K.rgba('#5a5068', .5); g2.lineWidth = lw * .5; for (const x of [-300, -150, 0]) { g2.beginPath(); g2.moveTo(x, -500); g2.lineTo(x * 1.1, 640); g2.stroke(); } } });
    K.line(g, E, lw * 1.5, '#c99a3e', 1, true);
    K.line(g, E.map(([x, y]) => [x + 18, y + 6]), lw * .8, '#efe6d2', 1, true);
  }
  if (D.hat === 'straw') K.shape(g, [[-560, -330], [600, -330], [380, -420], [260, -610], [-280, -610], [-380, -420]], { fill: '#cfae63', lw, tension: .4 });
  require('./ww1').hatProfile(g, D, lw);
  for (const d of (e.sweat || [])) PT.drop(g, { ...d, x: 150 + d.x * .3 }, lw);
  g.restore();
}

// ---------------------------------------------------------------- back of the head
function back(g, D, x, y, s, e, lw) {
  g.save(); g.translate(x, y); g.rotate(e.roll || 0); g.scale(s, s);
  K.ellipse(g, 0, 20, 340, 500, { fill: K.cmix(D.skin, D.skinSh, .4), lw });
  for (const sd of [-1, 1]) K.ellipse(g, sd * 345, 30, 55, 110, { fill: K.cmix(D.skin, D.skinSh, .25), lw }); // ears
  const hc = D.hat === 'coif' ? '#efe6d2' : D.hat === 'physcap' ? '#1d1a20' : D.hat === 'hood' ? D.hatCol : (D.hat === 'gable' || D.hairStyle === 'gable') ? '#1e1a22' : D.hair;
  const long = D.hairStyle === 'bob' || D.hat === 'hood' || D.hat === 'gable' || D.hairStyle === 'gable';
  const gab = D.hat === 'gable' || D.hairStyle === 'gable';
  K.shape(g, [[gab ? -430 : -380, gab ? 660 : long ? 320 : 230], [-400, -260], [-240, -540], [0, -600], [240, -540], [400, -260], [gab ? 430 : 380, gab ? 660 : long ? 320 : 230], [0, gab ? 700 : long ? 380 : 330]], { fill: hc, lw, tension: .4, inner: g2 => { g2.strokeStyle = K.rgba(INK, .25); g2.lineWidth = lw * .5; for (let i = -4; i <= 4; i++) { g2.beginPath(); g2.moveTo(i * 30, -580); g2.quadraticCurveTo(i * 90, -100, i * 80, 340); g2.stroke(); } } });
  if (D.hat === 'flatcap') K.shape(g, [[-480, -360], [-500, -460], [-280, -620], [100, -650], [420, -580], [510, -440], [440, -350]], { fill: D.hatCol || '#1e1b22', lw, tension: .5 });
  if (require('./ww1').isWW1(D.hat)) require('./ww1').hatBackView(g, D, lw);
  g.restore();
}

module.exports = { head, expr, life };
