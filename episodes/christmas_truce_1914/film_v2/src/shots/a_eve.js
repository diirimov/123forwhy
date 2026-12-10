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
  if (o.behind) o.behind(g, top);
  if (o.men) o.men(g, top);
  // the parapet in front of them
  FR.parapet(g, -150, W + 150, top + 260, 240, mood, o.lw ?? 4.6, { col: o.bagCol || (o.side === 'germ' ? K.cmix(P.bag, '#8a8f7a', .3) : P.bag), dip: o.dip });
  if (o.front) o.front(g, top);
  // snow lying on the no man's land slope in front, and a strand of wire very close (blurred)
  K.shape(g, [[-100, top + 250], [W + 100, top + 250], [W + 100, H + 50], [-100, H + 50]], { fill: K.cmix(P.snow, P.snowSh, .35), lw: 0, smooth: false });
  if (o.wire !== false) PO.blurred(g, 7, g2 => FR.wire(g2, -200, W + 200, H + 60, 420, 9, mood, 8, { snow: false }));
}

// ---------------------------------------------------------------- 01  0.00  frame 0: inside the British trench, a freezing night (dolly in)
const s01 = { id: 'trench_night', t0: 0, mood: 'night',
  draw(g, t, lt) {
    const z = 1 + .06 * ease.io(clamp(lt / 1.82));
    g.save(); g.translate(W / 2, 760); g.scale(z, z); g.translate(-W / 2, -760);
    L.trenchBack(g, t, { mood: 'night', wallTop: 640, floor: 1520, moon: [830, 240, 54],
      deco: (g2, top) => {
        // a dugout doorway with a blanket curtain and a lantern, a brazier glowing on the firestep
        K.shape(g2, [[90, 1500], [90, 1000], [300, 1000], [300, 1500]], { fill: '#1e140e', lw: 4.6, smooth: false });
        K.shape(g2, [[100, 1010], [290, 1010], [300 + 6 * Math.sin(t * 1.3), 1440], [110 + 4 * Math.sin(t * 1.1), 1460]], { fill: '#5a4636', lw: 4, tension: .3, inner: g3 => { soft(g3, 200, 1200, 70, 200, '#000000', .3); } });
        FR.lantern(g2, 420, 980, 1.1, 4.4, t, 3);
        K.line(g2, [[420, 874], [420, 820], [520, 820]], 4, K.INK, 1, false);
        FR.brazier(g2, 870, 1480, 1.1, 4.4, t, 2);
      } });
    // the men at the parapet, facing us (we are on the parapet looking back): Sarge, Tom (centre), a lad asleep standing
    const sx = [250, 560, 880];
    L.fig(g, SARGE, L.cold(SARGE, { seed: 2, look: .3, face: { eyes: 'half', mouth: 'closed', brow: 'worry', look: [.4, .1] } }), sx[0], 1980, 2.35, t);
    L.fig(g, CAST.brit(3), L.cold(CAST.brit(3), { seed: 5, look: -.2, face: { eyes: 'closed', mouth: 'closed' } }), sx[2], 2010, 2.3, t);
    L.fig(g, TOM, t2 => R.merge(L.cold(TOM, { seed: 1 })(t2), { arms: { l: { hand: [44, 120, 80] }, r: { hand: [-40, 124, 84] } }, head: { pitch: .05, yaw: -.12 + .1 * noise(t2 * .6), roll: 0 },
      face: { eyes: 'open', mouth: 'closed', brow: 'worry', look: [-.15, -.05] } }), sx[1], 2020, 2.6, t);
    for (const [x, s, sd] of [[sx[0], 2.35, 4], [sx[1], 2.6, 1], [sx[2], 2.3, 9]]) FR.breath(g, x + 8 * s, 2000 - 405 * s, s * .9, t, sd, sd % 2 ? 1 : -1, { a: .55 });
    g.restore();
    // our own parapet, close to the lens
    PO.blurred(g, 8, g2 => FR.parapet(g2, -150, W + 150, H + 80, 330, 'night', 7, { col: '#8a8070' }));
    FR.snow(g, t, { n: 160, seed: 3, wind: 40 });
  },
  grade: () => ({ mood: 'night', lights: 1.1 }),
};
const soft = PT.soft;

// ---------------------------------------------------------------- 02  1.82  over Tom's shoulder: no man's land, a flare dies on "stopped"
const s02 = { id: 'ots_nml', t0: b(1), mood: 'night',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: lerp(-40, 20, lt / 1.82), cy: 190, cz: 0, f: 1300, hy: 840 });
    L.nml(g, t, V, { mood: 'night', moon: [820, 250, 46], trees: L.treeRow(9, -2600, 2600, () => 0, 4), craters: 12, stumps: 6, starA: .8 });
    // the star shell: floats down on its parachute, flares, dies with "stopped"
    const fl = clamp(1 - (t - 2.4) / .5), fy = lerp(380, 560, lt / 1.82);
    if (fl > 0) { K.glow(g, 640, fy, 520, '#f4f0d8', .45 * fl, 'lighter'); K.ellipse(g, 640, fy, 9, 9, { fill: '#fffbe8', lw: 0, alpha: fl }); K.line(g, [[640, fy - 8], [646, fy - 60]], 2, '#e8e4d0', .6 * fl);
      E.addLight(g, 640, fy, 1500, '#e8ecff', .8 * fl); }
    FR.nearParapet(g, 'night', 1340, 5);
    L.fig(g, TOM, t2 => R.merge(R.idle(t2, { B: TOM.B, seed: 1 }), { yaw: Math.PI, head: { yaw: -.05, pitch: -.05 } }), 210, 2700, 4.2, t, { shadow: false });
    FR.snow(g, t, { n: 150, seed: 4, wind: 30 });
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
    PT.portrait(g, KARL.D, 650, 700, .5, { yaw: -.32, gaze: [-.55, .5], lid: 1.05, browIn: .2, open: 0, light: 1, flush: .2 + .15 * glowK,
      blink: lt > 1.3 && lt < 1.42 ? Math.sin(Math.PI * (lt - 1.3) / .12) : 0 });
    FR.breath(g, 580, 860, 1.3, t, 9, -1, { a: .4 });
    // sandbags along the bottom, the little tree standing on them
    FR.parapet(g, -150, W + 150, H + 40, 720, 'night', 6, { col: K.cmix(FR.pal('night').bag, '#8a8f7a', .3) });
    const lit = t < light1 ? 0 : t < light2 ? 1 / 7 : t < light3 ? 3 / 7 : clamp(3 / 7 + (t - light3) / .5 * 4 / 7, 0, 1);
    FR.xmasTree(g, 300, 1260, 600, 5.5, t, { lit, star: true, order: [0, 1, 2, 3, 4, 5, 6] });
    // the match in his fingers moving from candle to candle
    const targets = [[300 - .3 * 600, 1260 - .16 * 600], [300 + .3 * 600, 1260 - .17 * 600], [300 - .22 * 600, 1260 - .36 * 600]];
    const seg = t < light1 ? 0 : t < light2 ? 1 : 2;
    const tgt = targets[seg], prev = targets[Math.max(0, seg - 1)];
    const segT = [strike, light1, light2][seg];
    const mv = ease.io(clamp((t - segT) / .25));
    let mx = lerp(prev[0], tgt[0], mv) + 8, my = lerp(prev[1], tgt[1], mv) - 26;
    if (t < strike + .1) { mx = 760 - 120 * ease.o(clamp((t - b(4)) / .18)); my = 1500; }
    PT.handCU(g, mx + 40, my + 40, .95, -2.3, { curl: [.2, .45, .85, .9, .9], spread: .05, skin: '#f0c8a6', cuffCol: '#4f5547', sleeve: '#6d7363', plainCuff: true });
    K.line(g, [[mx, my], [mx + 34, my + 30]], 4, '#e8d4a8', 1, false);
    if (matchLit) { const flare = 1 + 2.2 * C.decay(t - strike, 9); FR.flame(g, mx - 2, my + 2, 7 * flare, t, 5); }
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
    // two British heads in silhouette at the bottom, watching
    FR.nearParapet(g, 'night', 1420, 5);
    L.fig(g, TOM, t2 => R.merge(R.idle(t2, { B: TOM.B, seed: 1 }), { yaw: Math.PI, head: { pitch: -.08, yaw: -.08 } }), 300, 2750, 4.0, t, { shadow: false });
    L.fig(g, SARGE, t2 => R.merge(R.idle(t2, { B: SARGE.B, seed: 2 }), { yaw: Math.PI, head: { pitch: -.05, yaw: .1 } }), 860, 2820, 3.8, t, { shadow: false });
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
