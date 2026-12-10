// 36.36 - 49.09  THE MATCH: caps for goalposts; the kick-off on the crash; running, slipping, laughing; a tackle on the
// toms; the goal; the hook returns and everyone celebrates; Karl pulls Tom up out of the snow.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PT = require('../portrait');
const PS = require('../person');
const Wd = require('../world');
const PO = require('../post');
const CAST = require('../cast');
const FR = require('../front');
const L = require('./_lib');
const M = require('./c_morning');
const { barT: b, clamp, lerp, ease, W, H, TAU, noise, hash, BEAT, EV, HIT, lastEvent } = C;
const TOM = CAST.tom, KARL = CAST.karl, SARGE = CAST.sarge, HANS = CAST.hans;
const { laugh } = M;

const run = (ch, o = {}) => t => {
  const ph = (((t - (o.t0 || 0)) / BEAT) % 1 + 1) % 1;     // a stride every beat: running
  return R.merge(R.walk(ph, { B: ch.B, stride: o.stride ?? 120, bob: 11, arm: .9, lift: 34, lean: .14 }), { yaw: o.yaw ?? Math.PI / 2, face: o.face || laugh(t, o.seed || 1), hands: { l: 'fist', r: 'fist' } });
};
// a cap lying in the snow (goalpost), local screen space
function capOnSnow(g, x, y, s, kind, lw) {
  g.save(); g.translate(x, y); g.scale(s, s); const l = lw / s;
  K.ellipse(g, 0, 8, 70, 14, { fill: 'rgba(120,130,150,.35)', lw: 0 });
  if (kind === 'feld') { K.shape(g, [[-58, 0], [58, 0], [62, -30], [-62, -30]], { fill: '#6d7363', lw: l, tension: .3 }); K.shape(g, [[-60, -6], [60, -6], [61, -18], [-61, -18]], { fill: '#a8322c', lw: l * .7, tension: .2 }); K.ellipse(g, 0, -30, 62, 14, { fill: '#7a8070', lw: l }); }
  else { K.shape(g, [[-60, 0], [60, 0], [70, -36], [-70, -36]], { fill: '#7a6845', lw: l, tension: .4 }); K.ellipse(g, 0, -36, 72, 16, { fill: '#8a7650', lw: l }); K.shape(g, [[-50, 0], [50, 0], [56, 14], [-56, 14]], { fill: '#2a1a10', lw: l, tension: .3 }); }
  g.restore();
}
const snowPuff = (g, x, y, s, dt, seed) => { if (dt < 0 || dt > .7) return; for (let i = 0; i < 10; i++) { const a = -Math.PI * (hash(seed + i) * .9 + .05), d = dt * (200 + 240 * hash(i * 3 + seed)) * s; const k = 1 - dt / .7;
  PT.soft(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .7 + dt * dt * 300 * s, (14 + 30 * dt) * s, (12 + 26 * dt) * s, '#ffffff', .7 * k); } };

// ---------------------------------------------------------------- 21  36.36  caps for goalposts; Sarge places the ball, takes his run-up (kick on 38.18)
const s21 = { id: 'goalposts', t0: b(20), mood: 'day',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: 150, cz: 0, f: 1050, hy: 980 });
    const items = [];
    // the keeper (a German), backs to us, bouncing on his toes between the caps
    const KP = CAST.germ(60);
    items.push(L.actor(KP, 0, 1300, tt => R.merge(R.idle(tt, { B: KP.B, seed: 6 }), { yaw: Math.PI, bob: -18 + 8 * Math.abs(Math.sin(tt * Math.PI / BEAT)), legs: { l: [44, 14, 0], r: [-44, 14, 0] }, arms: { l: { swing: .3, out: .5, elbow: .6 }, r: { swing: .3, out: .5, elbow: .6 } } }), t));
    // players spread over the pitch, facing us; Sarge with the ball at the far spot
    const pl = [[-700, 2100, 'brit', 61], [-300, 2600, 'germ', 62], [350, 2300, 'brit', 63], [800, 2000, 'germ', 64], [-1000, 2900, 'germ', 65], [1050, 2800, 'brit', 66]];
    for (const [x, z, sd, i] of pl) { const ch = CAST.trooper(sd, i); items.push(L.actor(ch, x, z, tt => R.merge(R.idle(tt, { B: ch.B, seed: i }), { yaw: 0, bob: -10 + 6 * Math.sin(tt * 4 + i), legs: { l: [40, 14, 0], r: [-40, 14, 0] }, face: laugh(tt, i) }), t)); }
    items.push(L.actor(KARL, 420, 1600, tt => R.merge(R.idle(tt, { B: KARL.B, seed: 3 }), { yaw: -.4, bob: -12, legs: { l: [44, 14, 0], r: [-44, 14, 0] }, arms: { l: { swing: .2, out: .4, elbow: .6 }, r: { swing: .2, out: .4, elbow: .6 } }, face: { eyes: 'open', mouth: 'grin', brow: 'sly' } }), t));
    items.push(L.actor(TOM, -380, 1700, tt => R.merge(R.idle(tt, { B: TOM.B, seed: 4 }), { yaw: .4, bob: -12, legs: { l: [44, 14, 0], r: [-44, 14, 0] }, face: { eyes: 'open', mouth: 'grin', brow: 'raised' } }), t));
    const runUp = b(20, 8);
    const sz = lt < 1 ? 3400 : 3400 - 700 * ease.i(clamp((t - runUp) / (b(21) - runUp)));
    items.push(L.actor(SARGE, 0, sz, t < runUp ? L.idle(SARGE, { seed: 2, face: { eyes: 'open', mouth: 'grin', brow: 'raised' } }) : run(SARGE, { yaw: 0, t0: runUp, stride: 90, face: { eyes: 'narrow', mouth: 'grin', brow: 'angry' } }), t));
    items.push({ z: 2700, draw: (g2, V2) => { const [sx, sy, s] = V2.p(0, 22, 2690); FR.football(g2, sx, sy - 0, 22 * s * 1.6, 0, V2.lw(s)); } });
    L.nml(g, t, V, { mood: 'day', sun: [860, 520, 44], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 4, stumps: 5, clear: (x, z) => z < 3600, items, fogA: .35 });
    // the two caps: goalposts in the snow, close to the lens
    capOnSnow(g, 150, 1640, 2.2, 'bcap', 5); capOnSnow(g, 930, 1660, 2.2, 'feld', 5);
    FR.snow(g, t, { n: 40, seed: 41, wind: 10, a: .6 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 22  38.18  CRASH: the kick-off -- a huge boot, the ball rockets into the sky, every head follows it
const s22 = { id: 'kickoff', t0: b(21), mood: 'day',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: 60, cz: 0, f: 1000, hy: 1360 });
    const items = [];
    const ring = [[-650, 1500, 'germ', 70], [-300, 2100, 'brit', 71], [320, 2000, 'germ', 72], [700, 1450, 'brit', 73], [0, 2700, 'germ', 74], [-1000, 2600, 'brit', 75], [1050, 2500, 'germ', 76]];
    const look = ease.o(clamp(lt / .5));
    for (const [x, z, sd, i] of ring) { const ch = CAST.trooper(sd, i); items.push(L.actor(ch, x, z, tt => R.merge(R.idle(tt, { B: ch.B, seed: i }), { yaw: -x / 2000, head: { pitch: -.35 * look, yaw: 0 }, arms: i % 3 === 0 ? { l: { swing: .8, out: .5, elbow: .3 }, r: { swing: .8, out: .5, elbow: .3 } } : undefined, face: { eyes: 'open', mouth: 'laugh', brow: 'raised', look: [0, -.8 * look] } }), t)); }
    // Sarge, close: follow-through of the kick (right leg high)
    const k = ease.o3(clamp(lt / .2));
    items.push(L.actor(SARGE, -120, 700, tt => { const kk = ease.o3(clamp((tt - b(21)) / .2)); return R.merge(R.idle(tt, { B: SARGE.B, seed: 2 }), { yaw: -.3, lean: -.12 * kk, legs: { r: [-30, lerp(14, 150, kk), lerp(0, 160, kk)], l: [30, 14, -10] }, arms: { l: { swing: -.4, out: .9 * kk, elbow: .3 }, r: { swing: .6, out: .7 * kk, elbow: .3 } }, face: { eyes: 'closed', mouth: 'laugh', brow: 'raised' } }); }, t));
    L.nml(g, t, V, { mood: 'day', sun: [300, 380, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 3, stumps: 4, clear: (x, z) => z < 3600, items, fogA: .3 });
    // the ball: off the boot and up, out of the top of the frame, with a dotted ink arc
    const u = clamp(lt / 1.1);
    const bx = lerp(470, 740, u), by = lerp(1250, -120, ease.o(u)), br = lerp(60, 26, u);
    for (let i = 1; i < 8; i++) { const uu = u - i * .03; if (uu < 0) break; K.ellipse(g, lerp(470, 740, uu), lerp(1250, -120, ease.o(uu)), 5, 5, { fill: K.rgba('#3a2a1a', .5 - i * .06), lw: 0 }); }
    FR.football(g, bx, by, br, lt * 14, 5);
    snowPuff(g, 470, 1300, 1.5, lt, 3);
  },
  grade: () => ({ mood: 'day', lights: .6 }),
  flash: (t, lt) => .4 * C.decay(lt, 10),
};

// ---------------------------------------------------------------- 23  40.00  side-on: everyone runs after the ball; a Tommy slips and lands on his back
const s23 = { id: 'running', t0: b(22), mood: 'day',
  draw(g, t, lt) {
    const camX = lerp(-200, 260, lt / 1.82);
    const V = new Wd.View({ cx: camX, cy: 220, cz: 0, f: 1100, hy: 900 });
    const items = [];
    const slipT = b(22, 8);
    const runners = [[TOM, -260, 1050, 0], [KARL, -60, 1200, 1], [CAST.germ(80), -520, 1350, 2], [CAST.brit(81), 160, 1450, 3], [CAST.germ(82), -820, 1600, 4], [CAST.brit(83), 380, 1800, 5], [HANS, -1100, 1900, 6]];
    for (const [ch, x0, z, i] of runners) { const x = x0 + 330 * (t - b(22)); items.push(L.actor(ch, x, z, run(ch, { t0: hash(i) * BEAT, seed: i }), t)); }
    // the ball bouncing ahead of them
    const bxw = 380 + 330 * (t - b(22)) + 60 * Math.sin(t * 3), byw = 30 + 120 * Math.abs(Math.sin((t - b(22)) * Math.PI / (2 * BEAT)));
    items.push({ z: 1100, draw: (g2, V2) => { const [sx, sy, s] = V2.p(bxw, byw, 1100); FR.football(g2, sx, sy, 22 * s * 1.6, t * 9, V2.lw(s)); } });
    // the slipper: runs, his feet go up on the slip (beat 3), lands on his back, laughing
    const SL = CAST.brit(84);
    items.push({ z: 900, draw: (g2, V2) => {
      const xw = -40 + 330 * Math.min(t, slipT) - 330 * b(22) + 140 * ease.o(clamp((t - slipT) / .4));
      const [sx, sy, s] = V2.p(xw, 0, 900);
      if (t < slipT) { L.fig(g2, SL, run(SL, { seed: 7 }), sx, sy, s, t); return; }
      const u = clamp((t - slipT) / .32), rot = -Math.PI / 2 * ease.back(u) * .98;
      g2.save(); g2.translate(sx, sy - 20 * s * Math.sin(Math.PI * u)); g2.rotate(rot); g2.translate(-sx, -sy);
      L.fig(g2, SL, tt => R.merge(R.idle(tt, { B: SL.B, seed: 7 }), { yaw: Math.PI / 2, legs: { l: [24, 40, 60], r: [-24, 70, 90] }, arms: { l: { swing: .9, out: .9, elbow: .4 }, r: { swing: 1.1, out: .9, elbow: .4 } }, hands: { l: 'open', r: 'open' }, face: { eyes: u < 1 ? 'wide' : 'half', mouth: u < 1 ? 'o' : 'laugh', brow: 'raised' } }), sx, sy, s, t, { shadow: false });
      g2.restore();
      snowPuff(g2, sx, sy, s * 1.6, t - slipT - .2, 5);
    } });
    L.nml(g, t, V, { mood: 'day', sun: [900, 460, 40], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 5, stumps: 5, clear: (x, z) => z < 2600, items, fogA: .35 });
    FR.snow(g, t, { n: 40, seed: 42, wind: -60, a: .6 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 24  41.82  Karl dribbles at us; Tom slides in on the toms; the ball pops loose in a spray of snow
const s24 = { id: 'tackle', t0: b(23), mood: 'day',
  draw(g, t, lt) {
    const tackle = b(23, 9), V = new Wd.View({ cx: 0, cy: 200, cz: 0, f: 1100, hy: 900 });
    const items = [];
    const kz = lerp(1500, 680, clamp(lt / 1.82));
    items.push(L.actor(KARL, 120 + 40 * Math.sin(t * 5), kz, run(KARL, { yaw: -.15, stride: 90, face: { eyes: 'narrow', mouth: 'grin', brow: 'sly' } }), t));
    // ball at his feet, then knocked away left
    const loose = clamp((t - tackle) / .6);
    items.push({ z: kz - 60, draw: (g2, V2) => { const bx = 60 + 50 * Math.sin(t * 10) - 900 * ease.o(loose), by = 22 + (loose > 0 ? 240 * Math.sin(Math.PI * loose) : 30 * Math.abs(Math.sin(t * 10))); const [sx, sy, s] = V2.p(bx, by, kz - 60); FR.football(g2, sx, sy, 22 * s * 1.6, t * 12, V2.lw(s)); } });
    // Tom slides in from the left, feet first, low
    const sl = ease.o3(clamp((t - tackle + .3) / .35));
    items.push({ z: kz - 30, draw: (g2, V2) => {
      const [sx, sy, s] = V2.p(lerp(-1200, -80, sl), 0, kz - 30);
      g2.save(); g2.translate(sx, sy); g2.rotate(-.9 * sl); g2.translate(-sx, -sy);
      L.fig(g2, TOM, tt => R.merge(R.idle(tt, { B: TOM.B, seed: 4 }), { yaw: Math.PI / 2, legs: { r: [-24, 60, 130], l: [24, 20, -40] }, arms: { l: { swing: -.6, out: .8, elbow: .3 }, r: { swing: .4, out: .8, elbow: .3 } }, face: { eyes: 'narrow', mouth: 'grin', brow: 'angry' } }), sx, sy, s, t, { shadow: false });
      g2.restore();
      if (t > tackle - .1) snowPuff(g2, sx + 40 * s, sy, s * 1.8, t - tackle + .1, 9);
    } });
    for (let i = 0; i < 5; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 90 + i); const x = -900 + i * 450, z = 2400 + 200 * (i % 2); items.push(L.actor(ch, x, z, run(ch, { yaw: -.3 + .15 * i, seed: i, t0: hash(i) }), t)); }
    L.nml(g, t, V, { mood: 'day', sun: [200, 420, 40], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 5, stumps: 5, clear: (x, z) => z < 2800, items, fogA: .35 });
    FR.snow(g, t, { n: 40, seed: 43, wind: 20, a: .6 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
  flash: (t, lt) => .25 * C.decay(t - b(23, 9), 12) * (t > b(23, 9) ? 1 : 0),
};

// ---------------------------------------------------------------- 25  43.64  GOAL: from behind the caps -- the keeper dives, the ball flies between the caps
const s25 = { id: 'goal', t0: b(24), mood: 'day',
  draw(g, t, lt) {
    const shot = b(24, 6), cross = b(24, 13);
    const V = new Wd.View({ cx: 0, cy: 150, cz: 0, f: 1050, hy: 980 });
    const items = [];
    const KP = CAST.germ(60);
    const dv = ease.o3(clamp((t - shot - .1) / .35));
    items.push({ z: 900, draw: (g2, V2) => { const [sx, sy, s] = V2.p(lerp(0, 330, dv), 0, 900);
      g2.save(); g2.translate(sx, sy - 120 * s * Math.sin(Math.PI * clamp(dv * 1.2))); g2.rotate(1.2 * dv); g2.translate(-sx, -sy);
      L.fig(g2, KP, tt => R.merge(R.idle(tt, { B: KP.B, seed: 6 }), { yaw: Math.PI, arms: { l: { swing: 1.4 * dv, out: .6, elbow: .2 }, r: { swing: 1.4 * dv, out: .9, elbow: .2 } }, hands: { l: 'open', r: 'open' }, legs: { l: [44, 14, 0], r: [-30, 14 + 60 * dv, 0] } }), sx, sy, s, t, { shadow: false });
      g2.restore(); } });
    // the striker (Karl) in the distance, his shot; the others watching
    items.push(L.actor(KARL, -260, 2300, tt => { const kk = ease.o3(clamp((tt - shot) / .2)); return R.merge(R.idle(tt, { B: KARL.B, seed: 3 }), { yaw: .1, legs: { r: [-30, lerp(14, 130, kk), lerp(0, 140, kk)], l: [30, 14, 0] }, arms: { l: { swing: -.3, out: .8 * kk, elbow: .3 }, r: { swing: .5, out: .7 * kk, elbow: .3 } }, face: { eyes: 'narrow', mouth: 'grin', brow: 'angry' } }); }, t));
    for (let i = 0; i < 6; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 100 + i); items.push(L.actor(ch, -1100 + i * 420, 2700 + 260 * (i % 3), tt => R.merge(R.idle(tt, { B: ch.B, seed: i }), { yaw: 0, face: { eyes: 'wide', mouth: 'o', brow: 'raised' } }), t)); }
    if (t > shot) { const u = clamp((t - shot) / (cross - shot)); items.push({ z: lerp(2250, 700, u), draw: (g2, V2) => { const [sx, sy, s] = V2.p(lerp(-220, 180, u), 40 + 260 * Math.sin(Math.PI * u * .8), lerp(2250, 700, u)); FR.football(g2, sx, sy, 22 * s * 1.6, t * 10, V2.lw(s)); } }); }
    L.nml(g, t, V, { mood: 'day', sun: [860, 520, 44], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 4, stumps: 5, clear: (x, z) => z < 3600, items, fogA: .35 });
    capOnSnow(g, 150, 1640, 2.2, 'bcap', 5); capOnSnow(g, 930, 1660, 2.2, 'feld', 5);
    if (t > cross) { const u = clamp((t - cross) / .3); FR.football(g, lerp(700, 640, u), lerp(1100, 1700, u), lerp(70, 110, u), t * 10, 6); snowPuff(g, 650, 1780, 2.2, t - cross - .2, 4); }
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 26  45.45  HOOK RETURNS: the celebration -- caps thrown up, men hugging, jumping on the beat
const s26 = { id: 'celebrate', t0: b(25), mood: 'warm',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: lerp(-60, 60, lt / 1.82), cy: 260, cz: lerp(0, 120, lt / 1.82), f: 1100, hy: 900 });
    const items = [];
    const jump = (tt, ph) => 28 * Math.abs(Math.sin(Math.PI * ((tt + ph) / BEAT)));
    const hugPair = (A, Bc, x, z, seed) => {
      items.push(L.actor(A, x - 85, z, tt => R.merge(R.idle(tt, { B: A.B, seed }), { yaw: Math.PI / 2 - .5, bob: -jump(tt, 0) + 10, arms: { r: { hand: [-22, 60, 84] }, l: { swing: 1.3, out: .5, elbow: .2 } }, hands: { l: 'open', r: 'grip' }, face: laugh(tt, seed) }), t));
      items.push(L.actor(Bc, x + 85, z + 10, tt => R.merge(R.idle(tt, { B: Bc.B, seed: seed + 1 }), { yaw: -Math.PI / 2 + .5, bob: -jump(tt, 0) + 10, arms: { r: { hand: [-22, 60, 84] }, l: { swing: 1.3, out: .5, elbow: .2 } }, hands: { l: 'open', r: 'grip' }, face: laugh(tt, seed + 2) }), t));
    };
    hugPair(TOM, KARL, 0, 950, 1); hugPair(CAST.brit(110), CAST.germ(110), -620, 1500, 3); hugPair(CAST.germ(111), CAST.brit(111), 650, 1600, 5);
    for (let i = 0; i < 6; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 112 + i); items.push(L.actor(ch, -1200 + i * 480, 2300 + 200 * (i % 2), tt => R.merge(R.idle(tt, { B: ch.B, seed: i }), { bob: -jump(tt, i * .1), arms: { l: { swing: 1.2, out: .5, elbow: .2 }, r: { swing: 1.2, out: .5, elbow: .2 } }, hands: { l: 'open', r: 'open' }, face: laugh(tt, i) }), t)); }
    L.nml(g, t, V, { mood: 'day', sun: [540, 480, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 4, stumps: 5, clear: (x, z) => z < 3200, items, fogA: .35 });
    // caps flung up on the first beat, tumbling back down
    for (let i = 0; i < 7; i++) { const u = clamp((lt - .02 - i * .04) / 1.6); if (u <= 0 || u >= 1) continue; const x = 150 + i * 130 + 40 * Math.sin(i), y = 900 - 900 * Math.sin(Math.PI * u) + 200 * u;
      g.save(); g.translate(x, y); g.rotate(u * 8 + i); capOnSnow(g, 0, 0, .9, i % 2 ? 'feld' : 'bcap', 4); g.restore(); }
    FR.snow(g, t, { n: 60, seed: 44, wind: 20, a: .7 });
  },
  grade: () => ({ mood: 'warm', lights: .7 }),
  flash: (t, lt) => .45 * C.decay(lt, 8),
};

// ---------------------------------------------------------------- 27  47.27  Karl pulls Tom up out of the snow; both laughing
const s27 = { id: 'help_up', t0: b(26), mood: 'warm',
  draw(g, t, lt) {
    const pull = b(26, 8), u = ease.io(clamp((t - pull) / .45));
    L.bgBlur(g, 16, g2 => { const V = new Wd.View({ cx: 0, cy: 420, cz: 0, f: 1100, hy: 1200 }); L.nml(g2, t, V, { mood: 'day', sun: [300, 520, 50], zFar: 5200, craters: 4, stumps: 4, trees: L.treeRow(7, -2000, 2000, null, 2) }); });
    // Karl above (out of focus, top right), his hand reaching down
    PO.blurred(g, 6, g2 => PT.portrait(g2, KARL.D, 860, 260 - 120 * u, .4, { yaw: -.3, gaze: [-.6, .7], wide: .9, open: .3, teeth: 1, lid: .8, light: -1 }));
    const kx = 700, ky = lerp(560, 380, u);
    // Tom, low in frame, sitting in the snow; snow on his cap and shoulders; rises with the pull
    const ty = lerp(1080, 820, u);
    PT.portrait(g, TOM.D, 430, ty, .5, { yaw: .25, gaze: [.6, -.7], wide: .9, open: .3 + .12 * Math.abs(Math.sin(t * 10)), teeth: 1, lid: .78, browOut: .6, flush: .45, light: 1 });
    K.shape(g, [[250, ty - 230], [330, ty - 268], [440, ty - 276], [560, ty - 262], [620, ty - 230], [430, ty - 220]], { fill: 'rgba(250,250,248,.9)', lw: 3, tension: .5 });
    // the two hands: Karl's from above grips Tom's from below
    PT.handCU(g, kx, ky, 1.0, .25, { curl: [.3, .7, .75, .75, .75], skin: '#f0c8a6', cuffCol: '#3f4b3e', sleeve: '#6d7363', plainCuff: true });
    PT.handCU(g, kx - 40, ky + 360 + (ty - 1080) * .2, 1.0, Math.PI + .2, { curl: [.2, .7, .75, .75, .75], skin: '#efc29e', cuffCol: '#5c4d31', sleeve: '#7a6845', plainCuff: true });
    FR.snow(g, t, { n: 60, seed: 45, wind: 16, a: .7 });
  },
  grade: () => ({ mood: 'warm', lights: .7 }),
};

module.exports = [s21, s22, s23, s24, s25, s26, s27];
module.exports.capOnSnow = capOnSnow;
