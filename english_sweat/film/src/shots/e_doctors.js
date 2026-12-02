// 28.44 - 35.56  THE HELPLESS PHYSICIANS
//  Anne half-carries Thomas into a physician's house (door on the downbeat, steps on the kicks); uroscopy at the window,
//  pulse-taking, the herbal and the zodiac-man chart; giant shadows argue on the wall on the claps; the mortar pounds
//  on the kicks; a shrug on the G-major bell; the book's pages flip on the 16ths; blankets to keep him warm;
//  his eyelids grow heavy and close in the stop.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PS = require('../person');
const PT = require('../portrait');
const ST = require('../stage');
const CAST = require('../cast');
const SE = require('../sets');
const MK = require('../market');
const PO = require('../post');
const { makeChar } = require('../person');
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, hash, BEAT, BAR, S16, EV, HIT, lastEvent } = C;

const THW = makeChar({ ...CAST.thomas, name: 'thomasWet', top: '#57281a', sleeve: '#6a3420', legs: '#2c2632', hat: 'none', B: undefined, body: 'adult' });
const AN = CAST.anne, DO = CAST.docOld, DY = CAST.docYoung;
const kick = MK.kickHit;
const draw = (g, ch, x, y, s, P, t, o = {}) => PS.drawPerson(g, ch, P, { x, y, s, lw: 4.2, t, lagA: o.lagA, lagB: o.lagB, ...o });
function actorAt(g, ch, x, y, s, poseFn, t, o = {}) { PS.drawPerson(g, ch, poseFn(t), { x, y, s, lw: 4.2 * (o.lwk || 1), t, lagA: poseFn(t - .07), lagB: poseFn(t - .16), ...o }); }

// ---------------------------------------------------------------- the physician's chamber
function chamber(g, t, o = {}) {
  // back wall: limewashed plaster between oak studs
  g.fillStyle = '#e2d2ae'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) K.shape(g, [[i * 180 - 14, 0], [i * 180 + 14, 0], [i * 180 + 14, 1220], [i * 180 - 14, 1220]], { fill: '#5a3b26', lw: 4, smooth: false });
  K.shape(g, [[0, 200], [W, 200], [W, 230], [0, 230]], { fill: '#5a3b26', lw: 4, smooth: false });
  // shadows of the physicians on the wall (drawn by the caller through o.shadows)
  if (o.shadows) { g.save(); g.globalAlpha = .52; o.shadows(g); g.restore(); }
  // leaded window, right
  const wx = 700, wy = 300, ww = 300, wh = 460;
  K.shape(g, [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]], { fill: '#f4ead0', lw: 7, smooth: false, inner: g2 => { g2.strokeStyle = 'rgba(70,60,50,.55)'; g2.lineWidth = 3; for (let i = -800; i < 800; i += 44) { g2.beginPath(); g2.moveTo(wx + i, wy); g2.lineTo(wx + i + 900, wy + 900); g2.stroke(); g2.beginPath(); g2.moveTo(wx + i + 900, wy); g2.lineTo(wx + i, wy + 900); g2.stroke(); } } });
  K.line(g, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 9, '#3a2418', 1, false);
  E.addLight(g, wx + ww / 2, wy + wh / 2, 560, '#fff2cc', .4);
  // zodiac-man chart (astrological medicine), left
  const cx = 140, cy = 300;
  K.shape(g, [[cx, cy], [cx + 290, cy], [cx + 290, cy + 400], [cx, cy + 400]], { fill: '#ecdcb6', lw: 5, smooth: false, inner: g2 => {
    g2.strokeStyle = 'rgba(90,50,30,.7)'; g2.lineWidth = 3; g2.beginPath(); g2.arc(cx + 145, cy + 70, 30, 0, TAU); g2.moveTo(cx + 145, cy + 100); g2.lineTo(cx + 145, cy + 250); g2.moveTo(cx + 85, cy + 140); g2.lineTo(cx + 205, cy + 140); g2.moveTo(cx + 145, cy + 250); g2.lineTo(cx + 105, cy + 360); g2.moveTo(cx + 145, cy + 250); g2.lineTo(cx + 185, cy + 360); g2.stroke();
    g2.font = '30px "IM FELL English"'; g2.fillStyle = '#7a2a1a'; const sg = ['♈', '♉', '♊', '♋', '♌', '♍'];
    for (let i = 0; i < 6; i++) { K.line(g2, [[cx + 145, cy + 60 + i * 55], [cx + (i % 2 ? 250 : 40), cy + 50 + i * 55]], 1.5, '#7a2a1a', .7, false); g2.fillText(sg[i], cx + (i % 2 ? 252 : 14), cy + 58 + i * 55); }
    g2.font = 'italic 26px "IM FELL English"'; g2.fillText('Homo Signorum', cx + 70, cy + 390);
  } });
  // shelves of jars and herbs, centre
  for (const sy of [820, 1000]) {
    K.shape(g, [[380, sy], [700, sy], [700, sy + 20], [380, sy + 20]], { fill: '#6b4428', lw: 4, smooth: false });
    for (let i = 0; i < 6; i++) { const jx = 400 + i * 50, jc = ['#3f6a8a', '#6e8a4a', '#a06a3a', '#7a3a5a', '#cfa860', '#4a6a6a'][i]; K.shape(g, [[jx, sy], [jx + 38, sy], [jx + 34, sy - 70 - (i % 3) * 14], [jx + 4, sy - 70 - (i % 3) * 14]], { fill: jc, lw: 3.5, smooth: false }); K.shape(g, [[jx + 2, sy - 70 - (i % 3) * 14], [jx + 36, sy - 70 - (i % 3) * 14], [jx + 32, sy - 84 - (i % 3) * 14], [jx + 6, sy - 84 - (i % 3) * 14]], { fill: '#d8c8a0', lw: 3, smooth: false }); }
  }
  // drying herbs from the beam, swinging gently
  for (let i = 0; i < 6; i++) { const hx = 90 + i * 170, sw = Math.sin(t * 1.4 + i) * 6; K.line(g, [[hx, 230], [hx + sw, 300]], 3, '#3a2418', 1, false); K.shape(g, [[hx + sw - 22, 300], [hx + sw + 22, 300], [hx + sw + 12, 380], [hx + sw, 400], [hx + sw - 12, 380]], { fill: ['#6e8a4a', '#8a7a3a', '#5a7a4a'][i % 3], lw: 3, tension: .5 }); }
  // floor: boards
  g.fillStyle = '#7a5434'; g.fillRect(0, 1220, W, H - 1220);
  for (let i = 0; i < 9; i++) K.line(g, [[0, 1220 + i * 80 + i * i * 6], [W, 1220 + i * 80 + i * i * 6]], 3, '#3a2418', .6, false);
  K.line(g, [[0, 1220], [W, 1220]], 6, '#3a2418', 1, false);
}
function bench(g, x, y, w, o = {}) {   // a low wooden bed: frame, legs, straw mattress, linen, bolster pillow at the head (right)
  const fr = '#6b4428';
  for (const lx of [x + 6, x + w - 40]) K.shape(g, [[lx, y + 40], [lx + 34, y + 40], [lx + 30, y + 250], [lx + 4, y + 250]], { fill: '#4e3220', lw: 5, smooth: false });
  K.shape(g, [[x + w - 30, y - 150], [x + w + 20, y - 150], [x + w + 20, y + 250], [x + w - 10, y + 250]], { fill: fr, lw: 5, smooth: false });   // headboard
  K.shape(g, [[x - 20, y + 20], [x + w + 20, y + 20], [x + w + 20, y + 70], [x - 20, y + 70]], { fill: fr, lw: 5, smooth: false, inner: g2 => { g2.strokeStyle = 'rgba(30,15,5,.4)'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(x - 20, y + 45); g2.lineTo(x + w + 20, y + 45); g2.stroke(); } });
  K.shape(g, [[x - 10, y - 30], [x + w + 10, y - 30], [x + w + 14, y + 24], [x - 14, y + 24]], { fill: '#d8c8a0', lw: 5, tension: .25, inner: g2 => PT.soft(g2, x + w / 2, y + 10, w * .6, 20, '#8a7a5a', .4) });
  K.shape(g, [[x + w - 190, y - 30], [x + w - 10, y - 40], [x + w + 6, y - 90], [x + w - 170, y - 100]], { fill: '#efe6d2', lw: 5, tension: .45 });   // bolster
}
function candle(g, x, y, t, s = 1) {
  K.shape(g, [[x - 14 * s, y], [x + 14 * s, y], [x + 14 * s, y + 110 * s], [x - 14 * s, y + 110 * s]], { fill: '#efe6d2', lw: 4, smooth: false });
  const fl = Math.sin(t * 13) * 3 + noise(t * 7) * 4;
  K.shape(g, [[x + fl * .3, y - 46 * s + fl], [x + 9 * s, y - 18 * s], [x, y - 4], [x - 9 * s, y - 18 * s]], { fill: '#f8c85a', lw: 2.5, tension: .55 });
  E.addLight(g, x, y - 20, 380 * s, '#f3a64a', .5);
}
function flask(g, x, y, s, o = {}) {   // the urine flask (matula)
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  K.shape(g, [[-14, -120], [14, -120], [14, -70], [48, -30], [52, 20], [30, 50], [-30, 50], [-52, 20], [-48, -30], [-14, -70]], { fill: 'rgba(230,240,235,.55)', lw: 4, tension: .5,
    inner: g2 => { g2.fillStyle = 'rgba(214,170,60,.75)'; g2.fillRect(-60, -10 + (o.slosh || 0) * 8, 120, 80); PT.soft(g2, -20, -40, 18, 50, '#ffffff', .7); } });
  g.restore();
}

// ---------------------------------------------------------------- 18a  the door: Anne brings him in (door on the downbeat, steps on the kicks)
const s18 = { id: 'doctor_door', t0: b(16),
  draw(g, t, lt) {
    chamber(g, t);
    const open = ease.back(clamp((t - b(16) + .1) / .3));
    // doorway on the left with bright street light beyond
    g.fillStyle = '#fff0cc'; g.fillRect(40, 520, 380, 700);
    E.addLight(g, 230, 900, 700, '#ffe2a8', .6 * open);
    // the two of them, silhouetted then lit as they step in
    const step = ease.io(clamp(lt / 1.6));
    const x0 = lerp(230, 420, step);
    const walk = ST.walker(THW.B, { stride: 50, t0: b(16), arm: .1, lean: .25, bob: 4 });
    actorAt(g, THW, x0, 1330, 1.55, tt => R.merge(walk(tt), { yaw: .45, head: { pitch: .35, roll: .1 }, arms: { r: { hand: [60, 140, 30] } }, face: { eyes: 'half', mouth: 'o', brow: 'worry', sweat: 1 } }), t);
    const walkA = ST.walker(AN.B, { stride: 50, t0: b(16), arm: .1, lean: .1 });
    actorAt(g, AN, x0 + 130, 1360, 1.55, tt => R.merge(walkA(tt), { yaw: .2, arms: { r: { hand: [-90, 150, 40] }, l: { hand: [-30, 110, 50] } }, head: { yaw: -.3 }, face: { eyes: 'wide', mouth: 'o', brow: 'worry' } }), t);
    // the door leaf swinging in
    const dw = 380 * Math.cos(open * 1.25);
    K.shape(g, [[40, 520], [40 + dw, 500], [40 + dw, 1240], [40, 1220]], { fill: '#6b4428', lw: 6, smooth: false, inner: g2 => { g2.strokeStyle = 'rgba(30,15,5,.5)'; g2.lineWidth = 4; for (let i = 1; i < 5; i++) { g2.beginPath(); g2.moveTo(40 + dw * i / 5, 500); g2.lineTo(40 + dw * i / 5, 1240); g2.stroke(); } } });
    // the old physician turns from his book on the first clap
    const turn = ease.back(clamp((t - b(16, 4)) / .2));
    actorAt(g, DO, 820, 1300, 1.45, tt => R.merge(R.idle(tt, { seed: 21 }), { yaw: lerp(.9, -.6, turn), head: { yaw: -.3 * turn, pitch: .05 }, arms: { r: { hand: [20, 120, 60] } }, face: { eyes: turn > .5 ? 'wide' : 'half', mouth: turn > .5 ? 'o' : 'closed', brow: 'raised' } }), t);
    candle(g, 980, 1080, t);
  },
  grade: () => ({ mood: 'candle' }), finish: () => ({ vig: .7 }),
};
// ---------------------------------------------------------------- 18b  on the table: pulse, uroscopy at the window
const s18b = { id: 'uroscopy', t0: b(16, 8),
  draw(g, t, lt) {
    chamber(g, t);
    bench(g, 160, 1000, 760);
    // Thomas lying on the table (the figure rotated about his feet)
    const breath = Math.sin(t * 5) * 3;
    g.save(); g.translate(150, 1000 - 52); g.rotate(Math.PI / 2);
    PS.drawPerson(g, THW, R.merge(R.idle(t, { seed: 3, shift: 0 }), { yaw: 0, bob: breath, arms: { l: { swing: .05, out: .05, elbow: .1 }, r: { swing: .3, out: .5, elbow: .2 } },
      head: { roll: 0, pitch: 0, yaw: .5 }, face: { eyes: 'half', mouth: 'o', brow: 'worry', sweat: 1 } }), { x: 0, y: 0, s: 1.15, lw: 4.2, t, shadow: false });
    g.restore();
    // the old physician takes his pulse, nodding on the kicks
    const k = kick(t, 8);
    actorAt(g, DO, 250, 1330, 1.45, tt => R.merge(R.idle(tt, { seed: 21 }), { yaw: .6, lean: .32 + .04 * kick(tt, 8), head: { pitch: .25 + .08 * kick(tt, 8), yaw: .2 },
      arms: { l: { hand: [10, 120, 150] }, r: { hand: [-30, 130, 140] } }, face: { eyes: 'narrow', mouth: 'frown', brow: 'worry', look: [.3, .5] } }), t);
    // the young physician holds the flask to the light (uroscopy), swirling it on the beats
    const sw = Math.sin(TAU * t / BEAT);
    actorAt(g, DY, 905, 1290, 1.4, tt => R.merge(R.idle(tt, { seed: 22 }), { yaw: -.5, head: { pitch: -.35, yaw: .25 },
      arms: { r: { hand: [70 + 8 * Math.sin(TAU * tt / BEAT), 230, 60] }, l: { swing: .2, out: .2, elbow: 1.3 } }, face: { eyes: 'narrow', mouth: 'flat', brow: 'raised', look: [.4, -.8] },
      prop: { z: 200, draw: (g2, J, pr, lw) => { const h = pr(J.wrr); flask(g2, h[0], h[1] - 30, .55, { rot: .15 * Math.sin(TAU * t / BEAT), slosh: Math.sin(TAU * t / BEAT * 2) }); } } }), t);
    candle(g, 120, 1060, t);
    // Anne at the head of the table, wringing her hands
    actorAt(g, AN, 1120, 1380, 1.4, tt => R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: -.9, arms: { l: { hand: [-14, 120, 50] }, r: { hand: [14, 118, 52] } }, hands: { l: 'grip', r: 'grip' },
      head: { yaw: -.3, pitch: .2 }, face: { eyes: 'open', mouth: 'frown', brow: 'worry' } }), t, { alpha: 1 });
  },
  grade: () => ({ mood: 'candle' }), finish: () => ({ vig: .72 }),
};
// ---------------------------------------------------------------- 19  the argument: giant shadows on the wall (claps), the mortar (kicks), the shrug (bell)
const s19 = { id: 'shadows', t0: b(17),
  draw(g, t, lt) {
    const shrug = ease.back(clamp((t - b(17, 12)) / .25));
    const argue = (ch, sd) => tt => {
      const cl = lastEvent(EV.clap, tt + HIT), hit = C.springHit(cl, 2.6, 5);
      const up = (Math.floor((tt + HIT) / (BEAT * 2)) + (sd > 0 ? 1 : 0)) % 2;
      const P = R.merge(R.idle(tt, { seed: sd > 0 ? 21 : 22 }), { yaw: sd * 1.0, lean: .12 * hit, head: { pitch: -.1 * hit, yaw: sd * .2 },
        arms: { r: { swing: up ? 2.3 + .4 * hit : .5, out: .3, elbow: up ? .3 : 1.1 }, l: { swing: .4 + .4 * hit, out: .4, elbow: 1.2 } }, hands: { r: up ? 'point' : 'open' },
        face: { eyes: 'narrow', mouth: up ? 'o' : 'frown', brow: 'angry' } });
      if (tt > b(17, 12)) { const s = ease.back(clamp((tt - b(17, 12)) / .25)); P.arms = { l: { swing: lerp(.4, .9, s), out: lerp(.4, 1.0, s), elbow: lerp(1.2, 1.4, s) }, r: { swing: lerp(.4, .9, s), out: lerp(.4, 1.0, s), elbow: lerp(1.2, 1.4, s) } }; P.hands = { l: 'open', r: 'open' }; P.face = { eyes: 'half', mouth: 'frown', brow: 'worry' }; P.head = { roll: .15 * s, pitch: .1 }; }
      return P;
    };
    chamber(g, t, { shadows: g2 => {
      // the shadows: the same two men, huge and exaggerated, cast by the candle
      g2.save(); g2.translate(30, 200);
      actorAt(g2, DO, 120, 1260, 2.1, argue(DO, 1), t, { sil: '#1a0f0a', shadow: false });
      actorAt(g2, DY, 960, 1260, 2.1, argue(DY, -1), t, { sil: '#1a0f0a', shadow: false });
      g2.restore();
    } });
    actorAt(g, DO, 330, 1500, 1.7, argue(DO, 1), t);
    actorAt(g, DY, 750, 1500, 1.7, argue(DY, -1), t);
    candle(g, 100, 1240, t, 1.2);
  },
  grade: () => ({ mood: 'candle' }), finish: () => ({ vig: .74 }),
};
// ---------------------------------------------------------------- 20  the climb: the herbal's pages flip on the 16ths; then blankets, a cool cloth
function book(g, t, lt, flipTo) {
  const n = Math.floor(Math.max(0, Math.min(lt, flipTo) + HIT) / S16);
  g.fillStyle = '#3a2418'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, 980); g.rotate(-.04);
  K.shape(g, [[-500, -560], [500, -560], [520, 560], [-520, 560]], { fill: '#5a2a1a', lw: 8, smooth: false });
  for (const sd of [-1, 1]) K.shape(g, [[0, -520], [sd * 470, -530], [sd * 480, 520], [0, 530]], { fill: '#efe1c0', lw: 5, smooth: false, inner: g2 => {
    g2.globalAlpha = .4; g2.drawImage(PO.paper(), -W / 2, -1000); g2.globalAlpha = 1;
    const k = n * 2 + (sd > 0 ? 1 : 0);
    g2.fillStyle = '#4a2214'; g2.font = '44px "IM FELL English SC"'; g2.textAlign = 'center';
    const titles = ['Of the Sweate', 'Herbes', 'Of Feveres', 'The Pulse', 'Of the Planets', 'Of Urines', 'Remedies', 'Of the Hart'];
    g2.fillText(titles[k % titles.length], sd * 240, -430);
    g2.strokeStyle = 'rgba(90,42,26,.75)'; g2.lineWidth = 3;
    for (let i = 0; i < 9; i++) { g2.beginPath(); g2.moveTo(sd * 60, 140 + i * 38); g2.lineTo(sd * 430, 140 + i * 38); g2.stroke(); }
    // an illustration per page: a herb, a zodiac man, a flask, a heart
    const ill = k % 4;
    g2.save(); g2.translate(sd * 240, -170);
    if (ill === 0) { K.line(g2, [[0, 220], [0, -120]], 5, '#4a6a3a', 1, false); for (let i = 0; i < 5; i++) K.shape(g2, [[0, 160 - i * 60], [sd * 90, 120 - i * 60], [sd * 30, 150 - i * 60]], { fill: '#6e8a4a', lw: 3, tension: .5 }); }
    else if (ill === 1) { K.ellipse(g2, 0, -100, 40, 40, { fill: null, lw: 4 }); K.line(g2, [[0, -60], [0, 120], [-60, 240]], 4, '#4a2214', 1, false); K.line(g2, [[0, 120], [60, 240]], 4, '#4a2214', 1, false); K.line(g2, [[-90, 0], [90, 0]], 4, '#4a2214', 1, false); }
    else if (ill === 2) flask(g2, 0, 120, 1.4);
    else require('./d_body').heart(g2, 0, 40, .45, t);
    g2.restore();
  } });
  // the flipping page
  const ph = ((Math.max(0, Math.min(lt, flipTo)) + HIT) % S16) / S16;
  if (lt < flipTo) { const x = lerp(470, -470, ease.io(ph)); K.shape(g, [[0, -520], [x, -530 - 30 * Math.sin(Math.PI * ph)], [x * 1.02, 520 + 20 * Math.sin(Math.PI * ph)], [0, 530]], { fill: '#e6d6b0', lw: 4, smooth: false }); }
  g.restore();
}
const s20 = { id: 'herbal', t0: b(18),
  draw(g, t, lt) {
    const flipTo = b(18, 8) - b(18);
    if (lt < flipTo + .25) {
      book(g, t, lt, flipTo);
      // the physician's finger lands on the page (big drum, half bar)
      const f = ease.back(clamp((lt - flipTo) / .15));
      if (f > 0) PT.handCU(g, 640, lerp(1900, 1250, f), 1.4, Math.PI + .1, { curl: [.6, .0, .8, .85, .9], sleeve: '#1f1c22', cuffCol: '#e8dcc0', skin: '#e4b08e' });
    } else {
      // blankets over him, Anne lays a cool cloth on his brow; physicians step back
      chamber(g, t);
      bench(g, 160, 1000, 760);
      g.save(); g.translate(150, 1000 - 52); g.rotate(Math.PI / 2);
      PS.drawPerson(g, THW, R.merge(R.idle(t, { seed: 3 }), { yaw: 0, head: { yaw: .5 }, face: { eyes: 'sleepy', mouth: 'closed', brow: 'worry', sweat: 1 } }), { x: 0, y: 0, s: 1.15, lw: 4.2, t, shadow: false });
      g.restore();
      const cover = ease.o(clamp((lt - flipTo - .25) / .4));
      K.shape(g, [[200, 1000], [lerp(200, 700, cover), 1000 - 20], [lerp(200, 720, cover), 910], [lerp(200, 690, cover), 850], [220, 860]], { fill: '#8a3a2a', lw: 5, tension: .4, alpha: 1, inner: g2 => { g2.strokeStyle = 'rgba(240,220,180,.5)'; g2.lineWidth = 6; for (let i = 0; i < 8; i++) { g2.beginPath(); g2.moveTo(230 + i * 70, 840); g2.lineTo(230 + i * 70, 1010); g2.stroke(); } } });
      actorAt(g, AN, 900, 1360, 1.4, tt => R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: -.9, lean: .35, arms: { l: { hand: [-60, 70, 170] } }, hands: { l: 'open' }, head: { pitch: .35, yaw: -.2 }, face: { eyes: 'open', mouth: 'frown', brow: 'worry' } }), t);
      actorAt(g, DO, 200, 1360, 1.4, tt => R.merge(R.idle(tt, { seed: 21 }), { yaw: .4, head: { pitch: .2 }, arms: { l: { hand: [10, 110, 50] }, r: { hand: [-10, 108, 52] } }, hands: { l: 'grip', r: 'grip' }, face: { eyes: 'half', mouth: 'frown', brow: 'worry' } }), t);
      candle(g, 120, 1060, t);
    }
  },
  grade: () => ({ mood: 'candle' }), finish: () => ({ vig: .72 }),
};
// ---------------------------------------------------------------- 21  his eyelids grow heavy; freeze in the stop (34.67), eyes close on the heartbeats
const s21 = { id: 'heavy_lids', t0: b(19),
  draw(g, t, lt) {
    const stop = b(19, 8);
    g.fillStyle = '#2a1a10'; g.fillRect(0, 0, W, H);
    // pillow + head, lying (portrait rotated), candlelight
    g.save(); g.translate(W / 2 + 40, 900); g.rotate(-.35);
    K.shape(g, [[-620, -300], [520, -360], [600, 360], [-560, 420]], { fill: '#e8dcc0', lw: 6, tension: .4, inner: g2 => PT.soft(g2, 200, 80, 400, 300, '#a08a6a', .5) });
    const nd = t < stop ? lt / (stop - b(19)) : 1;
    const hbs = EV.heartbeat.filter(h => h >= stop && h <= t + HIT).length;
    const lid = t < stop ? lerp(.8, .35, nd) + .25 * Math.max(0, Math.sin(lt * 3.5)) * (1 - nd) : Math.max(0, .35 - hbs * .06);
    PT.portrait(g, 'thomas', 0, 0, .95, { flush: .6, pale: .3, wet: .8, lid, browIn: .5, open: .15, gaze: [0, .2], sweat: [{ x: 230, y: -120, r: 22, trail: 60 }, { x: -170, y: 40, r: 16, trail: 30 }] });
    g.restore();
    E.addLight(g, 160, 1500, 900, '#f3a64a', .35);
    // in the stop: everything freezes, the frame closes in
    const st = clamp((t - stop) / .1);
    if (st > 0) { const vg = g.createRadialGradient(W / 2, 900, 250, W / 2, 900, 1000); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.75 * st})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  },
  grade: () => ({ mood: 'candle' }), finish: (t) => ({ vig: .75 }),
};

// camera: push in on each shot (DP staging: figures large in frame)
const zoom = (S, k0, k1, ax, ay) => ({ ...S, draw: (g, t, lt) => { const k = lerp(k0, k1, ease.io(clamp(lt / 1.8))); g.save(); g.translate(ax, ay); g.scale(k, k); g.translate(-ax, -ay); S.draw(g, t, lt); g.restore(); } });
module.exports = [zoom(s18, 1.32, 1.4, 540, 640), zoom(s18b, 1.38, 1.46, 560, 760), zoom(s19, 1.22, 1.3, 540, 820), zoom(s20, 1.3, 1.36, 560, 760), s21];
module.exports.chamber = chamber; module.exports.bench = bench; module.exports.candle = candle;
