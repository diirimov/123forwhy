// act: the performance library for V2 -- locomotion with planted feet, running with a flight phase, kicks, sitting,
// and a vocabulary of small human gestures so that every man in the background is doing something (talking, laughing,
// smoking, warming his hands, stamping, pointing, cheering, showing a photograph...). Every function is a pure
// function of t (and a seed), so frames stay deterministic. Personas vary timing and amplitude: no clones.
'use strict';
const C = require('./core');
const R = require('./rig');
const { clamp, lerp, ease, TAU, noise, hash, BEAT } = C;
const B0 = R.BODY.adult;

// ---------------------------------------------------------------- persona: per-seed variation
function persona(seed) {
  const h = k => hash(seed * 7.31 + k * 3.17);
  return { seed, ph: h(1), energy: .75 + .5 * h(2), tilt: (h(3) - .5) * .12, lean: (h(4) - .5) * .06, speed: .85 + .3 * h(5), blink: 2.2 + 2.5 * h(6), hand: h(7) < .5 ? 'l' : 'r', nod: .6 + .8 * h(8) };
}

// heading in the x-z ground plane -> yaw (yaw 0 faces the camera, +PI/2 faces screen right)
const yawFor = (dx, dz) => Math.atan2(dx, -dz);

// ---------------------------------------------------------------- locomotion
// cycle: seconds per two steps. stride: world units per step. Body speed = stride / (stance * cycle) keeps the stance
// foot planted (no sliding).
const GAITS = {
  stroll: { cycle: 2 * BEAT * 1.25, stride: 54, stance: .62, lift: 12, bob: 4, arm: .25, lean: .04, elbow: .3 },
  walk: { cycle: 2 * BEAT, stride: 68, stance: .6, lift: 18, bob: 6, arm: .4, lean: .05, elbow: .3 },
  march: { cycle: 2 * BEAT, stride: 74, stance: .58, lift: 24, bob: 7, arm: .55, lean: .03, elbow: .2 },
  jog: { cycle: 1.5 * BEAT, stride: 92, stance: .45, lift: 34, bob: 10, arm: .75, lean: .2, elbow: 1.2 },
  run: { cycle: BEAT, stride: 118, stance: .36, lift: 46, bob: 13, arm: .95, lean: .34, elbow: 1.45 },
  trudge: { cycle: 2 * BEAT * 1.3, stride: 50, stance: .66, lift: 10, bob: 3, arm: .15, lean: .12, elbow: .35 },
};
const gaitSpeed = G => G.stride / (G.stance * G.cycle);
// pose of a gait at time t (phase offset in cycles)
function gaitPose(gait, t, o = {}) {
  const G = typeof gait === 'string' ? GAITS[gait] : gait;
  const ph = ((t / G.cycle + (o.ph || 0)) % 1 + 1) % 1;
  const P = R.walk(ph, { B: o.B || B0, stride: G.stride, stance: G.stance, lift: G.lift, bob: G.bob, arm: G.arm, lean: G.lean, elbow: G.elbow, sway: o.sway ?? 4 });
  if (G.elbow > 1) for (const s of ['l', 'r']) {   // pumping, bent arms; heel kicks up behind in the swing phase
    const u = (ph + (s === 'l' ? 0 : .5)) % 1, a = Math.sin(TAU * u - .4);
    P.arms[s] = { swing: -.55 * a * G.arm, out: .2, elbow: 1.55 + .35 * Math.max(0, -a) };
    if (u > G.stance) { const w = (u - G.stance) / (1 - G.stance), k = Math.sin(Math.PI * w) * (1 - w * .6); P.legs[s][1] += G.lift * .9 * k; P.legs[s][2] -= G.stride * .35 * k; }
  }
  return P;
}
// a mover: travels from p0 to p1 (world x,z) starting at t0 with the gait's real speed, then stops (settles to idle)
function mover(ch, p0, p1, t0, o = {}) {
  const G = typeof o.gait === 'string' ? GAITS[o.gait] : (o.gait || GAITS.walk);
  const dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz) || 1, v = gaitSpeed(G) * (o.speedMul || 1);
  const dur = L / v, yaw = o.yaw ?? yawFor(dx, dz);
  const pos = t => { const u = clamp((t - t0) / dur); return [p0[0] + dx * u, p0[1] + dz * u]; };
  const pose = t => {
    const moving = t >= t0 && t < t0 + dur;
    let P = moving ? gaitPose(G, t - t0, { B: ch.B, ph: o.ph || 0 }) : R.idle(t, { B: ch.B, seed: o.seed || 1 });
    if (!moving && t >= t0 + dur) { const k = clamp((t - t0 - dur) / .3); if (k < 1) P = R.blend(gaitPose(G, dur, { B: ch.B, ph: o.ph || 0 }), P, ease.io(k)); }
    P = R.merge(P, { yaw: (t >= t0 + dur && o.endYaw != null) ? lerp(yaw, o.endYaw, ease.io(clamp((t - t0 - dur) / .4))) : yaw });
    if (o.face) P.face = typeof o.face === 'function' ? o.face(t) : o.face;
    if (o.hands) P.hands = o.hands; else P.hands = { l: G.elbow > 1 ? 'fist' : 'relaxed', r: G.elbow > 1 ? 'fist' : 'relaxed' };
    if (o.extra) P = R.merge(P, o.extra(t, moving));
    return P;
  };
  return { pos, pose, dur, yaw, speed: v };
}

// ---------------------------------------------------------------- one-shot actions
// a kick: wind-up (back-swing) -> strike at tk -> follow-through. side: kicking leg 'r'|'l'
function kickPose(ch, tk, o = {}) {
  return t => {
    const d = t - tk, sd = o.side || 'r', sg = sd === 'l' ? 1 : -1;
    const wind = ease.io(clamp((d + .28) / .2)) * (1 - ease.o(clamp((d + .06) / .06)));
    const strike = ease.o3(clamp((d + .05) / .1));
    const rec = ease.io(clamp((d - .25) / .35));
    const P = R.idle(t, { B: ch.B, seed: o.seed || 1 });
    const legZ = lerp(lerp(0, -70, wind), 150, strike * (1 - rec)), legY = B0.foot + lerp(lerp(0, 60, wind), 150 * (o.high ?? 1), strike * (1 - rec));
    P.legs = { ...P.legs, [sd]: [sg * (B0.hipW + 2), legY, legZ], [sd === 'l' ? 'r' : 'l']: [-sg * (B0.hipW + 8), B0.foot, -6] };
    P.lean = -.12 * strike * (1 - rec) + .1 * wind;
    P.twist = sg * .25 * strike * (1 - rec);
    P.arms = { l: { swing: lerp(.2, -.5, strike) * (1 - rec), out: .25 + .7 * strike * (1 - rec), elbow: .4 }, r: { swing: lerp(-.2, .7, strike) * (1 - rec), out: .25 + .7 * strike * (1 - rec), elbow: .4 } };
    P.bob = -6 * strike * (1 - rec);
    P.yaw = o.yaw ?? 0;
    P.face = o.face || { eyes: strike > .2 && strike < .9 ? 'narrow' : 'open', mouth: d > .1 ? 'grin' : 'closed', brow: 'angry' };
    P.hands = { l: 'open', r: 'open' };
    return P;
  };
}
// sitting on the ground (legs forward, knees up), u: 0 sitting .. 1 standing (for help-up)
function sitPose(ch, u = 0, o = {}) {
  return t => {
    const P = R.idle(t, { B: ch.B, seed: o.seed || 1 });
    const k = ease.io(clamp(u));
    const sitBob = -B0.hip + 62;
    P.bob = lerp(sitBob, 0, k) + (k > 0 && k < 1 ? 10 * Math.sin(Math.PI * k) : 0);
    P.legs = { l: [B0.hipW + 14, B0.foot, lerp(150, 4, k)], r: [-(B0.hipW + 10), B0.foot, lerp(170, -4, k)] };
    P.knees = { l: .35 * (1 - k), r: .25 * (1 - k) };
    P.lean = lerp(-.18, .08, k) + .25 * Math.sin(Math.PI * k);
    P.yaw = o.yaw ?? 0;
    return P;
  };
}

// ---------------------------------------------------------------- gestures: return partial poses to merge over idle
// all arms in chest-local coords: x = character's left (+), y = height above the pelvis (shoulder ~150, mouth ~200), z = forward
const GEST = {
  talk(t, p) {   // one hand gestures in loose arcs, head nods with the phrases
    const s = p.hand, sg = s === 'l' ? 1 : -1, w = t * 2.1 * p.speed + p.ph * 9;
    const hand = [sg * (34 + 18 * Math.sin(w)), 92 + 22 * Math.sin(w * 1.7 + 1) * p.energy, 74 + 22 * Math.cos(w * .9)];
    return { arms: { [s]: { hand } }, hands: { [s]: Math.sin(w * 1.3) > .2 ? 'open' : 'relaxed' }, head: { yaw: .12 * Math.sin(w * .5), pitch: .05 * Math.sin(w * 2.2) * p.nod, roll: p.tilt },
      face: { eyes: 'open', mouth: Math.sin(t * 11 + p.ph * 5) > -.1 ? 'talk' : 'smile', brow: Math.sin(w * .7) > .5 ? 'raised' : 'neutral' } };
  },
  listen(t, p) {
    const n = Math.sin(t * TAU / (BEAT * 2) + p.ph * 6);
    return { head: { pitch: .06 * Math.max(0, n) * p.nod, roll: p.tilt + .06, yaw: .05 * Math.sin(t * .7) }, face: { eyes: 'open', mouth: 'smile', brow: 'raised' } };
  },
  laugh(t, p) {   // lean back, shoulders bounce, a hand to the belly
    const b = Math.abs(Math.sin(t * 9 * p.speed + p.ph * 7));
    return { lean: -.1 - .04 * b, bob: -2 + 4 * b, shrug: 5 * b, arms: { [p.hand]: { hand: [(p.hand === 'l' ? 1 : -1) * 18, 62, 60] } }, hands: { [p.hand]: 'open' },
      head: { pitch: -.18 - .05 * b, roll: p.tilt, yaw: 0 }, face: { eyes: 'half', mouth: 'laugh', brow: 'raised' } };
  },
  bellyLaugh(t, p) {   // doubled over, slapping his knee
    const b = Math.abs(Math.sin(t * 8 + p.ph * 7)), slap = Math.max(0, Math.sin(t * 8 / 2 + p.ph));
    return { lean: .32 + .05 * b, bob: -10, arms: { r: { hand: [-40, -10 + 20 * slap, 90] }, l: { hand: [30, 40, 60] } }, hands: { l: 'open', r: 'open' },
      head: { pitch: -.3, roll: .1, yaw: 0 }, face: { eyes: 'closed', mouth: 'laugh', brow: 'raised' } };
  },
  smoke(t, p) {   // the cigarette rises to the lips every few seconds
    const per = 3.2 + p.ph, u = ((t + p.ph * per) % per) / per, up = u < .35 ? Math.sin(Math.PI * u / .35) : 0;
    const s = p.hand, sg = s === 'l' ? 1 : -1;
    return { arms: { [s]: { hand: [sg * lerp(30, 8, up), lerp(84, 168, up), lerp(52, 44, up)] }, [s === 'l' ? 'r' : 'l']: { hand: [-sg * 20, 78, 46] } },
      hands: { [s]: 'grip' }, head: { pitch: .05 - .1 * up, yaw: .1 * Math.sin(t * .4), roll: p.tilt }, face: { eyes: up > .5 ? 'half' : 'open', mouth: up > .5 ? 'o' : 'closed' }, _ember: up };
  },
  warmHands(t, p) {   // hands cupped at the mouth, rubbing
    const r = Math.sin(t * 14 + p.ph * 4);
    return { arms: { l: { hand: [10 + 6 * r, 150, 70] }, r: { hand: [-10 + 6 * r, 148, 72] } }, hands: { l: 'open', r: 'open' }, shrug: 6, lean: .08, head: { pitch: .1, yaw: 0, roll: p.tilt }, face: { eyes: 'half', mouth: 'o', brow: 'worry' }, tremble: .25 };
  },
  hug(t, p) {     // arms crossed, hunched: the cold
    return { arms: { l: { hand: [-26, 104, 42] }, r: { hand: [28, 112, 40] } }, hands: { l: 'grip', r: 'grip' }, shrug: 7, lean: .1, head: { pitch: .12, yaw: .1 * noise(t * .5 + p.ph * 9), roll: p.tilt }, tremble: .3, face: { eyes: 'half', mouth: 'closed', brow: 'worry' } };
  },
  stamp(t, p) {   // stamping his feet against the cold, on the beat
    const n = Math.floor(t / BEAT + p.ph * 4), ph = ((t / BEAT + p.ph * 4) % 1 + 1) % 1, up = Math.sin(Math.PI * clamp(ph * 1.6)), s = n % 2 ? 'l' : 'r', sg = s === 'l' ? 1 : -1;
    return { legs: { [s]: [sg * (B0.hipW + 6), B0.foot + 26 * up, 6] }, bob: -3 * up, ...GEST.hug(t, p), tremble: .1 };
  },
  point(t, p, dir = 1) {
    if (typeof dir !== 'number') dir = 1;
    const s = dir > 0 ? 'l' : 'r', sg = dir > 0 ? 1 : -1, j = .5 + .5 * Math.sin(t * 3 + p.ph * 4);
    return { arms: { [s]: { hand: [sg * 150, 190 + 10 * j, 110] } }, hands: { [s]: 'point' }, head: { yaw: .35 * dir, pitch: -.04, roll: 0 }, face: { eyes: 'wide', mouth: 'laugh', brow: 'raised' } };
  },
  wave(t, p) {
    const s = p.hand, sg = s === 'l' ? 1 : -1, w = Math.sin(t * 9 + p.ph * 3);
    return { arms: { [s]: { hand: [sg * (70 + 26 * w), 300, 30] } }, hands: { [s]: 'open' }, head: { pitch: -.06, roll: -sg * .05, yaw: 0 }, face: { eyes: 'open', mouth: 'smile', brow: 'raised' } };
  },
  cheer(t, p) {   // both arms pump on the beat
    const ph = ((t / BEAT + p.ph) % 1 + 1) % 1, pump = Math.exp(-ph * 5);
    return { arms: { l: { hand: [64, 270 + 50 * pump, 30] }, r: { hand: [-64, 270 + 50 * pump, 30] } }, hands: { l: 'fist', r: 'fist' }, bob: -6 * (1 - pump), head: { pitch: -.12, yaw: 0, roll: p.tilt }, face: { eyes: 'open', mouth: 'laugh', brow: 'raised' } };
  },
  capWave(t, p) {  // waving a cap over the head
    const w = Math.sin(t * 8 + p.ph * 3);
    return { arms: { r: { hand: [-60 - 40 * w, 320, 20] }, l: { swing: .1, out: .25, elbow: .4 } }, hands: { r: 'grip' }, head: { pitch: -.1, yaw: 0, roll: -.05 }, face: { eyes: 'half', mouth: 'laugh', brow: 'raised' }, _cap: w };
  },
  clap(t, p) {
    const ph = ((t / (BEAT / 2) + p.ph) % 1 + 1) % 1, c = Math.exp(-ph * 9);
    return { arms: { l: { hand: [6 + 24 * (1 - c), 112, 78] }, r: { hand: [-6 - 24 * (1 - c), 112, 78] } }, hands: { l: 'open', r: 'open' }, face: { eyes: 'half', mouth: 'laugh', brow: 'raised' } };
  },
  drink(t, p) {    // canteen to the mouth now and then
    const per = 4 + p.ph * 2, u = ((t + p.ph * per) % per) / per, up = u < .3 ? Math.sin(Math.PI * u / .3) : 0;
    return { arms: { r: { hand: [lerp(-40, -10, up), lerp(70, 168, up), lerp(50, 56, up)] } }, hands: { r: 'grip' }, head: { pitch: -.25 * up, yaw: 0, roll: 0 }, face: { eyes: up > .4 ? 'closed' : 'open', mouth: 'closed' }, _canteen: up };
  },
  show(t, p) {     // holding something out at chest height
    return { arms: { l: { hand: [22, 96, 96] }, r: { hand: [-24, 92, 96] } }, hands: { l: 'grip', r: 'grip' }, head: { pitch: .14, yaw: 0, roll: p.tilt }, face: { eyes: 'open', mouth: 'smile', brow: 'raised', look: [0, .4] } };
  },
  shoulder(t, p, side = 1) {   // a hand on a mate's shoulder beside him (side +1: to his left)
    const s = side > 0 ? 'l' : 'r', sg = side > 0 ? 1 : -1;
    return { arms: { [s]: { hand: [sg * 112, 158 + 4 * Math.sin(t * 2), 18] } }, hands: { [s]: 'open' }, side: sg * .04 };
  },
  sing(t, p) {
    const sw = Math.sin((t / (2 * BEAT)) * Math.PI + p.ph * 3);
    return { sway: 7 * sw * p.energy, head: { pitch: -.12, roll: .07 * sw + p.tilt, yaw: 0 }, face: { eyes: Math.sin(t * .9 + p.ph * 5) > .3 ? 'closed' : 'half', mouth: Math.sin(t * 5.3 + p.ph * 9) > -.35 ? 'o' : 'talk', brow: 'raised' } };
  },
  watch(t, p, look = [0, 0]) {   // still, but alive: breathing, glances, a small weight shift
    if (!Array.isArray(look)) look = [(+look || 0) * .5, -.1];
    return { head: { yaw: look[0] * .5 + .08 * noise(t * .6 + p.ph * 9), pitch: look[1] * .3, roll: p.tilt }, face: { eyes: 'open', mouth: 'closed', look } };
  },
};
// a background extra: idle + a gesture (+ facing), with persona; returns a pose function
function extra(ch, gesture, o = {}) {
  const p = persona(o.seed ?? ch.seed ?? 1);
  return t => {
    let P = R.idle(t, { B: ch.B, seed: p.seed });
    P.yaw = o.yaw ?? 0; P.lean = (P.lean || 0) + p.lean;
    const gs = Array.isArray(gesture) ? gesture : [gesture];
    // gesture sequences: switch every o.every seconds (eased cross-fade)
    let g0 = gs[0], g1 = null, w = 0;
    if (gs.length > 1) { const per = o.every ?? 2.4, k = (t + p.ph * per) / per, i = Math.floor(k), f = k - i; g0 = gs[((i % gs.length) + gs.length) % gs.length]; g1 = gs[(((i + 1) % gs.length) + gs.length) % gs.length]; w = ease.io(clamp((f - .8) / .2)); }
    const G0 = GEST[g0](t, p, o.arg), Gm = g1 && w > 0 ? R.blend(G0, GEST[g1](t, p, o.arg), w) : G0;
    P = R.merge(P, Gm);
    if (o.over) P = R.merge(P, o.over(t));
    return P;
  };
}

module.exports = { persona, yawFor, GAITS, gaitSpeed, gaitPose, mover, kickPose, sitPose, GEST, extra };
