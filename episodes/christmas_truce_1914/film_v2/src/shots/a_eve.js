// 0.00 - 16.36  CHRISTMAS EVE, 1914: the cold trench, Tom and the photo from home, Karl lights a candle on a tiny tree,
// candles spread along the German line on the bells, the Germans sing, the British hear it and sing back.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PS = require('../person');
const PT = require('../portrait');
const Wd = require('../world');
const PO = require('../post');
const CAST = require('../cast');
const FR = require('../front');
const L = require('./_lib');
const AC = require('../act');
const D = require('../deco');
const { INK } = K;
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, hash, BEAT, EV, HIT, lastEvent } = C;
const { TOM, KARL, SARGE, HANS } = { TOM: CAST.tom, KARL: CAST.karl, SARGE: CAST.sarge, HANS: CAST.hans };

// ---------------------------------------------------------------- shared: a parapet seen from the front (from no man's land)
// men stand behind it; their waists are hidden by the sandbags drawn over them
function parapetFront(g, t, o) {
  const mood = o.mood || 'night', top = o.top ?? 1180;
  const P = FR.pal(mood);
  FR.sky(g, mood, o.hy ?? 900, t, { moon: o.moon, clouds: o.clouds });
  FR.horizon(g, o.hy ?? 900, mood, { t, seed: o.seed || 12, shift: o.shift || 0, churchX: o.churchX ?? 760, farmX: o.farmX ?? 160 });
  E.fog(g, (o.hy ?? 900) - 40, 140, t, { col: P.haze, a: .3, speed: 6 });
  // the parados (rear wall) of their trench, dim, behind them
  g.save(); g.globalAlpha = .95;
  FR.parapet(g, -120, W + 120, (o.hy ?? 900) + 120, 90, mood, 3, { col: K.cmix(P.bag, P.far, .45) });
  g.restore();
  const germ = o.side === 'germ';
  // a second rank of men behind (smaller, softer), every one doing something: singing, listening, an arm on a shoulder
  if (o.crowd !== false) PO.blurred(g, 1.5, g2 => { const xs = o.crowdX || [40, 250, 470, 640, 830, 1040];
    xs.forEach((x, i) => { const ch = germ ? CAST.germ(20 + i) : CAST.brit(20 + i); const gs = o.crowdGest || (i % 3 === 0 ? ['sing', 'listen'] : i % 3 === 1 ? ['listen', 'shoulder'] : ['sing', 'warmHands']);
      L.fig(g2, ch, AC.extra(ch, gs, { seed: 50 + i + (germ ? 9 : 0), yaw: (i % 2 ? -.25 : .25), every: 2.6 }), x, top + 400 + (i % 2) * 24, 1.45, t); }); });
  if (o.behind) o.behind(g, top);
  if (o.men) o.men(g, top);
  // the parapet in front of them, dressed for Christmas
  FR.parapet(g, -150, W + 150, top + 260, 240, mood, o.lw ?? 4.6, { col: o.bagCol || (germ ? K.cmix(P.bag, '#8a8f7a', .3) : P.bag), dip: o.dip });
  if (o.deco !== false) {
    D.garland(g, -60, top + 30, 560, top + 40, 40, 1.6, t, { seed: 3 }); D.garland(g, 560, top + 40, W + 60, top + 26, 46, 1.6, t, { seed: 5 });
    if (germ) D.lanternString(g, -40, top - 760, W + 40, top - 720, 120, 1.35, t, { n: 7, seed: 1 });
    D.sign(g, o.signX ?? (germ ? 250 : 820), top + 30, 390, germ ? 'FROHE WEIHNACHTEN' : 'MERRY XMAS', 1, { rot: germ ? -.04 : .05, font: germ ? 'Cinzel' : 'Cinzel' });
  }
  if (o.front) o.front(g, top);
  // the no man's land slope in front: drifts, dead grass, a stake and a strand of wire close to the lens (soft)
  K.shape(g, [[-100, top + 250], [W + 100, top + 250], [W + 100, H + 50], [-100, H + 50]], { fill: K.cmix(P.snow, P.snowSh, .35), lw: 0, smooth: false });
  for (const [x, sd] of [[120, 1], [400, 2], [690, 3], [930, 4]]) D.tufts(g, x, top + 300 + (sd % 2) * 30, 1.8, mood, sd + 20, { t });
  if (o.wire !== false) D.fgBank(g, mood, top + 400, t, { blur: 5, seed: (o.seed || 2), stakeX: germ ? 120 : 930 });
}

// ---------------------------------------------------------------- 01  0.00  frame 0: a slow dolly along the British trench on Christmas Eve.
// One-point perspective, the walls lead the eye to a glowing dugout. Men warm their hands at a brazier, smoke, talk
// quietly, a sentry watches; a little tree decorated with what they had; Tom in the foreground, breath in the cold.
const s01 = { id: 'trench_night', t0: 0, mood: 'night',
  draw(g, t, lt) {
    const u = ease.io(clamp(lt / 1.82));
    const V = new Wd.View({ cx: lerp(-60, -25, u), cy: 150, cz: lerp(0, 60, u), f: 1050, hy: 1130 });
    const it = [];
    const A_ = L.actor;
    const ex = (ch, gest, o) => AC.extra(ch, gest, o);
    // props in the trench (world items)
    const prop = (z, fn) => it.push({ z, draw: (g2, V2) => fn(g2, V2) });
    prop(2300, (g2, V2) => { const [x, y, s2] = V2.p(-150, 0, 2300); D.crate(g2, x, y, 120 * s2, 80 * s2, V2.lw(s2) * .6, { label: 'BULLY BEEF' }); });
    prop(1200, (g2, V2) => { const [x, y, s2] = V2.p(30, 0, 1200); FR.brazier(g2, x, y, s2 * 1.05, V2.lw(s2), t, 2); });
    prop(1460, (g2, V2) => { const [x, y, s2] = V2.p(205, 0, 1460); D.ladder(g2, x, y, 430 * s2, s2, V2.lw(s2) * .7, -.08); });
    prop(1420, (g2, V2) => { const [x, y, s2] = V2.p(-160, 0, 1420); D.crate(g2, x - 70 * s2, y, 130 * s2, 90 * s2, V2.lw(s2) * .7, { label: 'SOUTH STAFFS' }); D.messTin(g2, x, y - 92 * s2, s2, V2.lw(s2) * .6, t); D.parcel(g2, x - 30 * s2, y - 92 * s2, 50 * s2, 36 * s2, V2.lw(s2) * .5, .08); });
    prop(760, (g2, V2) => { const [x, y, s2] = V2.p(200, 330, 760); K.line(g2, [[x, y - 40 * s2], [x - 60 * s2, y - 40 * s2]], V2.lw(s2) * .8, INK, 1, false); FR.lantern(g2, x - 60 * s2, y + 60 * s2, s2 * 1.05, V2.lw(s2) * .7, t, 3); });
    prop(1700, (g2, V2) => { const [x, y, s2] = V2.p(225, 380, 1700); FR.xmasTree(g2, x, y, 150 * s2, V2.lw(s2) * .5, t, { lit: 0, star: true, seed: 3 }); });
    prop(660, (g2, V2) => { const [x, y, s2] = V2.p(-130, 0, 660); D.bucket(g2, x, y, s2, V2.lw(s2) * .7); });
    // garland along the parados and a second one sagging over the fire-bay
    prop(5000, (g2, V2) => { const a0 = V2.p(-228, 285, 2400), a1 = V2.p(-228, 285, 1500), a2 = V2.p(-228, 285, 900), a3 = V2.p(-228, 285, 560);
      D.garland(g2, a0[0], a0[1], a1[0], a1[1], 14 * a1[2], a1[2] * .9, t, { seed: 1 }); D.garland(g2, a1[0], a1[1], a2[0], a2[1], 22 * a2[2], a2[2] * 1.1, t, { seed: 2 }); D.garland(g2, a2[0], a2[1], a3[0], a3[1], 30 * a3[2], a3[2] * 1.3, t, { seed: 3 });
      const b0 = V2.p(228, 300, 2100), b1 = V2.p(228, 300, 1250); D.garland(g2, b0[0], b0[1], b1[0], b1[1], 20 * b1[2], b1[2], t, { seed: 4, every: 5 }); });
    // men: brazier pair, the smoker, the sentry, two talking far down, the sleeper on the firestep
    it.push(A_(SARGE, -95, 1190, ex(SARGE, ['warmHands', 'talk', 'warmHands'], { seed: 31, yaw: 1.05, every: 1.6 }), t));
    it.push(A_(CAST.brit(2), 150, 1240, ex(CAST.brit(2), ['warmHands', 'listen'], { seed: 32, yaw: -1.1, every: 2.1 }), t));
    it.push(A_(CAST.brit(5), -150, 1580, ex(CAST.brit(5), 'smoke', { seed: 33, yaw: .5 }), t));
    it.push(A_(CAST.brit(6), 160, 1900, ex(CAST.brit(6), 'watch', { seed: 34, yaw: 2.1, arg: [.4, -.3] }), t, { yOff: 40 }));
    it.push(A_(CAST.brit(8), -120, 2150, ex(CAST.brit(8), 'talk', { seed: 35, yaw: .9 }), t));
    it.push(A_(CAST.brit(9), -10, 2220, ex(CAST.brit(9), ['listen', 'laugh'], { seed: 36, yaw: -.9, every: 1.4 }), t));
    it.push(A_(CAST.brit(3), -165, 860, ex(CAST.brit(3), 'hug', { seed: 37, yaw: .45, over: tt => ({ face: { eyes: 'closed', mouth: 'closed', brow: 'worry' }, head: { pitch: .25, roll: .12, yaw: -.1 } }) }), t));
    // Tom, foreground: blowing into his hands, then lifting his eyes to the sky (to the snow) on the narration's "1914"
    const look = ease.io(clamp((lt - .95) / .6));
    it.push(A_(TOM, 95, 470, AC.extra(TOM, 'warmHands', { seed: 1, yaw: -.32, over: tt => ({ head: { pitch: lerp(.12, -.32, look), yaw: lerp(-.05, -.2, look), roll: .04 }, shrug: 6,
      arms: { l: { hand: [lerp(12, 34, look), lerp(150, 104, look), lerp(70, 60, look)] }, r: { hand: [lerp(-8, -28, look), lerp(146, 100, look), lerp(72, 62, look)] } },
      face: { eyes: 'open', mouth: 'closed', brow: 'worry', look: [lerp(.1, -.25, look), lerp(.25, -.55, look)] } }) }), t));
    D.trenchRun(g, V, { mood: 'night', t, moon: [380, 250, 52], zEnd: 2700, top: 420, items: it });
    // foreground, close to the lens: a heap of sandbags and a crate with a candle stub (soft focus)
    PO.blurred(g, 7, g2 => { for (let r2 = 0; r2 < 4; r2++) for (let k = 0; k < 3; k++) FR.sandbag(g2, -140 + k * 170 - r2 * 30, H + 40 - r2 * 70, 168, 72, '#7a705e', 6, r2 === 3 ? '#aeb9d6' : null, k * 7 + r2);
      D.crate(g2, 820, H + 20, 300, 200, 7, { label: 'MAIL' }); D.parcel(g2, 900, H - 180, 130, 90, 6, -.1); FR.candle(g2, 1020, H - 180, 60, 5, t, 4); });
    for (const [x, z, sd] of [[95, 470, 1], [-95, 1190, 4], [150, 1240, 6]]) { const [sx, sy, s2] = V.p(x, 0, z); FR.breath(g, sx - 6 * s2, sy - 400 * s2, s2 * .9, t, sd, -1, { a: .5 }); }
    // brazier sparks rising
    { const [bx, by, bs] = V.p(30, 0, 1200); for (let i = 0; i < 8; i++) { const uu = ((t * .7 + i / 8) % 1); K.ellipse(g, bx + Math.sin(uu * 7 + i * 3) * 30 * bs, by - (95 + uu * 300) * bs, 2.4, 2.4, { fill: '#ffc070', lw: 0, alpha: 1 - uu }); } }
    FR.snow(g, t, { n: 170, seed: 3, wind: 40, size: 1.15 });
  },
  grade: () => ({ mood: 'night', lights: 1.15 }),
};
const soft = PT.soft;

// ---------------------------------------------------------------- 02  1.82  Tom and Sarge at the parapet in profile, looking out; a star shell
// floats down and lights their faces, the field beyond; it dies on "stopped" -- darkness, snow, silence.
const s02 = { id: 'ots_nml', t0: b(1), mood: 'night',
  draw(g, t, lt) {
    const fl = clamp(1 - (t - 2.42) / .55), fy = lerp(300, 520, lt / 1.82), fx = 820 - 40 * lt;
    const V = new Wd.View({ cx: lerp(200, 120, lt / 1.82), cy: 190, cz: 0, f: 1200, hy: 1010 });
    L.nml(g, t, V, { mood: 'night', moon: [210, 300, 40], trees: L.treeRow(9, -2600, 2600, () => 0, 4), craters: 12, stumps: 6, starA: .8, zFar: 4600 });
    if (fl > 0) { K.glow(g, fx, fy, 380, '#f4f0d8', .3 * fl, 'lighter'); K.ellipse(g, fx, fy, 9, 9, { fill: '#fffbe8', lw: 0, alpha: fl });
      K.line(g, [[fx, fy - 8], [fx + 6, fy - 70]], 2, '#e8e4d0', .6 * fl); K.shape(g, [[fx - 26, fy - 70], [fx + 38, fy - 70], [fx + 6, fy - 96]], { fill: '#e8e4d0', lw: 2, alpha: .6 * fl, tension: .5 });
      E.addLight(g, fx, fy, 1500, '#e8ecff', .7 * fl); D.rays(g, fx, fy, t, { n: 7, len: 1300, a: .07 * fl, col: '#eef0ff', spread: 1.3 }); }
    // the parapet: sandbags at the right, the men's bodies hidden below its line
    const lift = lt < .15 ? 0 : 0;
    const face = (k) => ({ eyes: 'open', mouth: 'closed', brow: 'worry', look: [.6, -.12 + .04 * k] });
    L.fig(g, SARGE, AC.extra(SARGE, 'watch', { seed: 2, yaw: Math.PI / 2 - .15, arg: [.5, -.1], over: tt => ({ face: face(0), head: { pitch: -.04, yaw: 0, roll: 0 } }) }), 170, 2350, 3.0, t);
    L.fig(g, TOM, AC.extra(TOM, 'watch', { seed: 1, yaw: Math.PI / 2 - .3, arg: [.6, -.1], over: tt => ({ face: { ...face(1), eyes: fl > .3 ? 'wide' : 'open', mouth: lt > 1.1 ? 'o' : 'closed' }, head: { pitch: -.08 + .05 * ease.io(clamp((lt - .9) / .5)), yaw: 0, roll: 0 } }) }), 470, 2500, 3.55, t);
    PO.blurred(g, 3, g2 => { g2.save(); g2.scale(2.4, 2.4); FR.parapet(g2, -60, W / 2.4 + 60, (H + 60) / 2.4, 560 / 2.4, 'night', 3.4, { col: '#7e7666' }); g2.restore(); D.icicles(g2, -100, W + 100, H + 60 - 560 + 14, 2.6, 4); });
    D.shadeBottom(g, 1420, .88);
    D.garland(g, -40, 1390, 620, 1370, 50, 2.2, t, { seed: 9 }); FR.candle(g, 800, 1390, 80, 5, t, 6, { a: 1 - .6 * fl }); D.messTin(g, 960, 1400, 2, 5, t);
    // their faces in the white light, then the moon only
    E.addLight(g, 560, 1010, 520, '#dfe6ff', .55 * fl + .12);
    FR.breath(g, 640, 1020, 1.8, t, 3, 1, { a: .5 }); FR.breath(g, 300, 1140, 1.4, t, 8, 1, { a: .45 });
    FR.snow(g, t, { n: 160, seed: 4, wind: 30, size: 1.1 });
  },
  grade: () => ({ mood: 'night', lights: 1.2 }),
};

// ---------------------------------------------------------------- 03  3.64  DROP: Tom's face (title). He looks down at something in his hands.
function tomCU(g, t, ex, o = {}) {
  L.bgBlur(g, 16, g2 => L.trenchBack(g2, t, { mood: 'night', wallTop: 520, floor: 1500, moon: [860, 230, 60],
    deco: (g3) => { FR.lantern(g3, 300, 900, 1.6, 5, t, 3); FR.brazier(g3, 900, 1500, 1.2, 4, t, 2); } }));
  const s = o.s ?? .66, x = o.x ?? W / 2, y = o.y ?? 860;
  PT.portrait(g, TOM.D, x, y, s, { light: -1, ...ex });
  FR.breath(g, x + 10, y + 330 * s, s * 2.6, t, 7, -1, { a: .45, per: 2.9 });
}
const s03 = { id: 'tom_cu', t0: b(2), mood: 'night',
  draw(g, t, lt) {
    const push = 1 + .05 * ease.io(clamp(lt / 1.8)) + .03 * C.decay(lt, 6);
    g.save(); g.translate(W / 2, 900); g.scale(push, push); g.translate(-W / 2, -900);
    const down = ease.io(clamp((lt - .55) / .5));
    tomCU(g, t, { gaze: [lerp(.35, -.1, down), lerp(-.05, .45, down)], lid: lerp(.95, 1.12, down), browIn: .55 + .2 * down, open: 0, wide: .1, flush: .25,
      blink: lt > 1.2 && lt < 1.33 ? Math.sin(Math.PI * (lt - 1.2) / .13) : 0, yaw: -.08, roll: .03 * down, small: false }, { y: 800 + 20 * down });
    g.restore();
    FR.snow(g, t, { n: 120, seed: 6, wind: 24, size: 1.3 });
  },
  grade: () => ({ mood: 'night', lights: 1.1 }),
  flash: (t, lt) => .5 * C.decay(lt, 9),
};

// ---------------------------------------------------------------- 04  5.45  insert: the photograph from home in his cold hands; his thumb strokes it
const s04 = { id: 'photo_insert', t0: b(3), mood: 'candle',
  draw(g, t, lt) {
    L.bgBlur(g, 22, g2 => { g2.fillStyle = '#3a3226'; g2.fillRect(0, 0, W, H); FR.lantern(g2, 860, 520, 2.4, 6, t, 3); PT.portrait(g2, TOM.D, 520, 360, .5, { gaze: [0, .5], lid: 1.1 }); });
    const rise = ease.o3(clamp(lt / .5)), u = lt / 1.82;
    const px = 540 + 10 * Math.sin(t * .9), py = lerp(1000, 820, rise) - 20 * u, rot = -.06 + .02 * Math.sin(t * .7);
    FR.photo(g, px, py, 1.55, rot, 'tom', 5);
    const st = Math.sin(t * 2.6) * .5 + .5;
    const hand = { skin: '#e9b892', cuffCol: '#5c4d31', sleeve: '#6e5e3e', plainCuff: true };
    PT.handCU(g, px - 215, py + 440, 1.05, Math.PI + .25, { curl: [.15, .35, .45, .5, .55], ...hand });
    PT.handCU(g, px + 215, py + 440 - 12 * st, 1.05, Math.PI - .25 - .06 * st, { curl: [.1 + .2 * st, .35, .45, .5, .55], mirror: true, ...hand });
    // candle-glow on the photo, snow drifting through the light
    E.addLight(g, 860, 520, 900, '#ffb35a', .45);
    FR.snow(g, t, { n: 70, seed: 8, wind: 18, size: 1.4, a: .7 });
  },
  grade: () => ({ mood: 'candle', lights: 1 }),
};

// ---------------------------------------------------------------- 05  7.27  the German trench: Karl strikes a match on the violins and lights a candle on a tiny tree
const s05 = { id: 'karl_candle', t0: b(4), mood: 'night',
  draw(g, t, lt) {
    const strike = b(4) + .18, light1 = b(4, 4), light2 = b(4, 8), light3 = b(4, 12);
    L.bgBlur(g, 14, g2 => L.trenchBack(g2, t, { mood: 'night', side: 'germ', wallTop: 560, floor: 1450, moon: [200, 260, 50] }));
    const push = 1 + .04 * ease.io(clamp(lt / 1.8));
    g.save(); g.translate(W / 2, 1100); g.scale(push, push); g.translate(-W / 2, -1100);
    // Karl, three-quarter, looking down at the tree in his hands' reach
    const matchLit = t > strike;
    const glowK = matchLit ? 1 : 0;
    const TX = 330, TY = 1250, TH = 720, CW = 2.8;   // the little tree on the parapet, big in the foreground
    const cand = i => { const cs = [[-.3, .16], [.3, .17], [-.22, .36], [.24, .37], [-.14, .56], [.15, .57], [0, .82]]; return [TX + cs[i][0] * TH, TY - TH * cs[i][1] - 11 * CW]; };
    const lit = t < light1 ? 0 : t < light2 ? 1 / 7 : t < light3 ? 2 / 7 : clamp(3 / 7 + (t - light3) / .6 * 4 / 7, 0, 1);
    PT.portrait(g, KARL.D, 790, 660, .5, { yaw: -.38, gaze: [-.6, .55], lid: 1.0, browIn: .25, browOut: .2, open: 0, light: 1, flush: .25 + .2 * lit,
      blink: lt > 1.3 && lt < 1.42 ? Math.sin(Math.PI * (lt - 1.3) / .12) : 0, teeth: lit > .5 ? .25 : 0 });
    FR.breath(g, 690, 830, 1.3, t, 9, -1, { a: .4 });
    E.addLight(g, 700, 700, 500, '#ffb35a', .25 + .45 * lit);
    // sandbags only along the bottom, the little tree standing on them
    g.save(); g.scale(1.6, 1.6); FR.parapet(g, -100, W / 1.6 + 100, (H + 40) / 1.6, 700 / 1.6, 'night', 4, { col: K.cmix(FR.pal('night').bag, '#8a8f7a', .3) }); g.restore();
    D.shadeBottom(g, 1300, .8);
    D.garland(g, -40, 1250, W + 40, 1262, 46, 2.4, t, { seed: 6 });
    FR.xmasTree(g, TX, TY, TH, 6, t, { lit, star: true, order: [1, 0, 3, 2, 5, 4, 6], fs: 13, cw: CW });
    // the match: struck at the bottom right, carried to the candles one by one
    const seq = [[1, strike], [3, light1], [5, light2]];
    let si = 0; for (let i = 0; i < seq.length; i++) if (t >= seq[i][1]) si = i;
    const [ci, segT] = seq[si], prevC = si ? cand(seq[si - 1][0]) : [930, 1500];
    const mv = ease.io(clamp((t - segT) / .24)), tg = cand(ci);
    let mx = lerp(prevC[0], tg[0], mv) + 16, my = lerp(prevC[1], tg[1], mv) - 6;
    if (t < strike + .05) { mx = 930 - 90 * ease.o(clamp((t - b(4)) / .18)); my = 1500 - 60 * ease.o(clamp((t - b(4)) / .18)); }
    if (t > light3 + .3) { const away = ease.io(clamp((t - light3 - .3) / .5)); mx = lerp(mx, 1000, away); my = lerp(my, 1500, away); }
    K.line(g, [[mx, my], [mx + 46, my + 34]], 5, '#e8d4a8', 1, false);
    PT.handCU(g, mx + 104, my + 60, .9, Math.PI / 2 + .62, { mirror: true, curl: [.35, .55, .9, .95, .95], spread: .02, skin: '#f0c8a6', cuffCol: '#4f5547', sleeve: '#6d7363', plainCuff: true });
    if (matchLit && t < light3 + .8) { const flare = 1 + 2.2 * C.decay(t - strike, 9); FR.flame(g, mx - 2, my + 2, 8 * flare, t, 5); }
    g.restore();
    FR.snow(g, t, { n: 110, seed: 9, wind: 20 });
  },
  grade: () => ({ mood: 'night', lights: 1.2 }),
};

// ---------------------------------------------------------------- 06  9.09  E-major magic bar: candle-lit trees appear along the whole German line, one per bell note
const lightTimes = (t0, t1) => [...EV.bell_note, ...(EV.melody_note || [])].filter(x => x >= t0 && x < t1).sort((a, c) => a - c);
const s06 = { id: 'line_lights', t0: b(5), mood: 'night',
  draw(g, t, lt) {
    const LT = lightTimes(b(5), b(6) - .1);
    const V = new Wd.View({ cx: lerp(160, -60, ease.io(lt / 1.82)), cy: 160, cz: lerp(0, 260, ease.io(lt / 1.82)), f: 1250, hy: 830 });
    const order = [5, 2, 8, 0, 6, 3, 9, 1, 7, 4, 10];
    L.nml(g, t, V, { mood: 'night', moon: [880, 260, 46], zFar: 4800, trees: L.treeRow(11, -3200, 3200, (tt, i) => { const k = order.indexOf(i); const at = LT[Math.min(LT.length - 1, Math.floor(k * LT.length / 11))] ?? b(5); return clamp((tt - at + HIT) / .12); }, 4),
      lanterns: [{ x: -1500, y: 140 }, { x: 900, y: 150 }], craters: 12, stumps: 5 });
    // Tom and Sarge at the bottom of frame, three-quarter from behind, the line of lights reflected on their faces
    const k = clamp(LT.filter(x => x <= t).length / Math.max(1, LT.length));
    L.fig(g, SARGE, t2 => R.merge(R.idle(t2, { B: SARGE.B, seed: 2 }), { yaw: Math.PI - .55, head: { pitch: -.05, yaw: -.15 }, face: { eyes: 'open', mouth: k > .5 ? 'smile' : 'closed', brow: 'raised' } }), 900, 2900, 3.3, t, { shadow: false });
    L.fig(g, TOM, t2 => R.merge(R.idle(t2, { B: TOM.B, seed: 1 }), { yaw: Math.PI + .6, head: { pitch: -.08, yaw: .15 }, face: { eyes: 'wide', mouth: 'o', brow: 'raised' } }), 230, 2860, 3.5, t, { shadow: false });
    PO.blurred(g, 4, g2 => { g2.save(); g2.scale(2.2, 2.2); FR.parapet(g2, -60, W / 2.2 + 60, (H + 120) / 2.2, 300 / 2.2, 'night', 3.4, { col: '#7e7666' }); g2.restore(); });
    D.shadeBottom(g, 1550, .6);
    E.addLight(g, 300, 1500, 500, '#ffb35a', .25 * k); E.addLight(g, 880, 1560, 500, '#ffb35a', .25 * k);
    FR.snow(g, t, { n: 130, seed: 10, wind: 22 });
  },
  grade: () => ({ mood: 'night', lights: 1.35 }),
};

// ---------------------------------------------------------------- 07  10.91  the Germans sing (Hans leads; Karl joins); the carol drifts as ink notes
const singFace = (t, seed, o = {}) => ({ eyes: o.eyes || 'half', mouth: Math.sin(t * 5.3 + seed) > -.3 ? 'o' : 'talk', brow: o.brow || 'raised', look: o.look || [0, -.25] });
const singer = (ch, seed, o = {}) => t => R.merge(R.idle(t, { B: ch.B, seed }), { yaw: o.yaw ?? 0, sway: 8 * Math.sin((t / (2 * BEAT)) * Math.PI), head: { pitch: -.12, roll: .06 * Math.sin((t / (2 * BEAT)) * Math.PI + seed), yaw: o.hy ?? 0 },
  arms: o.arms || { l: { swing: .1, out: .12, elbow: .5 }, r: { swing: .1, out: .12, elbow: .5 } }, face: singFace(t, seed, o.face), hands: o.hands || { l: 'relaxed', r: 'relaxed' } });
const s07 = { id: 'germans_sing', t0: b(6), mood: 'night',
  draw(g, t, lt) {
    const u = ease.io(clamp(lt / 1.82));
    g.save(); g.translate(W / 2, 1000); g.scale(1 + .05 * u, 1 + .05 * u); g.translate(-W / 2 - 30 * u, -1000);
    parapetFront(g, t, { mood: 'night', side: 'germ', top: 1130, hy: 820, moon: [190, 250, 52],
      men: (g2, top) => {
        L.fig(g2, CAST.germ(2), singer(CAST.germ(2), 3, { yaw: .2 }), 120, top + 700, 2.0, t);
        L.fig(g2, CAST.germ(5), singer(CAST.germ(5), 6, { yaw: -.15 }), 940, top + 690, 2.05, t);
        L.fig(g2, HANS, singer(HANS, 1, { yaw: .1, face: { eyes: 'closed', brow: 'raised' }, arms: { l: { swing: .1, out: .12, elbow: .5 }, r: { hand: [-6, 150, 40] } }, hands: { r: 'open' } }), 360, top + 760, 2.3, t);
        L.fig(g2, KARL, singer(KARL, 2, { yaw: -.2, face: { eyes: 'open', look: [-.4, -.2] } }), 700, top + 770, 2.3, t);
      },
      front: (g2, top) => { FR.xmasTree(g2, 540, top - 0, 300, 4.5, t, { lit: 1, star: true }); FR.candle(g2, 150, top + 20, 70, 4, t, 2); FR.candle(g2, 960, top + 26, 60, 4, t, 6); FR.lantern(g2, 820, top + 30, 1.1, 4.4, t, 4); } });
    g.restore();
    FR.notes(g, t, 380, 760, 1000, 160, { n: 7, seed: 4, t0: b(6) });
    FR.snow(g, t, { n: 110, seed: 11, wind: 20 });
  },
  grade: () => ({ mood: 'night', lights: 1.3 }),
};

// ---------------------------------------------------------------- 08  12.73  the British hear it: Sarge and Tom; surprise melts into a smile
const s08 = { id: 'brits_listen', t0: b(7), mood: 'night',
  draw(g, t, lt) {
    L.bgBlur(g, 14, g2 => L.trenchBack(g2, t, { mood: 'night', wallTop: 520, floor: 1420, moon: [880, 230, 56], deco: g3 => { FR.lantern(g3, 540, 860, 1.4, 4.6, t, 3); } }));
    FR.notes(g, t, -100, 520, 1100, 250, { n: 5, seed: 7, t0: b(7) - 1, a: .6, s: .8 });
    const turn = ease.io(clamp((lt - .15) / .35)), smile = ease.io(clamp((lt - .95) / .5));
    PT.portrait(g, SARGE.D, 300, 820, .42, { yaw: lerp(.1, .3, turn), gaze: [lerp(0, .6, turn), -.15], wide: lerp(.1, .75, turn) - .3 * smile, browIn: -.1, browOut: lerp(.1, .8, turn), open: lerp(0, .22, turn) * (1 - smile), teeth: smile * .6, light: 1 });
    PT.portrait(g, TOM.D, 760, 900, .48, { yaw: lerp(-.05, .25, turn), gaze: [lerp(-.2, .55, turn), -.1], wide: lerp(0, .5, turn) + .3 * smile, browOut: lerp(0, .6, turn), browIn: .2 * (1 - turn), open: .12 * turn * (1 - smile), light: 1, flush: .25,
      blink: lt > 1.45 && lt < 1.57 ? Math.sin(Math.PI * (lt - 1.45) / .12) : 0 });
    FR.breath(g, 330, 960, 1.2, t, 5, 1, { a: .4 }); FR.breath(g, 780, 1065, 1.3, t, 8, 1, { a: .4 });
    FR.snow(g, t, { n: 120, seed: 12, wind: 30 });
  },
  grade: () => ({ mood: 'night', lights: 1 }),
};

// ---------------------------------------------------------------- 09  14.55  the march drum: the British sing back (their notes fly the other way)
const s09 = { id: 'brits_sing', t0: b(8), mood: 'night',
  draw(g, t, lt) {
    const u = ease.io(clamp(lt / 1.82));
    g.save(); g.translate(W / 2, 1000); g.scale(1.04 - .04 * u, 1.04 - .04 * u); g.translate(-W / 2 + 30 * u, -1000);
    parapetFront(g, t, { mood: 'night', side: 'brit', top: 1140, hy: 840, moon: [880, 240, 50], churchX: 300, farmX: 820,
      men: (g2, top) => {
        L.fig(g2, CAST.brit(4), singer(CAST.brit(4), 4, { yaw: .25, face: { eyes: 'open' } }), 110, top + 700, 2.0, t);
        L.fig(g2, CAST.brit(7), singer(CAST.brit(7), 7, { yaw: -.2 }), 950, top + 690, 2.0, t);
        L.fig(g2, SARGE, singer(SARGE, 2, { yaw: .15, face: { eyes: 'closed', brow: 'raised' }, arms: { l: { swing: .35, out: .75, elbow: .35 }, r: { swing: .1, out: .15, elbow: .5 } }, hands: { l: 'open' } }), 370, top + 760, 2.3, t);
        L.fig(g2, TOM, singer(TOM, 5, { yaw: -.15, face: { eyes: 'open', look: [.3, -.25] } }), 710, top + 770, 2.35, t);
      },
      front: (g2, top) => { FR.candle(g2, 520, top + 10, 64, 4, t, 3); FR.lantern(g2, 220, top + 30, 1.05, 4.4, t, 7); K.ellipse(g2, 880, top + 16, 40, 12, { fill: '#8a8a82', lw: 4 }); } });
    g.restore();
    FR.notes(g, t, 700, 780, -60, 200, { n: 7, seed: 9, t0: b(8) });
    FR.snow(g, t, { n: 110, seed: 13, wind: 26 });
  },
  grade: () => ({ mood: 'night', lights: 1.3 }),
};

module.exports = [s01, s02, s03, s04, s05, s06, s07, s08, s09];
module.exports.parapetFront = parapetFront;
module.exports.singer = singer;
