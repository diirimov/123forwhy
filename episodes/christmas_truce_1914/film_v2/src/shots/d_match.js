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
const AC = require('../act');
const D = require('../deco');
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

// ================================================================ THE MATCH (36.36 - 45.45): a sports edit cut on the beat.
const RUNV = AC.gaitSpeed(AC.GAITS.run), JOGV = AC.gaitSpeed(AC.GAITS.jog);
// a runner: AC.gaitPose with planted feet; dir +1 runs to screen right (yaw PI/2), -1 left; fz: toward/away tweaks
const runner = (ch, gait, o = {}) => t => R.merge(AC.gaitPose(gait, t, { B: ch.B, ph: o.ph || 0 }), { yaw: o.yaw ?? Math.PI / 2, face: o.face ? (typeof o.face === 'function' ? o.face(t) : o.face) : laugh(t, o.seed || 1), hands: { l: 'fist', r: 'fist' } });
// a row of spectators along the touchline, both armies mixed, all reacting (cheer, capWave, clap, point, laugh)
function sideline(items, t, z, x0, x1, n, seed, o = {}) {
  for (let i = 0; i < n; i++) { const sd = (i + seed) % 2 ? 'brit' : 'germ', ch = CAST.trooper(sd, 150 + seed * 10 + i), x = lerp(x0, x1, i / Math.max(1, n - 1)) + (hash(i + seed) - .5) * 80;
    const gs = o.gest || [['clap', 'laugh'], ['capWave', 'talk'], ['laugh', 'clap'], ['point', 'watch'], ['cheer', 'laugh'], ['shoulder', 'laugh'], ['watch', 'clap'], ['talk', 'cheer']][(i * 3 + seed) % 8];
    items.push(L.actor(ch, x, z + (i % 2) * 90, AC.extra(ch, gs, { seed: 300 + seed * 10 + i, yaw: o.yaw ?? 0, every: 1.1 + hash(i) * .8, arg: (i % 2 ? 1 : -1) }), t)); }
}
const ballAt = (g2, V2, x, y, z, t, spin = 9) => { const [sx, sy, s] = V2.p(x, y, z); FR.football(g2, sx, sy, 35 * s, t * spin, V2.lw(s)); K.ellipse(g2, ...V2.p(x, 0, z).slice(0, 2), 30 * s, 6 * s, { fill: 'rgba(80,90,110,.3)', lw: 0 }); };

// ---------------------------------------------------------------- 21  36.36  caps thrown down for goalposts on the beats; the players bounce, stamp,
// rub their hands; Sarge sets the ball and starts his run-up on the drum roll (37.73)
const s21 = { id: 'goalposts', t0: b(20), mood: 'day',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: lerp(-30, 30, lt / 1.82), cy: 150, cz: 0, f: 1050, hy: 980 });
    const items = [];
    const KP = CAST.germ(60);
    items.push(L.actor(KP, 0, 1300, tt => R.merge(AC.extra(KP, 'stamp', { seed: 6, yaw: Math.PI })(tt), { arms: { l: { swing: .3, out: .55, elbow: .6 }, r: { swing: .3, out: .55, elbow: .6 } }, hands: { l: 'open', r: 'open' } }), t));
    const pl = [[-700, 2100, 'brit', 61, 'stamp'], [-300, 2600, 'germ', 62, 'warmHands'], [350, 2300, 'brit', 63, 'laugh'], [800, 2000, 'germ', 64, 'stamp'], [-1000, 2900, 'germ', 65, 'talk'], [1050, 2800, 'brit', 66, 'clap']];
    for (const [x, z, sd, i, gs] of pl) { const ch = CAST.trooper(sd, i); items.push(L.actor(ch, x, z, AC.extra(ch, gs, { seed: i, yaw: (hash(i) - .5) * .6 }), t)); }
    items.push(L.actor(KARL, 420, 1600, AC.extra(KARL, 'stamp', { seed: 3, yaw: -.4, over: tt => ({ face: { eyes: 'open', mouth: 'grin', brow: 'sly' }, arms: { l: { swing: .2, out: .45, elbow: .7 }, r: { swing: .2, out: .45, elbow: .7 } }, hands: { l: 'fist', r: 'fist' } }) }), t));
    items.push(L.actor(TOM, -380, 1700, AC.extra(TOM, 'clap', { seed: 4, yaw: .4, over: tt => ({ face: { eyes: 'open', mouth: 'grin', brow: 'raised' } }) }), t));
    sideline(items, t, 3500, -2400, 2400, 12, 1);
    // Sarge: places the ball, then the run-up (planted-feet run toward camera) from the drum roll
    const runUp = EV.roll_start ? EV.roll_start.find(x => x > 37) || b(20, 12) : b(20, 12);
    const sz = 3150 - (t > runUp ? JOGV * 1.2 * (t - runUp) : 0);
    items.push(L.actor(SARGE, 0, sz, t < runUp ? AC.extra(SARGE, 'watch', { seed: 2, over: tt => ({ face: { eyes: 'open', mouth: 'grin', brow: 'raised' }, lean: .1 }) }) : runner(SARGE, 'jog', { yaw: 0, face: { eyes: 'narrow', mouth: 'grin', brow: 'angry' } }), t));
    items.push({ z: 2760, draw: (g2, V2) => ballAt(g2, V2, 0, 34, 2760, 0, 0) });
    L.nml(g, t, V, { mood: 'day', sun: [860, 520, 44], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 4, stumps: 5, clear: (x, z) => z < 3600, items, fogA: .3, clutter: 14 });
    // the two caps: thrown in from the sides and landing on the first two kicks, close to the lens
    const k1 = b(20) + .06, k2 = EV.kick.find(x => x > b(20) + .3) || b(20, 4);
    const capIn = (x0, x1, y1, tl, kind) => { const u = clamp((t - tl + .35) / .35); const x = lerp(x0, x1, ease.o(u)), y = y1 - 420 * Math.sin(Math.PI * u) * (1 - u * .3); g.save(); g.translate(x, y); g.rotate((1 - u) * 5); capOnSnow(g, 0, 0, 2.2, kind, 5); g.restore(); snowPuff(g, x1, y1 + 10, 1.4, t - tl, 7); };
    capIn(-200, 150, 1640, k1, 'bcap'); capIn(1280, 930, 1660, k2, 'feld');
    FR.snow(g, t, { n: 40, seed: 41, wind: 10, a: .6 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 22  38.18  CRASH: the kick-off from a ground-level camera -- the boot, the ball
// rockets up, every head follows it
const s22 = { id: 'kickoff', t0: b(21), mood: 'day',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: 60, cz: 0, f: 1000, hy: 1360 });
    const items = [];
    const ring = [[-650, 1500, 'germ', 70], [-300, 2100, 'brit', 71], [320, 2000, 'germ', 72], [700, 1450, 'brit', 73], [0, 2700, 'germ', 74], [-1000, 2600, 'brit', 75], [1050, 2500, 'germ', 76]];
    const look = ease.o(clamp(lt / .5));
    for (const [x, z, sd, i] of ring) { const ch = CAST.trooper(sd, i); items.push(L.actor(ch, x, z, AC.extra(ch, i % 3 ? 'cheer' : 'capWave', { seed: i, yaw: -x / 2000, over: tt => ({ head: { pitch: -.35 * look, yaw: 0, roll: 0 }, face: { eyes: 'open', mouth: 'laugh', brow: 'raised', look: [0, -.8 * look] } }) }), t)); }
    items.push(L.actor(SARGE, -120, 700, AC.kickPose(SARGE, b(21) - .01, { side: 'r', high: 1.1, yaw: -.3, face: { eyes: 'closed', mouth: 'laugh', brow: 'raised' } }), t));
    L.nml(g, t, V, { mood: 'day', sun: [300, 380, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 3, stumps: 4, clear: (x, z) => z < 3600, items, fogA: .3, clutter: 14 });
    const u = clamp(lt / .9);
    const bx = lerp(470, 760, u), by = lerp(1250, -120, ease.o(u)), br = lerp(60, 26, u);
    for (let i = 1; i < 8; i++) { const uu = u - i * .03; if (uu < 0) break; K.ellipse(g, lerp(470, 760, uu), lerp(1250, -120, ease.o(uu)), 5, 5, { fill: K.rgba('#3a2a1a', .5 - i * .06), lw: 0 }); }
    FR.football(g, bx, by, br, lt * 14, 5);
    snowPuff(g, 470, 1300, 1.5, lt, 3);
    D.fgBank(g, 'day', 1700, t, { blur: 7, seed: 8, stake: false });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
  flash: (t, lt) => .4 * C.decay(lt, 10),
};

// ---------------------------------------------------------------- 22b  39.09  low angle: Karl takes the falling ball on his chest (beat), lets it
// drop to his boot (clap), juggles once, grins at Tom
const s22b = { id: 'chest_control', t0: b(21, 8), mood: 'day',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 60, cy: 90, cz: 0, f: 1150, hy: 1250 });
    const items = [];
    const tc = b(21, 8) + .23, tf = EV.clap.find(x => x > tc) || tc + .23;
    for (let i = 0; i < 4; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 120 + i); const x0 = -900 + i * 500; items.push(L.actor(ch, x0 + JOGV * (t - b(21, 8)) * (i % 2 ? 1 : -1) * .6, 2200 + i * 150, runner(ch, 'jog', { yaw: i % 2 ? Math.PI / 2 : -Math.PI / 2, ph: hash(i), seed: i }), t)); }
    sideline(items, t, 3600, -2200, 2200, 10, 2);
    const chest = tt => { const P = R.idle(tt, { B: KARL.B, seed: 3 }); const c = C.springHit(tt - tc, 4, 7), lift = ease.io(clamp((tt - tf + .1) / .12)) * (1 - ease.io(clamp((tt - tf - .15) / .2)));
      return R.merge(P, { yaw: -.25, lean: -.2 + .25 * ease.io(clamp((tt - tc) / .3)), bob: -10 * c, arms: { l: { swing: -.2, out: .9, elbow: .5 }, r: { swing: -.2, out: .9, elbow: .5 } }, hands: { l: 'open', r: 'open' },
        legs: { r: [-24, 14 + 90 * lift, 70 * lift] }, head: { pitch: tt < tc + .3 ? -.25 : .25, yaw: 0, roll: 0 }, face: { eyes: 'open', mouth: tt > tf ? 'grin' : 'o', brow: 'raised', look: [0, tt < tc + .3 ? -.7 : .5] } }); };
    items.push(L.actor(KARL, 60, 820, chest, t));
    // ball: falls onto the chest, drops to the boot, pops up again
    items.push({ z: 760, draw: (g2, V2) => { let y; if (t < tc) y = lerp(900, 330, ease.i(clamp((t - b(21, 8)) / (tc - b(21, 8))))); else if (t < tf) { const u = (t - tc) / (tf - tc); y = 330 + 40 * Math.sin(Math.PI * u * .5) - 250 * ease.i(u); } else { const u = clamp((t - tf) / .45); y = 80 + 300 * Math.sin(Math.PI * u); }
      ballAt(g2, V2, 30, y, 760, t, 4); } });
    L.nml(g, t, V, { mood: 'day', sun: [200, 520, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 3, stumps: 3, clear: (x, z) => z < 3000, items, fogA: .3, clutter: 12 });
    D.fgBank(g, 'day', 1690, t, { blur: 7, seed: 9, stakeX: 980 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 23a  40.00  high angle over the pitch: three quick passes on the woodblock
const s23a = { id: 'passes', t0: b(22), mood: 'day',
  draw(g, t, lt) {
    const V = new Wd.View({ cx: lerp(-80, 80, lt / .91), cy: 1500, cz: -500, f: 1050, hy: 260 });
    const items = [];
    const P = [[-380, 560], [300, 760], [-200, 1000], [460, 1250]];
    const passT = (EV.woodblock || []).filter(x => x >= b(22) - .01 && x < b(22) + .9);
    const pts = passT.length >= 3 ? passT : [b(22), b(22, 3), b(22, 6)];
    const who = [TOM, KARL, CAST.brit(130), CAST.germ(131)];
    who.forEach((ch, i) => { const [x, z] = P[i]; const drift = Math.sin(t * 2 + i) * 40; items.push(L.actor(ch, x + drift, z, i === 0 ? AC.kickPose(ch, pts[0], { yaw: .9, face: laugh(t, i) }) : i < 3 ? AC.kickPose(ch, pts[i], { yaw: i % 2 ? -.8 : .8, face: laugh(t, i) }) : AC.extra(ch, 'cheer', { seed: 131, yaw: -.6 }), t)); });
    // runners chasing across, both sides
    for (let i = 0; i < 6; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 132 + i), x0 = -1500 + i * 140, z = 620 + i * 130; items.push(L.actor(ch, x0 + RUNV * .55 * (t - b(22)), z, runner(ch, 'run', { ph: hash(i * 2), seed: i + 9 }), t)); }
    // the ball along the passes
    let seg = 0; for (let k = 0; k < 3; k++) if (t >= pts[k]) seg = k;
    const u = clamp((t - pts[seg]) / ((pts[seg + 1] || pts[seg] + .35) - pts[seg]));
    const a = P[seg], c = P[seg + 1];
    items.push({ z: lerp(a[1], c[1], u) - 30, draw: (g2, V2) => ballAt(g2, V2, lerp(a[0], c[0], u), 30 + 80 * Math.sin(Math.PI * u), lerp(a[1], c[1], u) - 30, t, 12) });
    sideline(items, t, 1700, -1500, 1500, 11, 3);
    L.nml(g, t, V, { mood: 'day', zFar: 3400, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 3, stumps: 2, clear: (x, z) => z < 2400, items, fogA: .2, clutter: 18, clouds: false });
    FR.snow(g, t, { n: 30, seed: 46, wind: 20, a: .5 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 23  40.91  side-on chase: everyone runs after the ball; a Tommy slips (on the
// beat), lands on his back; Hans doubles over laughing
const s23 = { id: 'running', t0: b(22, 8), mood: 'day',
  draw(g, t, lt) {
    const t0 = b(22, 8), v = RUNV * .62;
    const camX = 300 + v * .8 * (t - t0);
    const V = new Wd.View({ cx: camX, cy: 220, cz: 0, f: 1100, hy: 900 });
    const items = [];
    const slipT = b(22, 10);
    const runners = [[TOM, -40, 1050, 0], [KARL, 120, 1200, 1], [CAST.germ(80), -320, 1350, 2], [CAST.brit(81), 360, 1450, 3], [CAST.germ(82), -620, 1600, 4], [CAST.brit(83), 580, 1800, 5]];
    for (const [ch, x0, z, i] of runners) items.push(L.actor(ch, x0 + 300 + v * (t - t0), z, runner(ch, 'run', { ph: hash(i * 5), seed: i }), t));
    const bxw = 900 + v * (t - t0) + 60 * Math.sin(t * 3), byw = 30 + 120 * Math.abs(Math.sin((t - t0) * Math.PI / (BEAT)));
    items.push({ z: 1100, draw: (g2, V2) => ballAt(g2, V2, bxw, byw, 1100, t, 9) });
    // Hans, standing on the touchline (left foreground), helpless with laughter after the slip
    items.push(L.actor(HANS, camX - 380, 820, AC.extra(HANS, t > slipT + .2 ? 'bellyLaugh' : 'cheer', { seed: 7, yaw: .6 }), t));
    const SL = CAST.brit(84);
    items.push({ z: 900, draw: (g2, V2) => {
      const xw = 200 + 300 + v * (Math.min(t, slipT) - t0) + 160 * ease.o(clamp((t - slipT) / .4));
      const [sx, sy, s] = V2.p(xw, 0, 900);
      if (t < slipT) { L.fig(g2, SL, runner(SL, 'run', { seed: 7, ph: .3 }), sx, sy, s, t); return; }
      const u = clamp((t - slipT) / .32), up = ease.io(clamp((t - slipT - .45) / .35)), rot = -Math.PI / 2 * ease.back(u) * .98 * (1 - .55 * up);
      g2.save(); g2.translate(sx, sy - 20 * s * Math.sin(Math.PI * u)); g2.rotate(rot); g2.translate(-sx, -sy);
      L.fig(g2, SL, tt => R.merge(R.idle(tt, { B: SL.B, seed: 7 }), { yaw: Math.PI / 2, legs: { l: [24, 40, 60], r: [-24, 70, 90] }, arms: { l: { swing: .9, out: .9, elbow: .4 }, r: { swing: 1.1, out: .9, elbow: .4 } }, hands: { l: 'open', r: 'open' }, face: { eyes: u < 1 ? 'wide' : 'half', mouth: u < 1 ? 'o' : 'laugh', brow: 'raised' } }), sx, sy, s, t, { shadow: false });
      g2.restore();
      snowPuff(g2, sx, sy, s * 1.6, t - slipT - .2, 5);
    } });
    sideline(items, t, 2600, camX - 1800, camX + 1800, 10, 4);
    L.nml(g, t, V, { mood: 'day', sun: [900, 460, 40], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 5, stumps: 5, clear: (x, z) => z < 2400, items, fogA: .3, clutter: 16 });
    D.fgBank(g, 'day', 1700, t, { blur: 7, seed: 10, stake: false });
    FR.snow(g, t, { n: 40, seed: 42, wind: -60, a: .6 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 24  41.82  Karl dribbles straight at us, weaving; Tom slides in on the beat; the
// ball pops loose in a spray of snow and Karl tumbles over, laughing
const s24 = { id: 'tackle', t0: b(23), mood: 'day',
  draw(g, t, lt) {
    const tackle = b(23, 6), V = new Wd.View({ cx: 0, cy: 190, cz: 0, f: 1100, hy: 920 });
    const items = [];
    const kz = lerp(1700, 760, clamp((Math.min(t, tackle + .1) - b(23)) / 1.0)), weave = 90 * Math.sin((t - b(23)) * 6);
    const hop = Math.sin(Math.PI * clamp((t - tackle + .08) / .42)), fall = 0;
    items.push({ z: kz, draw: (g2, V2) => { const [sx, sy, s] = V2.p(120 + weave, 0, kz); g2.save(); g2.translate(0, -150 * s * hop);
      L.fig(g2, KARL, tt => R.merge(runner(KARL, 'jog', { yaw: -.1 + .25 * Math.cos((tt - b(23)) * 6), face: tt > tackle ? { eyes: 'wide', mouth: 'laugh', brow: 'raised' } : { eyes: 'narrow', mouth: 'grin', brow: 'sly' } })(tt), hop > 0 ? { arms: { l: { swing: .9, out: .9, elbow: .3 }, r: { swing: 1, out: .9, elbow: .3 } }, hands: { l: 'open', r: 'open' }, legs: { l: [30, 80 * hop, 40], r: [-30, 60 * hop, -30] } } : {}), sx, sy, s, t); g2.restore(); } });
    const loose = clamp((t - tackle) / .7);
    items.push({ z: kz - 80, draw: (g2, V2) => { const bx = 100 + weave + 40 * Math.sin(t * 10) - 1000 * ease.o(loose), by = 22 + (loose > 0 ? 300 * Math.sin(Math.PI * loose) : 30 * Math.abs(Math.sin(t * 10))); ballAt(g2, V2, bx, by, kz - 80, t, 12); } });
    const sl = ease.o3(clamp((t - tackle + .28) / .32));
    items.push({ z: kz - 40, draw: (g2, V2) => {
      const [sx, sy, s] = V2.p(lerp(-1300, -40, sl), 0, kz - 40);
      g2.save(); g2.translate(sx, sy); g2.rotate(-.45 * sl); g2.translate(-sx, -sy);
      L.fig(g2, TOM, tt => R.merge(R.idle(tt, { B: TOM.B, seed: 4 }), { yaw: Math.PI / 2, legs: { r: [-24, 40, 150], l: [24, 20, -20] }, knees: { l: .9, r: .05 }, arms: { l: { swing: -.9, out: .7, elbow: .4 }, r: { swing: .2, out: .9, elbow: .5 } }, hands: { l: 'open', r: 'open' }, face: { eyes: 'narrow', mouth: 'grin', brow: 'angry' } }), sx, sy, s, t, { shadow: false });
      g2.restore();
      if (t > tackle - .1) snowPuff(g2, sx + 60 * s, sy, s * 2, t - tackle + .1, 9);
    } });
    for (let i = 0; i < 5; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 90 + i); const x = -1000 + i * 500, z = 2300 + 200 * (i % 2); items.push(L.actor(ch, x, z - JOGV * .5 * lt, runner(ch, 'jog', { yaw: Math.PI - (x / 3000), seed: i, ph: hash(i) }), t)); }
    sideline(items, t, 3500, -2200, 2200, 11, 5);
    L.nml(g, t, V, { mood: 'day', sun: [200, 420, 40], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 5, stumps: 5, clear: (x, z) => z < 2800, items, fogA: .3, clutter: 14 });
    D.fgBank(g, 'day', 1720, t, { blur: 7, seed: 11, stakeX: 60 });
    FR.snow(g, t, { n: 40, seed: 43, wind: 20, a: .6 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
  flash: (t, lt) => .25 * C.decay(t - b(23, 6), 12) * (t > b(23, 6) ? 1 : 0),
};

// ---------------------------------------------------------------- 24b  43.18  the toms fill: Sarge (behind the play) sets up Tom -- Tom's wind-up
// in a low three-quarter; the strike lands on the downbeat 43.64
const s24b = { id: 'the_shot', t0: b(23, 12), mood: 'day',
  draw(g, t, lt) {
    const tk = b(24) - .01, V = new Wd.View({ cx: -40, cy: 100, cz: 0, f: 1150, hy: 1280 });
    const items = [];
    items.push(L.actor(TOM, -60, 780, AC.kickPose(TOM, tk, { side: 'r', yaw: .55, face: { eyes: 'narrow', mouth: 'grin', brow: 'angry' } }), t));
    items.push({ z: 700, draw: (g2, V2) => ballAt(g2, V2, 60, 34 + 14 * Math.abs(Math.sin(t * 12)) * (t < tk - .2 ? 1 : 0), 700, t, t < tk ? 3 : 20) });
    for (let i = 0; i < 4; i++) { const ch = CAST.trooper(i % 2 ? 'germ' : 'brit', 140 + i); items.push(L.actor(ch, 700 - i * 520, 1700 + i * 160, runner(ch, 'run', { yaw: .35, seed: i, ph: hash(i * 3) }), t)); }
    sideline(items, t, 3200, -2000, 2000, 10, 6);
    L.nml(g, t, V, { mood: 'day', sun: [860, 600, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 3, stumps: 3, clear: (x, z) => z < 2600, items, fogA: .3, clutter: 12 });
    D.fgBank(g, 'day', 1730, t, { blur: 7, seed: 12, stake: false });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 25  43.64  from behind the caps: the ball comes at us, the keeper dives full
// length (on the woodblock), the ball flies between the caps
const s25 = { id: 'goal', t0: b(24), mood: 'day',
  draw(g, t, lt) {
    const dive = b(24) + .3, cross = (EV.woodblock || []).find(x => x > b(24) + .5) || b(24, 6);
    const V = new Wd.View({ cx: 0, cy: 150, cz: 0, f: 1050, hy: 980 });
    const items = [];
    const KP = CAST.germ(60);
    const dv = ease.o3(clamp((t - dive) / .3));
    items.push({ z: 900, draw: (g2, V2) => { const [sx, sy, s] = V2.p(lerp(0, -380, dv), 0, 900);
      g2.save(); g2.translate(sx, sy - 160 * s * Math.sin(Math.PI * clamp(dv * 1.1))); g2.rotate(-1.25 * dv); g2.translate(-sx, -sy);
      L.fig(g2, KP, tt => R.merge(R.idle(tt, { B: KP.B, seed: 6 }), { yaw: Math.PI, arms: { l: { hand: [lerp(60, 130, dv), lerp(150, 330, dv), 30] }, r: { hand: [lerp(-60, 50, dv), lerp(150, 340, dv), 30] } }, hands: { l: 'open', r: 'open' }, legs: { l: [44, 14, 0], r: [-30, 14 + 70 * dv, 0] } }), sx, sy, s, t, { shadow: false });
      g2.restore(); } });
    items.push(L.actor(TOM, -220, 2300, AC.extra(TOM, 'cheer', { seed: 4, yaw: .1, over: tt => tt < cross ? { arms: { l: { swing: .2, out: .5, elbow: .5 }, r: { swing: .2, out: .5, elbow: .5 } }, face: { eyes: 'wide', mouth: 'o', brow: 'raised' } } : {} }), t));
    for (let i = 0; i < 6; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 100 + i); items.push(L.actor(ch, -1100 + i * 420, 2700 + 260 * (i % 3), AC.extra(ch, t > cross ? (i % 2 ? 'cheer' : 'capWave') : 'watch', { seed: 100 + i, yaw: 0, arg: [0, -.2] }), t)); }
    sideline(items, t, 3600, -2400, 2400, 11, 7);
    const u = clamp((t - b(24)) / (cross - b(24)));
    if (t < cross) items.push({ z: lerp(2250, 700, u), draw: (g2, V2) => ballAt(g2, V2, lerp(-200, 200, u), 40 + 300 * Math.sin(Math.PI * u * .8), lerp(2250, 700, u), t, 10) });
    L.nml(g, t, V, { mood: 'day', sun: [860, 520, 44], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 4, stumps: 5, clear: (x, z) => z < 3600, items, fogA: .3, clutter: 12 });
    capOnSnow(g, 150, 1640, 2.2, 'bcap', 5); capOnSnow(g, 930, 1660, 2.2, 'feld', 5);
    if (t > cross) { const v = clamp((t - cross) / .3); FR.football(g, lerp(700, 600, v), lerp(1100, 1760, v), lerp(70, 120, v), t * 10, 6); snowPuff(g, 610, 1800, 2.2, t - cross - .2, 4); }
  },
  grade: () => ({ mood: 'day', lights: .6 }),
  flash: (t, lt) => { const c = (EV.woodblock || []).find(x => x > b(24) + .5) || b(24, 6); return t > c ? .3 * C.decay(t - c, 10) : 0; },
};

// ---------------------------------------------------------------- 25b  44.55  ground level: the ball rolls to rest in the snow beside the cap; boots
// run in from both sides, a cap drops into the snow on the clap -- then the hook returns
const s25b = { id: 'ball_ecu', t0: b(24, 8), mood: 'day',
  draw(g, t, lt) {
    L.bgBlur(g, 12, g2 => { const V = new Wd.View({ cx: 0, cy: 60, cz: 0, f: 1100, hy: 1100 }); const items = [];
      for (let i = 0; i < 8; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 160 + i); items.push(L.actor(ch, -1600 + i * 450, 1500 + 200 * (i % 3), AC.extra(ch, i % 2 ? 'cheer' : 'capWave', { seed: 160 + i }), t)); }
      L.nml(g2, t, V, { mood: 'day', sun: [300, 560, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 3, stumps: 3, items, clutter: 8 }); });
    const roll = ease.o3(clamp(lt / .6));
    // snow surface close to the lens
    K.shape(g, [[-100, 1320], [300, 1300], [700, 1330], [1180, 1310], [1180, H + 50], [-100, H + 50]], { fill: '#f1ece2', lw: 5, tension: .5, inner: g2 => { PT.soft(g2, 540, 1700, 700, 300, '#c4c6cc', .5); } });
    for (const [x, sd] of [[120, 1], [980, 2], [420, 3]]) D.tufts(g, x, 1350 + sd * 8, 3, 'day', sd + 40, { t });
    capOnSnow(g, 250, 1520, 3.2, 'bcap', 6);
    // ball rolling in from the right, settling
    const bx = lerp(1250, 640, roll), rot = -(1 - roll) * 9;
    PT.soft(g, bx, 1560, 120, 22, '#8a8c96', .4); FR.football(g, bx, 1480, 95, rot, 6, { snow: true });
    // a cap thrown in lands on the clap
    const tc = EV.clap.find(x => x > b(24, 8)) || b(24, 12); const cu = clamp((t - tc + .3) / .3);
    if (cu > 0) { g.save(); g.translate(lerp(600, 820, cu), lerp(-100, 1600, ease.i(cu))); g.rotate((1 - cu) * 6); capOnSnow(g, 0, 0, 2.4, 'feld', 5); g.restore(); snowPuff(g, 820, 1610, 2, t - tc, 13); }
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
    for (let i = 0; i < 6; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 112 + i); const ex = AC.extra(ch, [['cheer', 'clap'], ['capWave', 'laugh'], ['clap', 'cheer'], ['laugh', 'capWave'], ['cheer', 'laugh'], ['shoulder', 'cheer']][i], { seed: 112 + i, every: 1.2, yaw: (hash(i) - .5) }); items.push(L.actor(ch, -1200 + i * 480, 2300 + 200 * (i % 2), tt => R.merge(ex(tt), { bob: -jump(tt, i * .13) }), t)); }
    sideline(items, t, 3400, -2400, 2400, 11, 8);
    L.nml(g, t, V, { mood: 'day', sun: [540, 480, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 4, stumps: 5, clear: (x, z) => z < 3200, items, fogA: .3, clutter: 14 });
    D.fgBank(g, 'day', 1700, t, { blur: 7, seed: 15, stake: false });
    // caps flung up on the first beat, tumbling back down
    for (let i = 0; i < 7; i++) { const u = clamp((lt - .02 - i * .04) / 1.6); if (u <= 0 || u >= 1) continue; const x = 150 + i * 130 + 40 * Math.sin(i), y = 900 - 900 * Math.sin(Math.PI * u) + 200 * u;
      g.save(); g.translate(x, y); g.rotate(u * 8 + i); capOnSnow(g, 0, 0, .9, i % 2 ? 'feld' : 'bcap', 4); g.restore(); }
    FR.snow(g, t, { n: 60, seed: 44, wind: 20, a: .7 });
  },
  grade: () => ({ mood: 'warm', lights: .7 }),
  flash: (t, lt) => .45 * C.decay(lt, 8),
};

// ---------------------------------------------------------------- 27  47.27  Tom sits in the snow after the celebration pile-up; Karl reaches down,
// grips his hand and hauls him to his feet on the beat; both laughing. Full bodies, side-on.
const s27 = { id: 'help_up', t0: b(26), mood: 'warm',
  draw(g, t, lt) {
    const pull = b(26, 8), u = ease.io(clamp((t - pull) / .5));
    const V = new Wd.View({ cx: lerp(-20, 20, lt / 1.82), cy: 230, cz: 0, f: 1150, hy: 850 });
    const items = [];
    const zP = 700;
    // Karl: leans in, right hand low and forward, then straightens as he pulls
    const reach = ease.io(clamp((t - b(26) - .3) / .5));
    items.push(L.actor(KARL, 150, zP, tt => { const uu = ease.io(clamp((tt - pull) / .5)), rr = ease.io(clamp((tt - b(26) - .3) / .5));
      return R.merge(R.idle(tt, { B: KARL.B, seed: 3 }), { yaw: -Math.PI / 2 + .15, lean: lerp(.05, .42, rr) * (1 - uu) + .02 * uu, bob: -lerp(0, 16, rr) * (1 - uu),
        legs: { l: [30, 14, lerp(10, 50, rr) * (1 - uu)], r: [-30, 14, lerp(0, -40, rr) * (1 - uu)] },
        arms: { r: { hand: [lerp(-30, -22, uu), lerp(110, 120, uu) - 70 * rr * (1 - uu), lerp(60, 110, rr)] }, l: { hand: [40, 90, 40] } }, hands: { r: 'grip', l: 'relaxed' },
        head: { pitch: .25 * (1 - uu), yaw: 0, roll: 0 }, face: { eyes: 'half', mouth: 'laugh', brow: 'raised' } }); }, t));
    // Tom: sitting in the snow (legs out), right arm up to Karl, rises with the pull
    items.push(L.actor(TOM, -150, zP + 10, tt => { const uu = ease.io(clamp((tt - pull) / .5)), rr = ease.io(clamp((tt - b(26) - .3) / .5));
      const P = AC.sitPose(TOM, uu, { yaw: Math.PI / 2 - .15, seed: 4 })(tt);
      return R.merge(P, { arms: { r: { hand: [-26, lerp(140, 120, uu) + 40 * rr * (1 - uu), lerp(80, 110, rr)] }, l: { hand: [30, lerp(30, 90, uu), lerp(-20, 30, uu)] } }, hands: { r: 'grip', l: 'open' },
        head: { pitch: -.25 * (1 - uu), yaw: 0, roll: 0 }, face: { eyes: Math.sin(tt * 9) > 0 ? 'half' : 'closed', mouth: 'laugh', brow: 'raised' } }); }, t));
    // others around them still celebrating
    for (let i = 0; i < 7; i++) { const ch = CAST.trooper(i % 2 ? 'brit' : 'germ', 170 + i); items.push(L.actor(ch, -1500 + i * 480, 1500 + 260 * (i % 3), AC.extra(ch, [['laugh', 'clap'], ['capWave', 'laugh'], ['talk', 'laugh'], ['cheer', 'clap'], ['shoulder', 'laugh'], ['point', 'laugh'], ['drink', 'laugh']][i], { seed: 170 + i, yaw: (hash(i) - .5) * 1.2, every: 1.4, arg: -1 }), t)); }
    items.push({ z: zP - 200, draw: (g2, V2) => { const [x, y, s2] = V2.p(-420, 0, zP - 200); capOnSnow(g2, x, y, s2 * .9, 'bcap', V2.lw(s2)); } });
    L.nml(g, t, V, { mood: 'day', sun: [860, 480, 50], zFar: 5200, trees: L.treeRow(7, -2400, 2400, null, 2), craters: 3, stumps: 3, clear: (x, z) => z < 2600, items, fogA: .3, clutter: 14 });
    snowPuff(g, ...V.p(-150, 0, zP).slice(0, 2), 1.6, t - pull, 21);
    D.fgBank(g, 'day', 1700, t, { blur: 7, seed: 14, stake: false });
    FR.snow(g, t, { n: 50, seed: 45, wind: 16, a: .7 });
  },
  grade: () => ({ mood: 'warm', lights: .7 }),
};

module.exports = [s21, s22, s22b, s23a, s23, s24, s24b, s25, s25b, s26, s27];
module.exports.capOnSnow = capOnSnow;
