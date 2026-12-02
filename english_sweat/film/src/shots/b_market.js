// 3.56 - 12.44  AN ORDINARY MORNING: the market drop, Thomas & Anne, the apple, the first chill, the apple falls,
// the trembling hand in the stop.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PS = require('../person');
const PT = require('../portrait');
const Wd = require('../world');
const ST = require('../stage');
const CAST = require('../cast');
const SE = require('../sets');
const MK = require('../market');
const PO = require('../post');
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, hash, BEAT, BAR, S16, EV, HIT, lastEvent } = C;

const TH = CAST.thomas, AN = CAST.anne;
const kick = MK.kickHit;

// ---------------------------------------------------------------- 02  DROP: Cheapside wide (title)
const s02 = { id: 'market_wide', t0: b(2), mood: 'day',
  draw(g, t, lt) {
    const u = ease.io(clamp(lt / 1.7));
    const punch = 1 + .04 * C.decay(lt, 5);
    const V = new Wd.View({ cx: lerp(-60, 40, u), cy: lerp(460, 290, ease.o3(clamp(lt / 1.4))), cz: -100, f: 1150 * punch, hy: lerp(820, 900, u) });
    MK.backdrop(g, V, t, 'day');
    const items = MK.marketItems(t, { seed: 23 });
    // Thomas & Anne arrive arm in arm, walking toward us on the kicks
    const v = 80 / (2 * BEAT), z = 2100 - v * lt;
    items.push({ z, draw: (g2, V2) => ST.actor(g2, V2, TH, -70, z, ST.walker(TH.B, { stride: 80, t0: b(2), face: { eyes: 'open', mouth: 'smile' }, head: { yaw: .35 } }), t) });
    items.push({ z: z + 10, draw: (g2, V2) => ST.actor(g2, V2, AN, 70, z + 10, ST.walker(AN.B, { stride: 80, t0: b(2), face: { eyes: 'open', mouth: 'laugh' }, head: { yaw: -.3 } }), t) });
    Wd.drawItems(g, V, items);
    // soft foreground: out-of-focus barrels and a crate (depth)
    PO.blurred(g, 9, g2 => { g2.save(); g2.translate(70, 1960); g2.scale(2.1, 2.1); E.barrel(g2, 0, 0, 1.4, { lw: 4 }); E.crate(g2, 120, 0, 140, 110, { lw: 4 }); g2.restore();
      g2.save(); g2.translate(1010, 1990); g2.scale(2.1, 2.1); E.sack(g2, 0, 0, 1.6, { lw: 4 }); g2.restore(); });
  },
  flash: (t, lt) => .6 * C.decay(lt, 10),
};

// ---------------------------------------------------------------- 03  Thomas & Anne walk through the market (tracking)
const s03 = { id: 'walk_together', t0: b(3), mood: 'day',
  draw(g, t, lt) {
    const v = 84 / (2 * BEAT);
    const cz = 600 - v * lt;
    const V = new Wd.View({ cx: lerp(-20, 20, lt / 1.8), cy: 270, cz, f: 1250, hy: 1040 });
    MK.backdrop(g, V, t, 'day', { sunX: 220, sunY: 300, ps: .62, pauls: .62 });
    const items = MK.marketItems(t, { seed: 23, musX: -620, musZ: 1500, skip: p => p.z < cz + 1050 });
    const z = cz + 700;
    const look = tween(t, b(3, 6), b(3, 8), .55, .15);
    items.push({ z, draw: (g2, V2) => ST.actor(g2, V2, TH, -105, z, ST.walker(TH.B, { stride: 84, t0: b(3), arm: .35,
      face: tt => ({ eyes: 'open', mouth: tt < b(3, 9) ? 'laugh' : 'smile', look: [.5, 0] }), head: tt => ({ yaw: lerp(.55, .2, clamp((tt - b(3, 8)) / .3)) }) }), t) });
    items.push({ z: z + 20, draw: (g2, V2) => ST.actor(g2, V2, AN, 105, z + 20, ST.walker(AN.B, { stride: 84, t0: b(3), arm: .3,
      face: tt => ({ eyes: lastEvent(EV.clap, tt + HIT) < .25 ? 'half' : 'open', mouth: 'laugh', look: [-.5, 0] }), head: tt => ({ yaw: -.45 + .1 * Math.sin(tt * 3), roll: .08 * C.springHit(lastEvent(EV.clap, tt + HIT), 2.5, 5) }) }), t) });
    Wd.drawItems(g, V, items);
  },
};

// ---------------------------------------------------------------- 04  the apple stall: coin, apple, the toss on the claves
function stallScene(g, t, lt, o = {}) {
  const V = new Wd.View({ cx: lerp(150, 110, lt / 1.8), cy: 280, cz: 0, f: 1600, hy: 1030 });
  MK.backdrop(g, V, t, 'day', { sunX: 880, sunY: 210 });
  const items = MK.marketItems(t, { seed: 31, z0: 2600, stalls: false, musicians: false, skip: p => p.z < 1700 });
  // the apple seller behind her counter (counter drawn after her: hides her legs)
  const sz = 1120;
  const give = b(4, 4), toss = b(4, 6), catchT = b(4, 12);
  items.push({ z: sz + 120, draw: (g2, V2) => {
    ST.actor(g2, V2, CAST.appleWife, -40, sz + 120, tt => R.merge(R.idle(tt, { seed: 41 }), { yaw: .55, head: { yaw: .2, roll: .05 * Math.sin(tt * 2) },
      arms: { r: tt < give + .5 ? { hand: [lerp(-10, 90, ease.io(clamp((tt - give + .35) / .35))), 120, lerp(30, 110, ease.io(clamp((tt - give + .35) / .35)))] } : { swing: .3, out: .2, elbow: .9 } },
      face: { eyes: 'open', mouth: 'grin' }, prop: tt < give ? SE.appleProp({ r: 15 }) : null }), t, { occlude: false });
  } });
  items.push(Wd.propItem(-40, sz, (g2, s) => { E.stall(g2, -260, 0, 520, { lw: 4.5 / s, goods: false, stripe: ['#9a2a25', '#e8dcbf'], h: 330 });
    SE.basketOfApples(g2, -150, -90, .9, { lw: 4.5 / s, seed: 2 }); SE.basketOfApples(g2, 90, -90, .85, { lw: 4.5 / s, seed: 5 }); }));
  // Thomas: pays, takes the apple, tosses it up on the clave and catches it
  const tz = 980;
  items.push({ z: tz, draw: (g2, V2) => ST.actor(g2, V2, TH, 230, tz, tt => {
    const reach = ease.io(clamp((tt - b(4) + .1) / .3)) * (1 - ease.io(clamp((tt - give - .15) / .3)));
    const up = tt > toss && tt < catchT ? Math.sin(Math.PI * (tt - toss) / (catchT - toss)) : 0;
    const P = R.merge(R.idle(tt, { seed: 3 }), { yaw: -.85, head: { yaw: tt > toss && tt < catchT ? -.1 : -.3, pitch: -.35 * up },
      arms: { r: { swing: lerp(.3, 1.2, reach) + .5 * C.springHit(tt - toss, 2, 6), out: .1, elbow: lerp(.6, .2, reach) }, l: { swing: .1, out: .15, elbow: .4 } },
      face: { eyes: 'open', mouth: tt > give ? 'grin' : 'smile', look: [-.4, -up * .8] } });
    if (tt > give && (tt < toss || tt >= catchT)) P.prop = SE.appleProp({ r: 15 });
    return P;
  }, t, { occlude: false }) });
  // the apple in the air (world space above his hand)
  if (t > toss && t < catchT) { const u = (t - toss) / (catchT - toss); items.push({ z: tz - 5, draw: (g2, V2) => { const [sx, sy, s] = V2.p(200, 330 + 260 * Math.sin(Math.PI * u), tz - 5); SE.apple(g2, sx, sy, 15 * s, { rot: u * 9, lw: V2.lw(s) }); } }); }
  // Anne laughs and claps on the catch
  items.push({ z: tz + 300, draw: (g2, V2) => ST.actor(g2, V2, AN, 330, tz + 300, tt => {
    const c = C.springHit(tt - catchT, 3, 6);
    return R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: -.7, head: { yaw: -.2, roll: .1 * c },
      arms: tt > catchT - .1 ? { l: { hand: [20, 150, 50] }, r: { hand: [-20, 150, 52 + 8 * c] } } : undefined,
      face: { eyes: tt > catchT ? 'half' : 'open', mouth: 'laugh' } });
  }, t, { occlude: false }) });
  // coin glint at the handover
  Wd.drawItems(g, V, items);
  const gl = C.decay(t - give, 7) * (t > give ? 1 : 0);
  if (gl > .02) { const [sx, sy] = V.p(150, 370, 1050); K.glow(g, sx, sy, 60, '#fff1b8', gl); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; K.line(g, [[sx, sy], [sx + Math.cos(a) * 40 * gl, sy + Math.sin(a) * 40 * gl]], 3, '#fff1b8', gl, false); } }
}
const s04 = { id: 'apple_stall', t0: b(4), mood: 'day', draw: (g, t, lt) => stallScene(g, t, lt) };

// ---------------------------------------------------------------- 05  close: the smile, the bell, the first shiver
const s05 = { id: 'smile_shiver', t0: b(5),
  draw(g, t, lt) {
    const bell = b(5, 12);       // 9.78: the bell on the G-major resolution
    const sh = clamp((t - bell) / .9);
    // background: the market, out of focus
    PO.blurred(g, 14, g2 => { const V = new Wd.View({ cx: 0, cy: 300, cz: 0, f: 1150, hy: 860 }); MK.backdrop(g2, V, t, 'day', { sunX: 150, sunY: 260 }); Wd.drawItems(g2, V, MK.marketItems(t, { seed: 23, z0: 1400 })); });
    const jit = sh * sh * 7;
    const jx = noise(t * 31) * jit, jy = noise(t * 27 + 4) * jit;
    const push = 1 + .05 * ease.io(clamp(lt / 1.78));
    g.save(); g.translate(W / 2, 900); g.scale(push, push); g.translate(-W / 2, -900);
    const raise = ease.io(clamp((t - b(5)) / .5));
    const fall = ease.i(clamp((t - bell) / .7));
    PT.portrait(g, 'thomas', W / 2 + 40 + jx, 820 + jy, .72, {
      wide: lerp(.75, -.35, ease.io(clamp((t - bell) / .25))), lid: lerp(.88, 1.3, ease.o(clamp((t - bell) / .2))), browIn: lerp(0, .9, ease.o(clamp((t - bell) / .3))),
      gaze: t < bell ? [-.55, .05] : [noise(t * 5) * .4, .15], pale: sh * .35, open: t > bell ? .12 + .05 * Math.sin(t * 40) * sh : 0, sweat: [] });
    // his hand with the apple, lifted toward his mouth; fingers loosen after the bell
    const hx = W / 2 + 250 + jx * 1.3, hy = lerp(1900, 1480, raise) + fall * 60 + jy;
    PT.handCU(g, hx, hy, 1.05, Math.PI + .15 + sh * .25, { curl: [.55 - sh * .3, .7 - sh * .45, .72 - sh * .45, .75 - sh * .4, .8 - sh * .4], sleeve: '#8f4a2b', cuffCol: '#f1e8d6', pale: sh * .3 });
    SE.apple(g, hx - 30 + 40 * fall, hy - 300 + 30 * fall, 92, { lw: 6, rot: -.2 + fall * .5 });
    g.restore();
    // a cold breath of air across the frame after the bell
    if (sh > 0) { g.save(); g.globalAlpha = .18 * sh; g.fillStyle = '#9fb6d8'; g.fillRect(0, 0, W, H); g.restore(); }
  },
  grade: (t) => ({ mood: 'day', mood2: 'cold', mix: .35 * clamp((t - b(5, 12)) / 1.2) }),
};

// ---------------------------------------------------------------- 06  the apple falls (lands on the clap), rolls; the snare builds
const s06 = { id: 'apple_falls', t0: b(6),
  draw(g, t, lt) {
    const land = b(6, 4);         // 11.11 clap
    const V = new Wd.View({ cx: 0, cy: 70, cz: 0, f: 900, hy: 700 });
    MK.backdrop(g, V, t, 'day', { sunX: 760, sunY: 160 });
    const items = MK.marketItems(t, { seed: 23, z0: 1500, musicians: false });
    // Thomas's legs and Anne's hem, huge, staggering (low camera)
    const stag = ease.io(clamp((t - land) / .8));
    items.push({ z: 520, draw: (g2, V2) => ST.actor(g2, V2, TH, -170 - 40 * stag, 520, tt => R.merge(R.idle(tt, { seed: 3 }), { yaw: .3, lean: .2 * stag, sway: -20 * stag + noise(tt * 9) * 6 * stag,
      legs: { l: [36 + 20 * stag, 13, 20 * stag], r: [-30, 13, -30 * stag] } }), t, { occlude: false }) });
    items.push({ z: 640, draw: (g2, V2) => ST.actor(g2, V2, AN, 230, 640, tt => R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: -.9 + .6 * ease.o(clamp((tt - land) / .3)) }), t, { occlude: false }) });
    Wd.drawItems(g, V, items);
    // the apple: falls from above the frame, hits the cobbles on the clap, bounces, rolls toward us
    let ax, ay, rot = 0, sq = 0;
    const g0 = 2600;
    if (t < land) { const u = (t - b(6)) / (land - b(6)); ax = 470; ay = lerp(-150, 1420, u * u); rot = u * 3; }
    else {
      const dt = t - land;
      const hop = dt < .26 ? Math.sin(Math.PI * dt / .26) * 120 : dt < .4 ? Math.sin(Math.PI * (dt - .26) / .14) * 30 : 0;
      const roll = ease.o3(clamp(dt / .9));
      ax = 470 + roll * 210; ay = 1420 + roll * 300 - hop; rot = 3 + roll * 7; sq = C.decay(dt, 30) + (dt > .26 ? C.decay(dt - .26, 30) * .5 : 0);
    }
    const r = lerp(70, 108, clamp((ay - 1000) / 700));
    K.ellipse(g, ax + 10, Math.max(ay, 1420 + (ay > 1420 ? ay - 1420 : 0)) + r * .9, r * .9, r * .2, { fill: 'rgba(30,15,5,.3)', lw: 0 });
    g.save(); g.translate(ax, ay); g.scale(1 + sq * .25, 1 - sq * .25); SE.apple(g, 0, 0, r, { rot, lw: 6 }); g.restore();
    // impact dust on the clap
    const di = t - land; if (di > 0 && di < .6) for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; const d = di * 360 * (.5 + hash(i) * .6); K.ellipse(g, 470 + Math.cos(a) * d, 1500 + Math.sin(a) * d * .3, 10 * (1 - di / .6), 6 * (1 - di / .6), { fill: 'rgba(200,180,150,.7)', lw: 0 }); }
    // snare build: the frame tightens
    const sn = clamp((t - b(6, 8)) / (b(6, 12) - b(6, 8)));
    if (sn > 0) { g.save(); g.fillStyle = `rgba(20,30,60,${.25 * sn})`; g.fillRect(0, 0, W, H); g.restore(); }
  },
  grade: (t) => ({ mood: 'day', mood2: 'cold', mix: .3 + .5 * clamp((t - b(6, 4)) / 1.2) }),
  finish: (t) => ({ vig: .66 + .2 * clamp((t - b(6, 8)) / .5) }),
};

// ---------------------------------------------------------------- 07  STOP (12.00-12.44): the trembling hand, alone with the heartbeat
const s07 = { id: 'hand_tremble', t0: b(6, 12),
  draw(g, t, lt) {
    PO.blurred(g, 18, g2 => { const V = new Wd.View({ cx: 0, cy: 300, cz: 0, f: 1150, hy: 860 }); MK.backdrop(g2, V, t, 'day'); Wd.drawItems(g2, V, MK.marketItems(b(6, 12), { seed: 23, z0: 1400 })); });
    g.fillStyle = 'rgba(15,20,40,.45)'; g.fillRect(0, 0, W, H);
    const hb = lastEvent(EV.heartbeat, t + HIT);
    const j = C.springHit(hb, 9, 7) * 22, tr = noise(t * 60) * 5;
    PT.handCU(g, W / 2 + 40 + tr, 420 + j, 3.0, .12 + j * .004, { curl: [.3, .35, .3, .4, .5], spread: .25, sleeve: '#8f4a2b', pale: .7 });
  },
  grade: () => ({ mood: 'cold' }),
  finish: () => ({ vig: .85 }),
};

module.exports = [s02, s03, s04, s05, s06, s07];
