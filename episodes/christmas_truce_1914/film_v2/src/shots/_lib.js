// shared shot helpers for THE CHRISTMAS TRUCE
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
const { clamp, lerp, ease, W, H, noise, hash, BEAT } = C;

const LAG_A = .07, LAG_B = .16;
// draw a figure in screen space from a pose function (follow-through from sampling the pose in the past)
function fig(g, ch, poseFn, x, y, s, t, o = {}) {
  PS.drawPerson(g, ch, poseFn(t), { x, y, s, lw: o.lw ?? clamp(2.4 + 1.3 * s, 2.4, 9), lagA: poseFn(t - LAG_A), lagB: poseFn(t - LAG_B), t, ...o });
}
// world-space actor item (for Wd.drawItems)
function actor(ch, x, z, poseFn, t, o = {}) {
  return { z, draw: (g, V) => { const [sx, sy, s] = V.p(x, o.yOff || 0, z); if (sx < -600 || sx > W + 600) return;
    PS.drawPerson(g, ch, poseFn(t), { x: sx, y: sy, s: s * (o.sMul || 1), lw: o.lw ?? V.lw(s), lagA: poseFn(t - LAG_A), lagB: poseFn(t - LAG_B), t, ...o }); } };
}
// head position of a figure drawn with fig/actor (approximate: mouth), for breath clouds
const mouthOf = (x, y, s, ch) => [x, y - 390 * s * (ch.k || 1)];

// poses ---------------------------------------------------------------------------------------------------
const idle = (ch, o = {}) => t => R.merge(R.idle(t, { B: ch.B, seed: o.seed || 1 }), { yaw: o.yaw ?? 0, face: o.face || {}, hands: o.hands || { l: 'relaxed', r: 'relaxed' }, ...(o.extra ? o.extra(t) : {}) });
const cold = (ch, o = {}) => t => {    // hunched in the cold: arms crossed / hands in armpits, a shiver
  const P = R.merge(R.idle(t, { B: ch.B, seed: o.seed || 1 }), { yaw: o.yaw ?? 0, lean: .08, bob: -4 + Math.sin(t * 2) * 1.5,
    arms: { l: { hand: [30, 105, 52] }, r: { hand: [-32, 98, 56] } }, hands: { l: 'fist', r: 'fist' },
    head: { pitch: .12, yaw: (o.look ?? 0) + noise(t * .5 + (o.seed || 0)) * .12, roll: 0 }, tremble: .25 + .2 * Math.max(0, Math.sin(t * 1.3 + (o.seed || 0))), face: o.face || { eyes: 'half', mouth: 'closed', brow: 'worry' } });
  return P;
};
const walkPose = (ch, o = {}) => t => {
  const ph = (((t - (o.t0 || 0)) / (2 * BEAT)) % 1 + 1) % 1;
  return R.merge(R.walk(ph, { B: ch.B, stride: o.stride ?? 70, bob: o.bob ?? 5, arm: o.arm ?? .4 }), { yaw: o.yaw ?? 0, face: o.face || {}, hands: o.hands || { l: 'relaxed', r: 'relaxed' }, ...(o.extra ? o.extra(t) : {}) });
};

// scenes -----------------------------------------------------------------------------------------------------
// no man's land seen from a View: sky, horizon, snow ground, the German line with its trees, wire, craters
function nml(g, t, V, o = {}) {
  const mood = o.mood || 'night';
  FR.sky(g, mood, V.hy, t, { moon: o.moon, sun: o.sun, stars: o.stars, starA: o.starA, clouds: o.clouds });
  FR.horizon(g, V.hy, mood, { shift: -V.cx * .1, t, seed: o.hSeed || 9, churchX: o.churchX, farmX: o.farmX });
  E.fog(g, V.hy - 60, 160, t, { col: FR.pal(mood).haze, a: o.fogA ?? .35, speed: 8 });
  FR.ground(g, V, mood, { seed: o.gSeed || 31, n: o.marks ?? 80 });
  const items = FR.lineItems(mood, { t, zFar: o.zFar ?? 5200, trees: o.trees, lanterns: o.lanterns, wires: o.wires, craters: o.craters, stumps: o.stumps, clear: o.clear, seed: o.seed || 17 });
  if (o.clutter !== false) items.push(...require('../deco').clutterItems(mood, { zFar: o.zFar ?? 5200, n: o.clutter ?? 40, clear: o.clear, seed: (o.seed || 17) + 5 }));
  if (o.items) items.push(...o.items);
  Wd.drawItems(g, V, items);
  if (o.lowFog !== false) E.fog(g, V.p(0, 0, 1400)[1] - 40, 120, t, { col: FR.pal(mood).haze, a: o.lowFogA ?? .22, speed: 14, off: 300 });
}
// German parapet Christmas trees spread along the far line; each lights on its own bell/time
const treeRow = (n, x0, x1, litFn, seed = 1) => Array.from({ length: n }, (_, i) => ({ x: lerp(x0, x1, i / (n - 1)) + (hash(i + seed) - .5) * 120, h: 90 + hash(i * 3 + seed) * 50, lit: litFn ? (t => litFn(t, i)) : 1 }));

// a blurred background plate for close-ups
function bgBlur(g, px, fn) { PO.blurred(g, px, fn); }

// the inside of a trench, looking at the rear wall (parados) with the night sky above; for over-the-parapet reverse shots
function trenchBack(g, t, o = {}) {
  const mood = o.mood || 'night';
  FR.trenchWall(g, { mood, side: o.side || 'brit', t, wallTop: o.wallTop ?? 760, floor: o.floor ?? 1500, lw: o.lw ?? 4.6, dip: o.dip,
    beyond: (g2, top) => { FR.sky(g2, mood, top + 120, t, { moon: o.moon, clouds: o.clouds }); FR.horizon(g2, top + 110, mood, { t, seed: 5, smoke: false }); if (o.beyond) o.beyond(g2, top); },
    deco: o.deco });
}

module.exports = { fig, actor, mouthOf, idle, cold, walkPose, nml, treeRow, bgBlur, trenchBack, LAG_A, LAG_B };
