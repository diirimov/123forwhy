// market: Cheapside, London 1528 -- a reusable street set with a living crowd.
// marketItems(t, o) -> world items for Wd.drawItems. o.mode: 'normal' | 'sick' | 'panic' | 'empty'
'use strict';
const C = require('./core');
const R = require('./rig');
const K = require('./ink');
const E = require('./env');
const Wd = require('./world');
const ST = require('./stage');
const CAST = require('./cast');
const SE = require('./sets');
const { clamp, lerp, ease, TAU, noise, hash, BEAT, BAR, HIT, EV, lastEvent } = C;

const kickHit = (t, k = 10) => C.decay(lastEvent(EV.kick, t + HIT), k);
const clapIdx = t => { let n = 0; for (const c of EV.clap) if (c <= t + HIT) n++; return n; };

// the crowd: fixed people with individual behaviours (generated once)
const PEOPLE = (() => {
  const r = C.rng(2026), out = [];
  const kinds = ['walkL', 'walkR', 'chat', 'chat', 'basket', 'walkL', 'walkR', 'chat', 'buyer', 'walkR', 'chat', 'walkL', 'basket', 'chat', 'walkR', 'chat', 'walkL', 'chat', 'buyer', 'walkR', 'chat', 'walkL'];
  kinds.forEach((k, i) => {
    out.push({ i, kind: k, ch: CAST.townsfolk(40 + i * 3, i === 4 || i === 12 ? { woman: true } : {}), x: lerp(-820, 820, r()), z: lerp(640, 2600, r()),
      ph: r(), yaw0: (r() - .5) * 1.6, seed: i, r: r(), speed: .8 + r() * .5 });
  });
  return out;
})();

function personItem(p, t, o) {
  const mode = o.mode || 'normal';
  let x = p.x, z = p.z;
  const sick = mode === 'sick' && p.i % 3 !== 1, panic = mode === 'panic';
  let poseFn;
  if ((p.kind === 'walkL' || p.kind === 'walkR' || panic) && !sick) {
    const dir = panic ? (p.i % 2 ? 1 : -1) : p.kind === 'walkL' ? -1 : 1;
    const stride = panic ? 120 : 70 * p.speed, v = stride / (2 * BEAT);
    const span = 2200, x0 = p.x;
    x = ((x0 + dir * v * t + span * 10 + 1100) % span) - 1100;
    poseFn = ST.walker(p.ch.B, { stride, yaw: dir * Math.PI / 2 + (panic ? 0 : .15 * dir), t0: p.ph * BEAT * 2, arm: panic ? .8 : .4, lean: panic ? .2 : .05, bob: panic ? 9 : 5,
      face: panic ? { eyes: 'wide', mouth: 'o', brow: 'worry' } : { eyes: 'open', mouth: p.r < .5 ? 'smile' : 'closed' }, head: panic ? { yaw: -dir * .5 } : undefined,
      arms: panic && p.i % 4 === 0 ? { l: { swing: 2.2, out: .5, elbow: 1.6 } } : undefined });
  } else if (sick) {
    // the sickness spreads: hunched, wiping brows, sitting, swaying
    const k = p.i % 4;
    poseFn = tt => {
      const sw = Math.sin(tt * 2.2 + p.ph * 6) * .06;
      const P = R.merge(R.idle(tt, { B: p.ch.B, seed: p.seed }), { yaw: p.yaw0 * .5, lean: .3 + sw, side: sw, head: { pitch: .25, roll: sw * 2 },
        face: { eyes: 'half', mouth: k === 2 ? 'o' : 'frown', brow: 'worry', sweat: 1 } });
      if (k === 0) P.arms = { ...P.arms, r: { hand: [-20, 160, 40], pole: [0, -1, 1] } };          // hand to forehead
      if (k === 1) { P.bob = -70; P.lean = .45; P.legs = { l: [30, 13, 50], r: [-30, 13, 40] }; P.knees = { l: .6, r: .6 }; }   // sinking down
      if (k === 2) P.arms = { l: { swing: .9, out: .3, elbow: 1.4 }, r: { swing: .9, out: .3, elbow: 1.4 } };   // fanning / clutching
      if (k === 3) P.arms = { ...P.arms, l: { hand: [10, 100, 30] } };                                // hand to chest
      return P;
    };
  } else if (o.dance && (p.kind === 'chat' || p.kind === 'buyer') && p.i % 2 === 0) {
    // dancers: the studio's knees-out squat dance or a jig, locked to the beat, each with its own lag
    const jig = p.i % 4 === 0;
    poseFn = tt => {
      const bt = (tt - p.ph * .05) / BEAT, ph = ((bt % 1) + 1) % 1, n = Math.floor(bt);
      const D = jig ? R.jig(ph, n, { B: p.ch.B, amt: .8, handsUp: p.r > .6 }) : R.squatDance(ph, n, { B: p.ch.B, amt: .75 });
      return R.merge(D, { yaw: p.yaw0 * .6 + .25 * Math.sin(bt * Math.PI / 2), face: { eyes: 'open', mouth: p.r < .5 ? 'laugh' : 'smile' }, hands: { l: 'open', r: 'open' } });
    };
  } else {
    // standing townsfolk: chat, gesture on claps, glance around, buyers lean to stalls
    poseFn = tt => {
      const ci = clapIdx(tt), on = (ci + p.i) % 3 === 0;
      const cl = lastEvent(EV.clap, tt + HIT), g = on ? C.springHit(cl, 3, 6) : 0;
      const P = R.merge(R.idle(tt, { B: p.ch.B, seed: p.seed }), { yaw: p.yaw0, head: { yaw: Math.sin(tt * .7 + p.ph * 9) * .35 + g * .3 },
        face: { eyes: 'open', mouth: on && cl < .5 ? (p.r < .5 ? 'laugh' : 'o') : (p.r < .4 ? 'smile' : 'closed'), brow: on && cl < .5 ? 'raised' : 'neutral' } });
      if (p.kind === 'chat') P.arms = { ...P.arms, [p.r < .5 ? 'r' : 'l']: { swing: .6 + .5 * Math.max(0, g) + .2 * Math.sin(tt * 3 + p.ph * 5), out: .25, elbow: 1.2 } };
      if (p.kind === 'basket') { P.prop = SE.basketProp(); P.arms = { ...P.arms, l: { swing: .1, out: .25, elbow: 1.1 } }; }
      if (p.kind === 'buyer') { P.lean = .15; P.arms = { ...P.arms, r: { swing: 1.1, out: .15, elbow: .4 } }; }
      return P;
    };
  }
  return { z, draw: (g, V) => ST.actor(g, V, p.ch, x, z, poseFn, t, { occlude: false }) };
}

// tabor-piper (stick on every kick) and fiddler (bow follows the melody)
function musicians(t, o) {
  const items = [];
  const kp = kickHit;
  items.push({ z: o.musZ ?? 1250, draw: (g, V) => ST.actor(g, V, CAST.piper, o.musX ?? 560, o.musZ ?? 1250, tt => {
    const k = kp(tt, 12);
    const P = R.merge(R.idle(tt, { seed: 3 }), { yaw: -.35, bob: -4 * k, head: { yaw: -.2, pitch: .05, roll: .05 * Math.sin(tt * 4.4) },
      arms: { l: { hand: [18, 120, 34] }, r: { swing: .5 + .55 * k, out: .35, elbow: 1.3 - .8 * k } }, face: { eyes: 'half', mouth: 'flute', brow: 'neutral' } });
    P.prop = SE.taborProp(); return P;
  }, t, { occlude: false }) });
  items.push({ z: (o.musZ ?? 1250) + 160, draw: (g, V) => ST.actor(g, V, CAST.fiddler, (o.musX ?? 560) + 210, (o.musZ ?? 1250) + 160, tt => {
    const n = C.fluteAt(tt), pitch = n ? (n.m - 78) / 8 : 0;
    const bowPh = Math.sin(TAU * tt / BEAT);
    const P = R.merge(R.idle(tt, { seed: 5 }), { yaw: -.6, lean: .05 + .03 * pitch, side: -.06 * pitch, head: { roll: .25, yaw: -.3, pitch: .1 },
      arms: { l: { hand: [30, 112, 60] }, r: { hand: [-10 + 34 * bowPh, 92 + 8 * pitch, 46] } }, face: { eyes: 'closed', mouth: 'smile' } });
    P.prop = SE.fiddleProp(); return P;
  }, t, { occlude: false }) });
  return items;
}

function marketItems(t, o = {}) {
  const mood = o.mood || 'day';
  const items = Wd.streetItems({ mood, seed: o.seed || 23, half: o.half || 980, z0: o.z0 || 1500, z1: 7000, zEnd: 7400,
    doorOpen: o.doorOpen, shutter: o.shutter, lit: o.lit });
  // stalls along both kerbs
  const stalls = [[-760, 1700, ['#b0402b', '#e8dcbf']], [720, 2000, ['#53719a', '#e8dcbf']], [-720, 2900, ['#4e7d4c', '#e8dcbf']], [700, 3300, ['#cf9f45', '#7a3b24']]];
  if (o.stalls !== false) for (const [x, z, st] of stalls) items.push(Wd.propItem(x, z, (g, s) => E.stall(g, -230, 0, 460, { lw: 4.5 / s, seed: 40 + x, stripe: st })));
  // bunting and banners across the street (banners swing a little on the kicks)
  if (o.bunting !== false) for (const z of [1900, 3100, 4500]) items.push({ z, draw: (g, V) => { const a = V.p(-1000, 560, z), b = V.p(1000, 600, z); E.bunting(g, a[0], a[1], b[0], b[1], 60 * a[2], t, {}); } });
  if (o.banners !== false) for (const [x, z, col, em] of [[-900, 1650, '#9a2a25', 'rose'], [900, 2350, '#2f4b6a', 'key'], [-900, 3600, '#2f5240', 'apple']]) items.push({ z: z - 5, draw: (g, V) => {
    const [sx, sy, s] = V.p(x, 520, z); g.save(); g.translate(sx, sy); g.scale(s, s); SE.banner(g, x < 0 ? 10 : -110, 0, 100, 200, t, { col, emblem: em, lw: 4 / s, ph: x, kick: kickHit(t, 5) }); g.restore(); } });
  // horse and cart crossing deep in the street
  if (o.horse !== false) {
    const hz = o.horseZ ?? 3000, v = 180, hx = ((-1500 + v * (t - (o.horseT0 ?? 0))) % 3400) - 300;
    items.push({ z: hz, draw: (g, V) => { const [sx, sy, s] = V.p(hx, 0, hz); const ph = (t / (2 * BEAT)) % 1;
      SE.cart(g, sx - 330 * s, sy, s, -t * 2.4, { lw: V.lw(s), load: g2 => { SE.basketOfApples(g2, -60, -170, .9, { lw: 4 }); E.sack(g2, 80, -170, 1.3, { lw: 4 }); } });
      SE.horse(g, sx, sy, s, ph, { lw: V.lw(s), col: '#6e4a30', gallop: o.mode === 'panic' }); } });
  }
  if (o.mode !== 'empty') for (const p of PEOPLE) if (!o.skip || !o.skip(p)) items.push(personItem(p, t, o));
  if (o.musicians !== false && o.mode !== 'panic' && o.mode !== 'empty') items.push(...musicians(t, o));
  return items;
}

function backdrop(g, V, t, mood, o = {}) {
  ST.streetBackdrop(g, V, t, mood, { sun: o.sun, sunX: o.sunX ?? 830, sunY: o.sunY ?? 250, sunR: o.sunR, clouds: o.clouds ?? [[240, 300, 1.1], [760, 420, .8]], ps: o.ps ?? .95, pauls: o.pauls ?? .5 });
}

module.exports = { marketItems, backdrop, PEOPLE, kickHit, clapIdx, musicians };
