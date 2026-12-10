// 49.09 - 66.20  FAREWELL: bread shared by a tiny tree at sunset; the men drift back; Karl's smile fades; a handshake
// becomes a hug; a Christmas card pressed into Tom's hand; they walk apart; Tom turns once; the card; the whole front at
// night, candles along both lines, snow -- the end card.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PT = require('../portrait');
const Wd = require('../world');
const PO = require('../post');
const CAST = require('../cast');
const FR = require('../front');
const L = require('./_lib');
const AC = require('../act');
const D = require('../deco');
const capOnSnowE = (g, x, y, s, lw) => require('./d_match').capOnSnow(g, x, y, s, 'feld', lw);
const { barT: b, clamp, lerp, ease, W, H, TAU, noise, hash, BEAT, EV, HIT } = C;
const TOM = CAST.tom, KARL = CAST.karl;
const KH = { skin: '#f0c8a6', cuffCol: '#3f4b3e', sleeve: '#6d7363', plainCuff: true }, TH = { skin: '#efc29e', cuffCol: '#5c4d31', sleeve: '#7a6845', plainCuff: true };
const sunsetBG = (g, t, o = {}) => L.bgBlur(g, o.blur ?? 16, g2 => { const V = new Wd.View({ cx: o.cx || 0, cy: 260, cz: 0, f: 1100, hy: o.hy ?? 880 }); L.nml(g2, t, V, { mood: o.mood || 'sunset', sun: o.sun || [540, 760, 70], zFar: 5000, craters: 5, stumps: 4, trees: L.treeRow(7, -2000, 2000, null, 2) }); });
function bread(g, x, y, s, rot, half) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  K.shape(g, [[-70, 0], [-60, -34], [0, -46], [60, -34], [70, 0], [0, 14]], { fill: '#c8904a', lw: 4 / s, tension: .55, inner: g2 => { PT.soft(g2, -10, -30, 40, 12, '#f0d0a0', .6); } });
  if (half) K.shape(g, [[66, 4], [72, -20], [66, -36], [60, -20]], { fill: '#f1e2c0', lw: 3 / s, tension: .5 });
  g.restore();
}

// ---------------------------------------------------------------- 28  49.09  sunset: Tom and Karl by a tiny tree; Karl breaks a loaf and hands Tom half
const s28 = { id: 'share_bread', t0: b(27), mood: 'sunset',
  draw(g, t, lt) {
    sunsetBG(g, t);
    const brk = b(27, 6), u = ease.io(clamp((t - brk) / .35)), give = ease.io(clamp((t - b(27, 10)) / .4));
    PT.portrait(g, TOM.D, 300, 820, .44, { yaw: .38, gaze: [.6, .25], wide: .5, open: .08, teeth: .4, light: 1, flush: .35, blink: lt > 1.1 && lt < 1.22 ? 1 : 0 });
    PT.portrait(g, KARL.D, 790, 780, .44, { yaw: -.38, gaze: [-.4, .45], wide: .5, open: .1, teeth: .5, light: -1, flush: .3 });
    // the little tree between them on an ammunition box, its candles lit
    K.shape(g, [[400, 1500], [680, 1500], [680, 1330], [400, 1330]], { fill: '#6a4a2e', lw: 5, smooth: false, inner: g2 => { K.line(g2, [[400, 1415], [680, 1415]], 3, K.INK, .5, false); g2.font = '700 26px Inter'; g2.fillStyle = 'rgba(30,20,10,.55)'; g2.fillText('.303 S.A.A.', 470, 1470); } });
    FR.xmasTree(g, 540, 1330, 330, 4.5, t, { lit: 1, star: true });
    // Karl's hands break the loaf; half travels to Tom
    const lx = lerp(800, 560, give);
    PT.handCU(g, 900, 1180, .85, Math.PI / 2 + .6, { curl: [.4, .6, .65, .7, .7], mirror: true, ...KH });
    bread(g, lerp(820, lx, 1) - 40 * u, 1060, 1.3, -.2 * u, u > .5);
    if (u > .5) { bread(g, 880 + 30 * u, 1080, 1.1, .3, true); }
    if (give > 0) PT.handCU(g, lerp(120, 320, give), 1180, .85, -Math.PI / 2 - .5, { curl: [.3, .55, .6, .65, .7], ...TH });
    FR.breath(g, 340, 1000, 1, t, 3, 1, { a: .35 }); FR.breath(g, 760, 960, 1, t, 4, -1, { a: .35 });
  },
  grade: () => ({ mood: 'sunset', lights: .9 }),
};

// ---------------------------------------------------------------- 29  50.91  the sun goes down; the men drift back toward their own lines, long shadows
const s29 = { id: 'drift_back', t0: b(28), mood: 'sunset',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: lerp(300, 340, lt / 1.82), cz: lerp(-100, -180, lt / 1.82), f: 1150, hy: 860 });
    const items = [];
    for (let i = 0; i < 12; i++) {
      const germ = i % 2 === 0, ch = CAST.trooper(germ ? 'germ' : 'brit', 120 + i), x = -1700 + i * 300 + hash(i) * 100, z0 = (germ ? 1500 : 1300) + hash(i * 3) * 700;
      const m = AC.mover(ch, [x, z0], [x * 1.05, z0 + (germ ? 1200 : -900)], b(28) - 1 + hash(i) * .5, { gait: 'trudge', ph: hash(i * 7), seed: 120 + i,
        face: { eyes: 'half', mouth: 'closed', brow: 'worry' }, extra: (tt) => (i % 4 === 1 ? { head: { yaw: germ ? 2.6 : .6, pitch: 0, roll: 0 } } : i % 4 === 3 ? { arms: { [germ ? 'l' : 'r']: { hand: [germ ? 70 : -70, 300, 30] } }, hands: { l: 'open', r: 'open' } } : {}) });
      const [px, pz] = m.pos(t); items.push(L.actor(ch, px, pz, m.pose, t, { shadowA: .4 }));
    }
    // Tom and Karl in the foreground, walking apart, each glancing back
    const mT = AC.mover(TOM, [-160, 700], [-400, 300], b(28) - .2, { gait: 'trudge', face: { eyes: 'open', mouth: 'closed', brow: 'worry' }, extra: () => ({ head: { yaw: 1.2, pitch: 0, roll: .05 } }) });
    const mK = AC.mover(KARL, [160, 760], [380, 1500], b(28), { gait: 'trudge', ph: .5, face: { eyes: 'open', mouth: 'closed', brow: 'worry' }, extra: () => ({ head: { yaw: -.6 + Math.PI, pitch: 0, roll: 0 } }) });
    items.push(L.actor(TOM, ...mT.pos(t), mT.pose, t), L.actor(KARL, ...mK.pos(t), mK.pose, t));
    L.nml(g, t, V, { mood: 'sunset', sun: [540, 790, 80], zFar: 5000, trees: L.treeRow(9, -2600, 2600, (tt, i) => clamp((tt - b(28) - .2 - i * .12) / .2), 4), craters: 8, stumps: 5, clear: (x, z) => z > 1200 && z < 3200, items, fogA: .4, clutter: 20 });
    D.fgBank(g, 'sunset', 1700, t, { blur: 7, seed: 16, stakeX: 960 });
    FR.snow(g, t, { n: 50, seed: 51, wind: 12, a: .6 });
  },
  grade: () => ({ mood: 'sunset', lights: 1 }),
};
const s30 = { id: 'smile_fades', t0: b(29), mood: 'sunset',
  draw(g, t, lt) {
    sunsetBG(g, t, { cx: 400, sun: [200, 700, 70], mood: 'dusk' });
    const f = ease.io(clamp((lt - .5) / .8)), push = 1 + .05 * ease.io(clamp(lt / 1.82));
    g.save(); g.translate(W / 2, 820); g.scale(push, push); g.translate(-W / 2, -820);
    PT.portrait(g, KARL.D, W / 2 + 20, 820, .64, { yaw: lerp(-.15, .25, f), gaze: [lerp(-.4, .6, f), lerp(0, .1, f)], wide: lerp(.6, -.1, f), open: lerp(.15, 0, f), teeth: lerp(.8, 0, f), browIn: lerp(0, .7, f), lid: lerp(.85, 1.08, f), light: -1, flush: .2,
      blink: lt > 1.4 && lt < 1.52 ? 1 : 0 });
    g.restore();
    FR.breath(g, W / 2 + 40, 820 + 330 * .64, 1.6, t, 6, 1, { a: .4 });
  },
  grade: () => ({ mood: 'dusk', lights: .9 }),
};

// ---------------------------------------------------------------- 31  54.55  the goodbye: a handshake that becomes a hug (two-shot in profile, against the last light)
const s31 = { id: 'goodbye_hug', t0: b(30), mood: 'dusk',
  draw(g, t, lt) {
    const hug = ease.io(clamp((t - b(30, 8)) / .5));
    const z = 1 + .05 * ease.io(clamp(lt / 1.82));
    g.save(); g.translate(W / 2, 900); g.scale(z, z); g.translate(-W / 2, -900);
    const V = new Wd.View({ cx: 0, cy: 120, cz: 0, f: 1100, hy: 1080 });
    L.nml(g, t, V, { mood: 'sunset', sun: [540, 1000, 110], zFar: 4200, trees: L.treeRow(9, -2400, 2400, null, 7), craters: 8, stumps: 4, clear: (x, z2) => z2 < 1600, lowFogA: .3 });
    const pose = (ch, yaw, seed, side) => tt => { const h = ease.io(clamp((tt - b(30, 8)) / .5)); return R.merge(R.idle(tt, { B: ch.B, seed }), { yaw, lean: .04 + .06 * h,
      arms: { r: { hand: [-22, 60 + 8 * Math.sin(tt * 9) * (1 - h), 84 - 10 * h] }, l: { hand: [lerp(20, 40, h), lerp(70, 150, h), lerp(30, 92, h)] } },
      hands: { r: 'grip', l: h > .5 ? 'open' : 'relaxed' }, head: { pitch: .08 * h, yaw: 0, roll: side * .06 * h }, face: { eyes: h > .6 ? 'half' : 'open', mouth: h > .5 ? 'peace' : 'smile', brow: 'worry' } }); };
    D.rays(g, 540, 1000, t, { n: 7, len: 1300, a: .08, col: '#ffd0a0', ang: -Math.PI / 2, spread: 2.4 });
    L.fig(g, TOM, pose(TOM, Math.PI / 2, 1, 1), lerp(335, 360, hug), 1780, 2.7, t);
    L.fig(g, KARL, pose(KARL, -Math.PI / 2, 2, -1), lerp(745, 720, hug), 1790, 2.7, t);
    g.restore();
    FR.snow(g, t, { n: 80, seed: 52, wind: 10, a: .7 });
  },
  grade: () => ({ mood: 'dusk', lights: 1 }),
};

// ---------------------------------------------------------------- 31b  56.36  insert: Karl presses a Christmas card into Tom's hand
const s31b = { id: 'card_given', t0: b(31), mood: 'dusk',
  draw(g, t, lt) {
    sunsetBG(g, t, { blur: 24, mood: 'dusk' });
    const u = ease.io(clamp(lt / .5));
    PT.handCU(g, 380, 1250, 1.2, Math.PI + .35, { curl: [.1, .25, .3, .35, .4], ...TH });
    FR.card(g, lerp(820, 520, u), lerp(900, 980, u), .8, lerp(.3, -.08, u), 1, 5);
    PT.handCU(g, lerp(1000, 700, u), lerp(760, 820, u), 1.2, Math.PI / 2 + .2, { curl: [.4, .5, .55, .6, .6], mirror: true, ...KH });
    E.addLight(g, 540, 900, 700, '#ffb070', .35);
  },
  grade: () => ({ mood: 'dusk', lights: 1 }),
};

// ---------------------------------------------------------------- 32  57.27  G -> G minor: they walk apart, back to their trenches
const s32 = { id: 'walk_apart', t0: b(31, 8), mood: 'dusk',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: 200, cz: 0, f: 1150, hy: 900 });
    const items = [];
    const mT = AC.mover(TOM, [-40, 1150], [-140, 620], b(31, 8) - .3, { gait: 'trudge', yaw: 0, face: { eyes: 'half', mouth: 'closed', brow: 'worry' } });
    const mK = AC.mover(KARL, [140, 1350], [240, 2100], b(31, 8) - .2, { gait: 'trudge', ph: .5, face: { eyes: 'half', mouth: 'closed', brow: 'worry' } });
    items.push(L.actor(TOM, ...mT.pos(t), mT.pose, t), L.actor(KARL, ...mK.pos(t), mK.pose, t));
    L.nml(g, t, V, { mood: 'night', moon: [820, 300, 50], starA: .6, zFar: 5000, trees: L.treeRow(9, -2600, 2600, null, 4), craters: 8, stumps: 5, clear: (x, z) => z < 2400 && Math.abs(x) < 900, items, fogA: .4, clutter: 20 });
    D.fgBank(g, 'night', 1720, t, { blur: 7, seed: 17, stakeX: 980 });
    FR.snow(g, t, { n: 100, seed: 53, wind: 16 });
  },
  grade: () => ({ mood: 'night', mood2: 'dusk', mix: .45, lights: 1.2 }),
};

// ---------------------------------------------------------------- 33  58.18  Tom stops and turns back; far off, Karl raises his hand
const s33 = { id: 'turn_wave', t0: b(32), mood: 'night',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 60, cy: 200, cz: 0, f: 1150, hy: 860 });
    const items = [];
    const wv = ease.back(clamp((t - b(32, 6)) / .35));
    items.push(L.actor(KARL, 300, 2600, tt => R.merge(R.idle(tt, { B: KARL.B, seed: 2 }), { yaw: 0, arms: { r: { hand: [lerp(-40, -110, wv), lerp(100, 330, wv) + 20 * Math.sin(tt * 9) * wv, 40] } }, hands: { r: 'open' }, face: { eyes: 'open', mouth: 'smile', brow: 'worry' } }), t));
    L.nml(g, t, V, { mood: 'night', moon: [880, 280, 50], zFar: 5000, trees: L.treeRow(9, -2600, 2600, null, 4), lanterns: [{ x: 900, y: 150 }], craters: 8, stumps: 5, clear: (x, z) => z < 2900, items, fogA: .35 });
    // Tom, over-the-shoulder, close: his head turns back toward Karl
    const turn = ease.io(clamp((lt - .1) / .5));
    L.fig(g, TOM, tt => R.merge(R.idle(tt, { B: TOM.B, seed: 1 }), { yaw: Math.PI + .2 * turn, head: { yaw: .35 * turn, pitch: 0 }, arms: { r: { hand: [-20, 120, 60] } }, hands: { r: 'grip' } }), 230, 2650, 4.0, t, { shadow: false });
    FR.snow(g, t, { n: 120, seed: 54, wind: 16 });
  },
  grade: () => ({ mood: 'night', lights: 1.3 }),
};

// ---------------------------------------------------------------- 34  60.00  the card in Tom's hands by candlelight: "Frohe Weihnachten"
const s34 = { id: 'card_ecu', t0: b(33), mood: 'candle',
  draw(g, t, lt) {
    L.bgBlur(g, 22, g2 => { g2.fillStyle = '#2a2430'; g2.fillRect(0, 0, W, H); FR.candle(g2, 860, 1500, 160, 5, t, 4); PT.portrait(g2, TOM.D, 520, 300, .5, { gaze: [0, .6], lid: 1.1, open: 0, teeth: 0 }); });
    const push = 1 + .06 * ease.io(clamp(lt / 1.82));
    g.save(); g.translate(W / 2, 880); g.scale(push, push); g.translate(-W / 2, -880);
    FR.card(g, 540, 760, 1.3, -.05, 1, 6);
    PT.handCU(g, 330, 1220, 1.05, Math.PI + .25, { curl: [.15, .35, .45, .5, .55], ...TH });
    PT.handCU(g, 750, 1210, 1.05, Math.PI - .25, { curl: [.15, .35, .45, .5, .55], mirror: true, ...TH });
    g.restore();
    E.addLight(g, 860, 1400, 1000, '#ffb35a', .55);
    FR.snow(g, t, { n: 60, seed: 55, wind: 10, a: .7, size: 1.4 });
  },
  grade: () => ({ mood: 'candle', lights: 1 }),
};

// ---------------------------------------------------------------- 35  61.82  pull back and up: the whole front at night, candle-lit trees along both lines; the end card
const s35 = { id: 'pullback', t0: b(34), mood: 'night',
  draw(g, t, lt) {
    const u = ease.io(clamp(lt / 3.6));
    const V = new Wd.View({ cx: 0, cy: lerp(420, 900, u), cz: lerp(200, -900, u), f: 1150, hy: lerp(820, 640, u) });
    const items = [];
    items.push({ z: 380, draw: (g2, V2) => { const [x, y, s2] = V2.p(-250, 0, 380); FR.xmasTree(g2, x, y, 250 * s2, V2.lw(s2) * .7, t, { lit: 1, star: true, seed: 9 }); D.parcel(g2, x + 90 * s2, y, 70 * s2, 46 * s2, V2.lw(s2) * .6, .1); capOnSnowE(g2, x - 120 * s2, y + 4, s2 * .7, V2.lw(s2)); } });
    L.nml(g, t, V, { mood: 'night', moon: [820, 230, 52], zFar: 5200, trees: L.treeRow(13, -4200, 4200, null, 4), lanterns: [{ x: -1500, y: 140 }, { x: 1300, y: 150 }], craters: 16, stumps: 8, items, fogA: .4, lowFogA: .28, clutter: 30 });
    // fade toward the frame-0 night palette in the last half second (loops to the trench)
    FR.snow(g, t, { n: 170, seed: 3, wind: 30 });
  },
  grade: () => ({ mood: 'night', lights: 1.4 }),
  finish: (t) => ({ vig: .62 + .2 * clamp((t - 64) / 2) }),
};

module.exports = [s28, s29, s30, s31, s31b, s32, s33, s34, s35];
