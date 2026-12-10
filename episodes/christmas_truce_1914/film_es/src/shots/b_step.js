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

// ---------------------------------------------------------------- 12  20.00  wide: the two walk toward each other across the snow; footprints behind them
const s12 = { id: 'walk_across', t0: b(11), mood: 'night',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: 170, cz: lerp(-120, 40, ease.io(lt / 1.82)), f: 1150, hy: 900 });
    const sp = 70 / BEAT * .92, zW = 980;
    const tx = -470 + sp * (t - b(11)), kx = 470 - sp * (t - b(11));
    const items = [];
    // footprints: one every step behind each walker
    const prints = (x0, dir, xNow, seed) => ({ z: zW + 30, draw: (g2, V2) => { for (let x = x0; dir > 0 ? x < xNow - 40 : x > xNow + 40; x += dir * 70) { const k = Math.round((x - x0) / 70); const [sx, sy, s] = V2.p(x, 0, zW + (k % 2 ? -18 : 18)); K.ellipse(g2, sx, sy, 15 * s, 5 * s, { fill: 'rgba(60,70,110,.45)', lw: 0 }); } } });
    items.push(prints(-1100, 1, tx, 1), prints(1100, -1, kx, 2));
    items.push(L.actor(TOM, tx, zW, L.walkPose(TOM, { yaw: Math.PI / 2 - .25, t0: b(11), stride: 70, arm: .25, face: { eyes: 'open', mouth: 'closed', brow: 'worry' }, extra: () => ({ head: { yaw: -.1, pitch: 0 } }) }), t));
    items.push(L.actor(KARL, kx, zW + 20, L.walkPose(KARL, { yaw: -Math.PI / 2 + .25, t0: b(11) + BEAT / 2, stride: 70, arm: .25, face: { eyes: 'open', mouth: 'smile', brow: 'raised' }, extra: () => ({ head: { yaw: .1, pitch: 0 } }) }), t));
    L.nml(g, t, V, { mood: 'night', moon: [540, 300, 58], zFar: 5600, trees: L.treeRow(11, -3200, 3200, null, 4), lanterns: [{ x: -1400, y: 140 }, { x: 1300, y: 150 }],
      wires: [[2400, 4], [3300, 6]], craters: 10, stumps: 5, clear: (x, z) => z < 1800 && Math.abs(x) < 1700, items });
    // the two parapets, at the edges of the frame (their lines), wire close to the lens
    PO.blurred(g, 6, g2 => FR.wire(g2, -200, W + 200, H + 80, 300, 8, 'night', 11, { snow: false }));
    FR.snow(g, t, { n: 140, seed: 23, wind: 20 });
  },
  grade: () => ({ mood: 'night', lights: 1.3 }),
};

// ---------------------------------------------------------------- 13a  21.82  STOP-TIME hit 1: the handshake, extreme close-up
const s13a = { id: 'handshake_ecu', t0: HITS[0] - HIT, mood: 'candle',
  draw(g, t, lt) {
    L.bgBlur(g, 26, g2 => { g2.fillStyle = '#1c2340'; g2.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) FR.candle(g2, 80 + i * 120, 760 + 40 * Math.sin(i * 2), 60, 3, t, i); E.moon(g2, 820, 360, 80); });
    const meet = ease.o3(clamp(lt / .1));
    const shake = 14 * C.springHit(lt - .02, 4, 6);
    const y = 1000 + shake;
    PT.handCU(g, lerp(W + 80, 700, meet), y - 30, 1.5, Math.PI / 2 - .05, { curl: [.2, .55, .6, .6, .6], mirror: true, skin: '#f0c8a6', cuffCol: '#3f4b3e', sleeve: '#6d7363', plainCuff: true });
    PT.handCU(g, lerp(-80, 390, meet), y + 30, 1.5, -Math.PI / 2 + .05, { curl: [.1, .82, .86, .86, .86], skin: '#efc29e', cuffCol: '#5c4d31', sleeve: '#7a6845', plainCuff: true });
    E.addLight(g, 540, 700, 700, '#ffb35a', .5);
  },
  grade: () => ({ mood: 'candle', lights: 1 }),
  flash: (t, lt) => .35 * C.decay(lt, 14),
};

// ---------------------------------------------------------------- 13b  22.17  hits 2 + 3: the iconic two-shot in profile, against the moon; the lines glow behind
const s13b = { id: 'handshake_two', t0: HITS[1] - HIT, mood: 'night',
  draw(g, t, lt) {
    const z = 1 + .04 * C.decay(t - HITS[2] + HIT, 6) + .05 * ease.io(clamp(lt / 1.47));
    g.save(); g.translate(W / 2, 900); g.scale(z, z); g.translate(-W / 2, -900);
    const V = new Wd.View({ cx: 0, cy: 120, cz: 0, f: 1100, hy: 1080 });
    L.nml(g, t, V, { mood: 'night', moon: [540, 640, 150], zFar: 4200, trees: L.treeRow(9, -2400, 2400, null, 7), craters: 8, stumps: 4, clear: (x, z2) => z2 < 1600, lowFogA: .3 });
    const pump = (tt) => { let p = 0; for (const h of HITS) p += 12 * C.springHit(tt - h + HIT, 3, 7); return p; };
    const shakePose = (ch, yaw, seed, face) => tt => R.merge(R.idle(tt, { B: ch.B, seed }), { yaw, lean: .04, arms: { r: { hand: [-22, 60 + pump(tt), 84] }, l: { swing: .05, out: .1, elbow: .3 } }, hands: { r: 'grip' }, head: { pitch: .03, yaw: 0 }, face });
    L.fig(g, TOM, shakePose(TOM, Math.PI / 2, 1, { eyes: 'open', mouth: lt > .45 ? 'smile' : 'closed', brow: 'raised' }), 335, 1780, 2.7, t);
    L.fig(g, KARL, shakePose(KARL, -Math.PI / 2, 2, { eyes: 'open', mouth: 'smile', brow: 'raised' }), 745, 1790, 2.7, t);
    FR.breath(g, 420, 1780 - 400 * 2.7, 1.5, t, 3, 1, { a: .5 }); FR.breath(g, 660, 1790 - 405 * 2.7, 1.5, t, 6, -1, { a: .5 });
    g.restore();
    FR.snow(g, t, { n: 150, seed: 24, wind: 14 });
  },
  grade: () => ({ mood: 'night', lights: 1.3 }),
  flash: (t, lt) => .25 * C.decay(t - HITS[2] + HIT, 12),
};

module.exports = [s10, s11, s12, s13a, s13b];
