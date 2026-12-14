// 12.44 - 21.33  THE FIRST SYMPTOMS + THE FEVER
//  chills: teeth chatter on the harpsichord 16ths, breath vapour on the kicks, the street bends in cold blue;
//  15.11 (the B-natural false relation) the world flips to burning red; sweat falls on the beats;
//  the cup of water is knocked over on the band answer (19.11).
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
const { makeChar } = require('../person');
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, hash, BEAT, BAR, S16, EV, HIT, lastEvent } = C;

const TH = CAST.thomas, AN = CAST.anne;
const THW = makeChar({ ...TH, name: 'thomasWet', top: '#57281a', sleeve: '#6a3420', legs: '#2c2632', iris: TH.iris, B: undefined, body: 'adult' });
const HEAT = b(8, 8);                   // 15.11
const since = (list, t) => lastEvent(list, t + HIT);
const s16 = t => Math.floor((t + HIT) / S16);

function streetLayer(g, t, mood, o = {}) {
  const V = new Wd.View({ cx: o.cx ?? 0, cy: o.cy ?? 290, cz: o.cz ?? 0, f: o.f ?? 1150, hy: o.hy ?? 880 });
  MK.backdrop(g, V, t, mood === 'heat' ? 'day' : mood, { sunR: o.sunR, sunX: o.sunX, sunY: o.sunY });
  Wd.drawItems(g, V, MK.marketItems(t, { seed: 23, z0: 1400, mode: o.mode || 'normal', skip: o.skip }));
  return V;
}
// vapour puffs from the mouth on each kick (cold breath)
function breath(g, x, y, t, s = 1) {
  const kk = EV.kick.filter(k => k <= t + HIT && k > t - 1.2);
  for (const k of kk) { const a = t - k; const al = .45 * (1 - a / 1.2); for (let i = 0; i < 4; i++) K.ellipse(g, x + a * 160 * s + i * 22 * s, y - a * 40 * s - i * 6 * s, (30 + a * 90 + i * 10) * s, (18 + a * 50) * s, { fill: `rgba(235,242,250,${al * (1 - i * .2)})`, lw: 0 }); }
}

// ---------------------------------------------------------------- 08  ECU: chattering teeth (16ths), pale, breath clouds
const s08 = { id: 'chills_ecu', t0: b(7),
  draw(g, t, lt) {
    PO.warp(g, g2 => streetLayer(g2, t, 'day'), 22, t, { blur: 14, freq: .008, speed: 2.4 });
    g.fillStyle = 'rgba(30,50,90,.35)'; g.fillRect(0, 0, W, H);
    const ch = s16(t) % 2;                    // jaw snaps on every 16th of the toccata
    const sh = noise(t * 40) * 6, sv = noise(t * 37 + 3) * 4;
    const push = 1 + .06 * ease.o(clamp(lt / .9));
    g.save(); g.translate(W / 2, 850); g.scale(push, push); g.translate(-W / 2, -850);
    PT.portrait(g, 'thomas', W / 2 + sh, 800 + sv, .88, { pale: 1, lid: 1.2, browIn: 1, browOut: -.2, chatter: ch ? .1 : .02, teeth: 1, wide: -.4,
      gaze: [noise(t * 3) * .3, .1], pupil: .7, sweat: [] });
    g.restore();
    breath(g, W / 2 + 60, 1110, t, 1.2);
  },
  grade: () => ({ mood: 'cold' }), finish: () => ({ vig: .8 }),
  flash: (t, lt) => .45 * C.decay(lt, 12),
};

// ---------------------------------------------------------------- 09  3/4: whole-body shivering, knees knock on the 16ths and give way; he loses his
// balance on the downbeat, Anne catches his arm on the clap
const s09 = { id: 'chills_medium', t0: b(7, 8),
  draw(g, t, lt) {
    const stumble = b(8), catchT = b(8, 4);
    const tilt = tween(t, stumble - .05, stumble + .3, 0, -.05, ease.back);
    g.save(); g.translate(W / 2, H / 2); g.rotate(tilt); g.translate(-W / 2, -H / 2);
    PO.warp(g, g2 => streetLayer(g2, t, 'day', { hy: 920, cy: 280, f: 1250, cx: lerp(-60, 60, lt / 1.8) }), 12 + 14 * clamp((t - stumble) / 1), t, { blur: 7, freq: .01, speed: 3 });
    const V = new Wd.View({ cx: lerp(-40, 40, lt / 1.8), cy: 260, cz: 0, f: 1450, hy: 1020 });
    const st = ease.o3(clamp((t - stumble) / .35)), rec = ease.io(clamp((t - catchT) / .4));
    ST.actor(g, V, TH, -40 + 80 * st - 30 * rec, 660, tt => {
      const k = s16(tt) % 2;
      const sst = ease.o3(clamp((tt - stumble) / .35)), rr = ease.io(clamp((tt - catchT) / .4));
      return R.merge(R.idle(tt, { seed: 3 }), { yaw: .55 - .3 * sst, lean: .22 + .1 * sst, side: -.25 * sst * (1 - rr), sway: 30 * sst * (1 - rr),
        arms: sst > .3 && rr < .5 ? { l: { swing: .9, out: 1.1, elbow: .4 }, r: { hand: [30, 122, 50], pole: [-1, 0, 1] } } : { l: { hand: [-26, 128, 46], pole: [1, 0, 1] }, r: { hand: [30, 122, 50], pole: [-1, 0, 1] } },
        hands: sst > .3 && rr < .5 ? { l: 'claw', r: 'grip' } : { l: 'grip', r: 'grip' },
        knees: { l: k ? -.5 : .15, r: k ? -.5 : .15 }, legs: sst > .1 ? { l: [40 + 40 * sst, 13, 10], r: [-20, 13, -10] } : { l: [16, 13, 8], r: [-16, 13, -4] },
        tremble: 1, breath: 3.2, buckle: .25 + .3 * clamp((tt - b(7, 8)) / 1.6), pale: .6,
        head: { pitch: .18, yaw: .2 - .3 * sst }, face: { eyes: sst > .3 && rr < .5 ? 'wide' : 'half', mouth: 'grin', chatter: s16(tt) % 2 ? .12 : .03, brow: 'worry', pale: .7, look: [.3, .3] } });
    }, t, { occlude: false });
    // Anne: turns on the snare, lunges and catches his arm on the clap
    ST.actor(g, V, AN, 300 - 80 * ease.o3(clamp((t - catchT + .25) / .25)), 820, tt => {
      const turn = ease.back(clamp((tt - b(7, 12)) / .25)), lunge = ease.o3(clamp((tt - catchT + .25) / .25));
      return R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: lerp(.5, -.9, turn), lean: .25 * lunge, head: { yaw: -.25 * turn, pitch: .1 },
        arms: turn > .3 ? { r: { hand: [lerp(-10, -190, lunge), 130, lerp(60, 110, lunge)] }, l: { hand: [lerp(0, -150, lunge), 110, lerp(50, 80, lunge)] } } : undefined,
        hands: { r: lunge > .5 ? 'grip' : 'open', l: lunge > .5 ? 'grip' : 'open' }, breath: 1.2,
        face: { eyes: turn > .5 ? 'wide' : 'open', mouth: turn > .5 ? (lunge > .5 ? 'gasp' : 'o') : 'smile', brow: turn > .5 ? 'worry' : 'neutral' } });
    }, t, { occlude: false });
    breath(g, ...V.p(-20 + 80 * st, 470, 650).slice(0, 2), t, .8);
    g.restore();
  },
  grade: () => ({ mood: 'cold' }), finish: () => ({ vig: .72 }),
};

// ---------------------------------------------------------------- 10  15.11: HEAT. The world flips red; he claws at his collar, panting
const s10 = { id: 'heat_flip', t0: HEAT,
  draw(g, t, lt) {
    const sunR = 66 + 120 * ease.o(clamp(lt / .5)) + 10 * C.kickPulse(t);
    PO.warp(g, g2 => streetLayer(g2, t, 'heat', { sunR, sunX: 620, sunY: 330, hy: 900, f: 1200 }), 7, t * 3, { blur: 4, freq: .05, speed: 9, step: 6 });
    const V = new Wd.View({ cx: 0, cy: 260, cz: 0, f: 1600, hy: 1060 });
    ST.actor(g, V, THW, 0, 620, tt => {
      const tug = Math.max(0, Math.sin(TAU * (tt - HEAT) / BEAT));
      return R.merge(R.idle(tt, { seed: 3 }), { yaw: -.25, lean: -.08, head: { pitch: -.3, roll: .08 * Math.sin(tt * 5), yaw: -.2 },
        arms: { l: { hand: [-14 - 10 * tug, 118, 46] }, r: { hand: [40, 236 - 6 * tug, 40 + 6 * tug] } }, hands: { l: 'grip', r: 'open' }, wrist: { r: -.6 }, tremble: .5, breath: 3.8,
        face: { eyes: 'half', mouth: 'gasp', brow: 'worry', sweat: 1, flush: 2 } });
    }, t, { occlude: false });
    g.save(); g.globalCompositeOperation = 'soft-light'; const hg = g.createLinearGradient(0, H, 0, 0); hg.addColorStop(0, 'rgba(255,90,30,.5)'); hg.addColorStop(1, 'rgba(255,200,80,.2)'); g.fillStyle = hg; g.fillRect(0, 0, W, H); g.restore();
  },
  grade: () => ({ mood: 'heat' }), finish: () => ({ vig: .7 }),
  flash: (t, lt) => .7 * C.decay(lt, 9),
};

// ---------------------------------------------------------------- 11  ECU fever: flushed, soaked, drops fall on the beats
function feverDrops(t, t0) {
  // a drop is released from the brow on every kick and clap, runs down and falls off the jaw
  const ev = [...EV.kick, ...EV.clap].filter(e => e >= t0 - 1.2 && e <= t + HIT).sort((a, c) => a - c);
  return ev.map((e, i) => {
    const a = t - e, side = (i % 3) - 1, x0 = side * 190 + (hash(i) - .5) * 60;
    const y = -300 + a * a * 900 + a * 260;
    return { x: x0 + (side === 0 ? 30 : side * 40 * a), y, r: 20 + 6 * hash(i * 3), trail: Math.min(y + 300, 260), a: y > 620 ? 0 : 1 };
  }).filter(d => d.a > 0);
}
const s11 = { id: 'fever_ecu', t0: b(9),
  draw(g, t, lt) {
    PO.warp(g, g2 => streetLayer(g2, t, 'heat', { sunR: 180, sunX: 300, sunY: 260 }), 8, t * 3, { blur: 16, freq: .05, speed: 9, step: 6 });
    g.fillStyle = 'rgba(120,30,10,.18)'; g.fillRect(0, 0, W, H);
    const push = 1 + .08 * ease.io(clamp(lt / 1.78));
    g.save(); g.translate(W / 2, 820); g.scale(push, push); g.translate(-W / 2, -820);
    const pant = Math.sin(TAU * t / BEAT) * .5 + .5;
    PT.portrait(g, 'thomas', W / 2, 780 + pant * 6, .9, { flush: 1, wet: 1, lid: .55 + .1 * pant, browIn: .7, open: .25 + .2 * pant, gaze: [.1, .3], sweat: feverDrops(t, b(9)) });
    g.restore();
    // drops falling off the frame bottom
    for (const d of feverDrops(t, b(9) - 1)) if (d.y > 480) PT.drop(g, { x: W / 2 + d.x * .9, y: 780 + d.y * .9 + 300, r: 18, trail: 0 }, 4);
  },
  grade: () => ({ mood: 'heat' }), finish: () => ({ vig: .78 }),
};

// ---------------------------------------------------------------- 12a  profile two-shot: Anne holds the cup out; his hand shakes violently toward it
const s12 = { id: 'cup_offer', t0: b(10),
  draw(g, t, lt) {
    PO.warp(g, g2 => streetLayer(g2, t, 'heat', { sunR: 160, sunX: 860, sunY: 250, mode: 'normal', hy: 930, f: 1250 }), 5, t * 3, { blur: 7, freq: .05, speed: 9, step: 6 });
    const V = new Wd.View({ cx: 0, cy: 270, cz: 0, f: 1550, hy: 1040 });
    const reach = ease.io(clamp((t - b(10, 2)) / 1.1));
    ST.actor(g, V, THW, -190, 700, tt => R.merge(R.idle(tt, { seed: 3 }), { yaw: Math.PI / 2 - .15, lean: .3, bob: -14,
      arms: { r: { hand: [lerp(-20, 10, reach), lerp(60, 150, reach), lerp(40, 190, reach)] }, l: { hand: [10, 130, 30] } }, hands: { r: 'claw', l: 'grip' },
      tremble: 1, breath: 3.5, head: { pitch: .1 }, face: { eyes: 'half', mouth: 'gasp', brow: 'worry', sweat: 1, look: [.6, .1] } }), t, { occlude: false });
    ST.actor(g, V, AN, 200, 720, tt => R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: -Math.PI / 2 + .2, lean: .18,
      arms: { l: { hand: [-10, 150, 150] }, r: { hand: [10, 145, 150] } }, hands: { l: 'grip', r: 'grip' }, breath: 1.6,
      face: { eyes: 'wide', mouth: 'talk', brow: 'worry', look: [-.6, 0] },
      prop: { z: 120, draw: (g2, J, pr, lw) => { const h = pr(J.wrl), h2 = pr(J.wrr); SE.cup(g2, (h[0] + h2[0]) / 2, (h[1] + h2[1]) / 2 + 6, .42, { lw, water: 1 }); } } }), t, { occlude: false });
    for (const k of EV.kick.filter(k => k > t - .6 && k <= t + HIT)) { const a = t - k; const [cx, cy] = V.p(-150, 455, 690); PT.drop(g, { x: cx + 6, y: cy + a * a * 2200 + a * 200, r: 9, trail: 0 }, 3); }
  },
  grade: () => ({ mood: 'heat' }), finish: () => ({ vig: .7 }),
};
// ---------------------------------------------------------------- 12b  insert: the trembling hand knocks the cup (19.11, the band answer)
const s12b = { id: 'cup_knock', t0: b(10, 8),
  draw(g, t, lt) {
    const hit = b(10, 12);
    PO.blurred(g, 16, g2 => streetLayer(g2, t, 'heat', { sunR: 160, sunX: 200, hy: 700, cy: 200 }));
    g.fillStyle = 'rgba(90,25,10,.25)'; g.fillRect(0, 0, W, H);
    // Anne's hand holding the cup (from the left), his hand reaching (from the right)
    const tip = t < hit ? 0 : ease.o3(clamp((t - hit) / .25)) * 1.4;
    const cx = 430 - 80 * tip, cy = 1020 + 120 * ease.i(clamp((t - hit) / .45));
    if (t < hit + .15) PT.handCU(g, 260, 1000, 1.6, -1.65, { curl: [.5, .75, .8, .82, .85], sleeve: '#2f5240', cuffCol: '#f3ece0', skin: '#f0c7a4' });
    SE.cup(g, cx, cy, 1.4, { tilt: -tip, lw: 6, water: t < hit ? 1 : 0 });
    if (t > hit) SE.waterSplash(g, 390, 860, t - hit, 1.5, { dir: -1, floor: 1700, seed: 4 });
    const approach = ease.io(clamp((t - b(10, 8)) / (hit - b(10, 8))));
    const knock = C.springHit(t - hit, 3, 5) * 60;
    PT.handCU(g, lerp(1150, 720, approach) - knock + noise(t * 50) * 14, 900 + noise(t * 43) * 12, 1.7, 1.45, { curl: [.2, .3, .25, .35, .4], spread: .2, sleeve: '#6a3420', cuffCol: '#d8cdb8', flush: 1, wet: .8 });
  },
  grade: () => ({ mood: 'heat' }), finish: () => ({ vig: .8 }),
  flash: (t, lt) => .35 * C.decay(t - b(10, 12), 14) * (t > b(10, 12) ? 1 : 0),
};

// ---------------------------------------------------------------- 13  high angle: his legs give out on the beats, he drops to one knee; Anne kneels and holds him
const s13 = { id: 'stagger', t0: b(11),
  draw(g, t, lt) {
    const drop = b(11, 8);
    const V = new Wd.View({ cx: lerp(-40, 40, lt / 1.8), cy: 600, cz: 230, f: 1000, hy: 520 });
    PO.warp(g, g2 => { MK.backdrop(g2, V, t, 'day', { sun: false }); Wd.drawItems(g2, V, MK.marketItems(t, { seed: 23, z0: 1300, skip: p => p.z < 1100 })); }, 6, t * 3, { blur: 2, freq: .05, speed: 9, step: 6 });
    const d = ease.o3(clamp((t - drop) / .3));
    ST.actor(g, V, THW, -40, 760, tt => {
      const dd = ease.o3(clamp((tt - drop) / .3));
      const P = R.merge(R.idle(tt, { seed: 3 }), { yaw: .35, lean: .3 + .2 * dd, tremble: 1, breath: 3.5, buckle: lerp(.35, 0, dd),
        head: { pitch: .35, roll: .12 }, face: { eyes: 'half', mouth: 'gasp', brow: 'worry', sweat: 1 }, arms: { l: { hand: [60, 80 - 60 * dd, 70] }, r: { hand: [-30, 120, 40] } }, hands: { l: 'open', r: 'grip' } });
      if (dd > 0) { P.bob = -120 * dd; P.legs = { l: [30, 13, lerp(10, 80, dd)], r: [-30, 13 + 50 * dd, lerp(0, -40, dd)] }; P.knees = { l: .1, r: .1 }; P.toe = { r: 1 - dd }; }
      return P;
    }, t, { occlude: false });
    ST.actor(g, V, AN, 200, 820, tt => {
      const kk = ease.io(clamp((tt - drop - .1) / .4));
      return R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: -.9, lean: .25 + .2 * kk, bob: -70 * kk, arms: { l: { hand: [-120, 120 - 40 * kk, 90] }, r: { hand: [-80, 150, 60] } }, hands: { l: 'grip', r: 'open' },
        head: { pitch: .3, yaw: -.2 }, breath: 2, face: { eyes: 'wide', mouth: kk > .5 ? 'talk' : 'gasp', brow: 'worry' } });
    }, t, { occlude: false });
    if (t > drop) { const a = t - drop; const [px, py] = V.p(-40, 0, 760); if (a < .5) for (let i = 0; i < 8; i++) K.ellipse(g, px + (hash(i) - .5) * 200 * (1 + a * 3), py - a * 120 * hash(i * 3), 20 + a * 80, 10 + a * 30, { fill: `rgba(210,190,160,${.5 * (1 - a * 2)})`, lw: 0 }); }
    for (const k of EV.clap.filter(k => k > t - .7 && k <= t + HIT)) { const a = t - k; const [cx, cy] = V.p(-30, 440 - 110 * d, 760); PT.drop(g, { x: cx, y: cy + a * a * 2000 + a * 150, r: 10, trail: 0 }, 3); }
  },
  grade: () => ({ mood: 'heat' }), finish: () => ({ vig: .74 }),
};

module.exports = [s08, s09, s10, s11, s12, s12b, s13];
