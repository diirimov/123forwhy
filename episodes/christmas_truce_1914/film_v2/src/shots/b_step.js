// 16.36 - 23.64  THE STEP: Karl rises over the German parapet, hands up, unarmed; Tom climbs out to meet him; they walk
// across the snow; on the three stop-time hits they shake hands (an ECU, then the iconic two-shot against the moon).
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
const A = require('./a_eve');
const AC = require('../act');
const D = require('../deco');
const { barT: b, clamp, lerp, ease, W, H, TAU, noise, hash, BEAT, EV, HIT } = C;
const TOM = CAST.tom, KARL = CAST.karl, SARGE = CAST.sarge, HANS = CAST.hans;
const HITS = EV.stop_hit;   // 21.818, 22.169, 22.5

// a man rising over a parapet with his hands up (u: 0 hidden .. 1 standing on the parapet)
const riser = (ch, t0, o = {}) => t => {
  const u = ease.io(clamp((t - t0) / (o.dur ?? 1.1)));
  const P = R.merge(R.idle(t, { B: ch.B, seed: o.seed || 1 }), { yaw: o.yaw ?? 0, lean: .15 * (1 - u),
    arms: { l: { hand: [lerp(80, 95, u), lerp(20, 330, u), lerp(90, 30, u)] }, r: { hand: [lerp(-80, -95, u), lerp(20, 330, u), lerp(90, 30, u)] } },
    hands: { l: 'open', r: 'open' }, head: { pitch: -.05, yaw: 0 }, face: o.face ? o.face(t, u) : { eyes: 'open', mouth: 'closed', brow: 'worry' } });
  return P;
};

// ---------------------------------------------------------------- 10  16.36  Karl stands up on the German parapet, hands raised. The others hold their breath.
const s10 = { id: 'karl_rises', t0: b(9), mood: 'night',
  draw(g, t, lt) {
    const u = ease.io(clamp((t - b(9) - .2) / 1.1));
    A.parapetFront(g, t, { mood: 'night', side: 'germ', top: 1200, hy: 860, moon: [820, 270, 50],
      men: (g2, top) => {
        L.fig(g2, CAST.germ(2), A.singer(CAST.germ(2), 3, { yaw: .45, face: { eyes: 'open', brow: 'worry', look: [.6, -.4] } }), 150, top + 720, 1.95, t);
        L.fig(g2, HANS, t2 => R.merge(R.idle(t2, { B: HANS.B, seed: 1 }), { yaw: .35, arms: { r: { hand: [lerp(-60, -140, u), 160 + 40 * u, 90] } }, hands: { r: 'open' }, face: { eyes: 'wide', brow: 'worry', mouth: 'o', look: [.6, -.5] } }), 330, top + 740, 2.1, t);
        L.fig(g2, CAST.germ(5), A.singer(CAST.germ(5), 6, { yaw: -.4, face: { eyes: 'open', brow: 'worry', look: [-.6, -.4] } }), 930, top + 720, 1.95, t);
        // Karl climbs: from behind the bags up onto them
        L.fig(g2, KARL, riser(KARL, b(9) + .2, { face: (tt, uu) => ({ eyes: 'open', mouth: uu > .7 ? 'smile' : 'closed', brow: uu > .7 ? 'raised' : 'worry', look: [0, .05] }) }), 640, top + lerp(760, 300, u), 2.25, t);
      },
      front: (g2, top) => { FR.xmasTree(g2, 830, top + 4, 250, 4.2, t, { lit: 1 }); FR.candle(g2, 170, top + 20, 62, 4, t, 2); } });
    FR.snow(g, t, { n: 110, seed: 21, wind: 18 });
  },
  grade: () => ({ mood: 'night', lights: 1.25 }),
};

// ---------------------------------------------------------------- 11  18.18  the pre-chorus: Tom climbs out too. Sarge grabs his sleeve, then lets go.
const s11 = { id: 'tom_climbs', t0: b(10), mood: 'night',
  draw(g, t, lt) {
    const t0 = b(10) + .35, u = ease.io(clamp((t - t0) / 1.0));
    const push = 1 + .05 * ease.io(clamp(lt / 1.82));
    g.save(); g.translate(W / 2, 900); g.scale(push, push); g.translate(-W / 2, -900);
    A.parapetFront(g, t, { mood: 'night', side: 'brit', top: 1220, hy: 880, moon: [200, 260, 50], churchX: 300, farmX: 820,
      men: (g2, top) => {
        L.fig(g2, CAST.brit(7), A.singer(CAST.brit(7), 7, { yaw: -.3, face: { eyes: 'wide', brow: 'worry', mouth: 'o', look: [-.5, -.4] } }), 940, top + 720, 2.0, t);
        const let_ = ease.io(clamp((t - t0 - .45) / .3));
        L.fig(g2, SARGE, t2 => R.merge(R.idle(t2, { B: SARGE.B, seed: 2 }), { yaw: .5, arms: { l: { hand: [lerp(90, 40, let_), lerp(260, 140, let_) + 120 * u * (1 - let_), lerp(120, 60, let_)] } }, hands: { l: let_ < .5 ? 'grip' : 'open' },
          face: { eyes: 'open', brow: 'worry', mouth: let_ > .5 ? 'smile' : 'frown', look: [.7, -.5] } }), 230, top + 740, 2.2, t);
        L.fig(g2, TOM, riser(TOM, t0, { dur: 1.0, face: (tt, uu) => ({ eyes: 'open', mouth: uu > .8 ? 'smile' : 'closed', brow: 'worry', look: [0, -.05] }) }), 580, top + lerp(780, 300, u), 2.35, t);
      },
      front: (g2, top) => { FR.lantern(g2, 820, top + 30, 1.05, 4.4, t, 7); FR.candle(g2, 420, top + 14, 60, 4, t, 3); } });
    g.restore();
    FR.snow(g, t, { n: 110, seed: 22, wind: 26 });
  },
  grade: () => ({ mood: 'night', lights: 1.25 }),
};

// ---------------------------------------------------------------- 12  20.00  the two walk toward each other across the snow (planted feet), the
// moon between them; both lines watch from their parapets, lanterns and trees glowing; footprints trail behind.
const s12 = { id: 'walk_across', t0: b(11), mood: 'night',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: 175, cz: lerp(-60, 30, ease.io(clamp(lt / 1.82))), f: 1150, hy: 930 });
    const zW = 760, t0 = b(11) - .25;
    const mT = AC.mover(TOM, [-560, zW], [-150, zW - 10], t0, { gait: 'walk', speedMul: 1.75, ph: .0, endYaw: Math.PI / 2 - .2, face: { eyes: 'open', mouth: 'closed', brow: 'worry' },
      extra: (tt, mv) => ({ arms: { r: { hand: [-60, 96, 70] } }, hands: { r: 'open' }, head: { yaw: -.08, pitch: .02 } }) });
    const mK = AC.mover(KARL, [560, zW + 20], [150, zW + 10], t0 + .12, { gait: 'walk', speedMul: 1.75, ph: .5, endYaw: -Math.PI / 2 + .2, face: { eyes: 'open', mouth: 'smile', brow: 'raised' },
      extra: (tt, mv) => ({ arms: { l: { hand: [60, 96, 70] } }, hands: { l: 'open' }, head: { yaw: .08, pitch: .02 } }) });
    const items = [];
    const prints = (x0, x1, z, seed) => ({ z: z + 30, draw: (g2, V2) => { const n = Math.floor(Math.abs(x1 - x0) / 60); for (let k = 0; k < n; k++) { const x = lerp(x0, x1, k / Math.max(1, n)); const [sx, sy, s2] = V2.p(x, 0, z + (k % 2 ? -16 : 16)); K.ellipse(g2, sx, sy, 15 * s2, 5 * s2, { fill: 'rgba(60,70,110,.45)', lw: 0 }); } } });
    const pT = mT.pos(t), pK = mK.pos(t);
    items.push(prints(-1400, pT[0] - 50, zW, 1), prints(1400, pK[0] + 50, zW + 20, 2));
    items.push(L.actor(TOM, pT[0], pT[1], mT.pose, t), L.actor(KARL, pK[0], pK[1], mK.pose, t));
    // watchers on both parapets in the distance (tiny, alive)
    for (let i = 0; i < 9; i++) { const ch = i % 2 ? CAST.germ(30 + i) : CAST.brit(30 + i), x = -2600 + i * 650, z = i % 2 ? 4300 : 3900;
      items.push(L.actor(ch, x, z, AC.extra(ch, ['watch', 'point', 'watch'], { seed: 60 + i, every: 1.7, arg: i % 2 ? -1 : 1 }), t, { yOff: 90 })); }
    L.nml(g, t, V, { mood: 'night', moon: [540, 380, 70], zFar: 4600, trees: L.treeRow(11, -3200, 3200, null, 4), lanterns: [{ x: -1400, y: 140 }, { x: 1300, y: 150 }, { x: 200, y: 140 }],
      wires: [[2200, 4], [3000, 6]], craters: 10, stumps: 4, clear: (x, z) => z < 1500 && Math.abs(x) < 1500, items, clutter: 30 });
    D.halo(g, 540, 380, 520, '#b8c8ff', .18);
    D.fgBank(g, 'night', 1640, t, { blur: 6, seed: 3, stakeX: 960 });
    FR.snow(g, t, { n: 150, seed: 23, wind: 20 });
  },
  grade: () => ({ mood: 'night', lights: 1.3 }),
};

// ---------------------------------------------------------------- 13a  21.82  STOP-TIME hit 1: the clasp, extreme close-up (warm candle bokeh behind)
const s13a = { id: 'handshake_ecu', t0: HITS[0] - HIT, mood: 'candle',
  draw(g, t, lt) {
    L.bgBlur(g, 24, g2 => { g2.fillStyle = '#1c2340'; g2.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) FR.candle(g2, 80 + i * 120, 1260 + 40 * Math.sin(i * 2), 60, 3, t, i); E.moon(g2, 760, 420, 110); FR.xmasTree(g2, 220, 1300, 380, 3, t, { lit: 1 }); });
    const meet = ease.o3(clamp(lt / .09)), sq = ease.o(clamp((lt - .04) / .12));
    const shake = 16 * C.springHit(lt - .02, 4, 6);
    g.save(); g.translate(0, (1 - meet) * 0);
    D.clasp(g, lerp(-60, 540, meet), 960 + shake, 1.55, { squeeze: sq, rim: '#ffc070', rot: -.04 });
    g.restore();
    E.addLight(g, 540, 820, 700, '#ffb35a', .5);
    FR.snow(g, t, { n: 60, seed: 31, wind: 10, size: 1.4, a: .8 });
  },
  grade: () => ({ mood: 'candle', lights: 1 }),
  flash: (t, lt) => .35 * C.decay(lt, 14),
};

// ---------------------------------------------------------------- 13b  22.17  hit 2: the iconic two-shot in profile, against a huge moon; both lines glow
const s13b = { id: 'handshake_two', t0: HITS[1] - HIT, mood: 'night',
  draw(g, t, lt) {
    const z = 1 + .05 * ease.io(clamp(lt / .4));
    g.save(); g.translate(W / 2, 900); g.scale(z, z); g.translate(-W / 2, -900);
    const V = new Wd.View({ cx: 0, cy: 120, cz: 0, f: 1100, hy: 1080 });
    L.nml(g, t, V, { mood: 'night', moon: [540, 640, 170], zFar: 4200, trees: L.treeRow(9, -2400, 2400, null, 7), craters: 8, stumps: 4, clear: (x, z2) => z2 < 1600, lowFogA: .3, clutter: 24, cloudSkip: null });
    D.rays(g, 540, 640, t, { n: 9, len: 1400, a: .09, ang: Math.PI / 2, spread: 2.6, w: .04 });
    const pump = (tt) => { let p = 0; for (const h of HITS) p += 12 * C.springHit(tt - h + HIT, 3, 7); return p; };
    const shakePose = (ch, yaw, seed, face) => tt => R.merge(R.idle(tt, { B: ch.B, seed }), { yaw, lean: .04, arms: { r: { hand: [-22, 60 + pump(tt), 84] }, l: { swing: .05, out: .1, elbow: .3 } }, hands: { r: 'grip' }, head: { pitch: .03, yaw: 0 }, face });
    L.fig(g, TOM, shakePose(TOM, Math.PI / 2, 1, { eyes: 'open', mouth: lt > .15 ? 'smile' : 'closed', brow: 'raised' }), 335, 1780, 2.7, t);
    L.fig(g, KARL, shakePose(KARL, -Math.PI / 2, 2, { eyes: 'open', mouth: 'smile', brow: 'raised' }), 745, 1790, 2.7, t);
    FR.breath(g, 420, 1780 - 400 * 2.7, 1.5, t, 3, 1, { a: .5 }); FR.breath(g, 660, 1790 - 405 * 2.7, 1.5, t, 6, -1, { a: .5 });
    g.restore();
    FR.snow(g, t, { n: 150, seed: 24, wind: 14 });
  },
  grade: () => ({ mood: 'night', lights: 1.3 }),
  flash: (t, lt) => .25 * C.decay(lt, 12),
};

// ---------------------------------------------------------------- 13c  22.50  hit 3: their faces, close. Two strangers smiling; eyes glisten; breath mingles.
const s13c = { id: 'handshake_faces', t0: HITS[2] - HIT, mood: 'night',
  draw(g, t, lt) {
    L.bgBlur(g, 18, g2 => { const V = new Wd.View({ cx: 0, cy: 150, cz: 0, f: 1100, hy: 1000 }); L.nml(g2, t, V, { mood: 'night', moon: [540, 520, 120], zFar: 4200, trees: L.treeRow(9, -2400, 2400, null, 7), craters: 6, stumps: 3, clutter: 10 });
      FR.lantern(g2, 140, 1150, 1.6, 4, t, 3); FR.lantern(g2, 960, 1120, 1.6, 4, t, 5); });
    D.halo(g, 540, 560, 600, '#c8d4ff', .2);
    const push = 1 + .04 * ease.io(clamp(lt / 1.1)), sm = ease.io(clamp((lt - .05) / .35));
    g.save(); g.translate(W / 2, 900); g.scale(push, push); g.translate(-W / 2, -900);
    PT.portrait(g, TOM.D, 300, 760, .44, { yaw: .55, gaze: [.75, .02], wide: .45 - .15 * sm, teeth: .7 * sm, open: .08 * sm, browOut: .45, browIn: -.1, flush: .45, light: 1, tear: .12 * sm,
      blink: lt > .75 && lt < .86 ? Math.sin(Math.PI * (lt - .75) / .11) : 0 });
    PT.portrait(g, KARL.D, 790, 770, .44, { yaw: -.55, gaze: [-.75, .02], wide: .4 - .1 * sm, teeth: .8 * sm, open: .1 * sm, browOut: .4, flush: .45, light: -1, tear: .08 * sm });
    g.restore();
    FR.breath(g, 400, 1000, 1.6, t, 3, 1, { a: .5, per: 2.2 }); FR.breath(g, 690, 1010, 1.6, t, 6, -1, { a: .5, per: 2.4 });
    E.addLight(g, 300, 760, 520, '#ffc58a', .3); E.addLight(g, 790, 770, 520, '#ffc58a', .3);
    FR.snow(g, t, { n: 120, seed: 25, wind: 10, size: 1.2 });
  },
  grade: () => ({ mood: 'night', lights: 1.2 }),
  flash: (t, lt) => .22 * C.decay(lt, 12),
};

module.exports = [s10, s11, s12, s13a, s13b, s13c];
