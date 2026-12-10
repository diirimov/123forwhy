// 23.64 - 36.36  CHRISTMAS DAY: the drop -- dawn, men climb out of both lines by the hundred; they meet in the middle;
// chocolate for a cigar; caps and buttons swapped; photographs from home; Sarge holds up a football.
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
const { barT: b, clamp, lerp, ease, W, H, TAU, noise, hash, BEAT, EV, HIT, lastEvent } = C;
const TOM = CAST.tom, KARL = CAST.karl, SARGE = CAST.sarge, HANS = CAST.hans;

const laugh = (t, seed) => ({ eyes: Math.sin(t * 7 + seed) > .2 ? 'half' : 'open', mouth: 'laugh', brow: 'raised' });
const talkFace = (t, seed) => ({ eyes: 'open', mouth: Math.sin(t * 9 + seed) > 0 ? 'talk' : 'smile', brow: 'raised' });
// a crowd member walking toward the middle from his own line
function crowdWalker(side, i, x0, z0, x1, z1, t0, dur, t) {
  const ch = CAST.trooper(side, i), u = clamp((t - t0) / dur), x = lerp(x0, x1, u), z = lerp(z0, z1, u);
  const yaw = Math.atan2(x1 - x0, z1 - z0);   // heading in the x-z plane: 0 = away from camera? (towards +z)
  const walking = u < 1;
  const pose = walking ? L.walkPose(ch, { yaw: yaw + Math.PI, t0: t0 + hash(i) * BEAT, stride: 66, arm: .35, face: talkFace(t, i) }) : L.idle(ch, { seed: i, yaw: (side === 'brit' ? .6 : -.6), face: laugh(t, i) });
  return L.actor(ch, x, z, pose, t);
}

// ---------------------------------------------------------------- 14  23.64  DROP: dawn of Christmas Day; men pour out of both trenches toward each other
const s14 = { id: 'dawn_crowd', t0: b(13), mood: 'dawn',
  draw(g, t, lt) {
    const u = ease.io(clamp(lt / 1.82));
    const V = new Wd.View({ cx: lerp(-80, 60, u), cy: lerp(420, 330, u), cz: lerp(-300, -150, u), f: 1150, hy: 820 });
    const items = [];
    for (let i = 0; i < 12; i++) {      // Germans from the far line
      const x0 = -1700 + i * 300 + hash(i * 7) * 120, d = .2 + hash(i) * .7;
      items.push(crowdWalker('germ', i, x0, 4600, x0 * .5, 2600 + hash(i * 3) * 600, b(13) - d, 2.4, t));
    }
    for (let i = 0; i < 9; i++) {       // the British, from our side, their backs to us
      const x0 = -1300 + i * 320 + hash(i * 5) * 100, d = hash(i + 9) * .6;
      items.push(crowdWalker('brit', i + 20, x0, 500, x0 * .6, 2100 + hash(i * 2) * 500, b(13) - .3 + d, 2.6, t));
    }
    L.nml(g, t, V, { mood: 'dawn', sun: [760, 700, 60], zFar: 5000, trees: L.treeRow(9, -2600, 2600, null, 4), craters: 10, stumps: 5, clear: (x, z) => z > 1500 && z < 4200 && Math.abs(x) < 1400, items, fogA: .45, lowFogA: .3 });
    FR.snow(g, t, { n: 60, seed: 31, wind: 10, a: .7 });
  },
  grade: () => ({ mood: 'warm', lights: .8 }),
  flash: (t, lt) => .45 * C.decay(lt, 8),
};

// ---------------------------------------------------------------- 15  25.45  the meeting: handshakes, back slaps, a pipe lit for a stranger
const s15 = { id: 'meeting', t0: b(14), mood: 'day',
  draw(g, t, lt) {
    const u = ease.io(clamp(lt / 1.82));
    const V = new Wd.View({ cx: lerp(120, -120, u), cy: 300, cz: 0, f: 1150, hy: 860 });
    const items = [];
    const pair = (bi, gi, x, z, seed) => {
      const B = CAST.trooper('brit', bi), G = CAST.trooper('germ', gi);
      const pump = tt => 8 * Math.sin((tt + seed) * 2 * Math.PI / BEAT);
      items.push(L.actor(B, x - 85, z, tt => R.merge(R.idle(tt, { B: B.B, seed }), { yaw: Math.PI / 2 - .35, arms: { r: { hand: [-22, 60 + pump(tt), 84] } }, hands: { r: 'grip' }, face: laugh(tt, seed) }), t));
      items.push(L.actor(G, x + 85, z + 10, tt => R.merge(R.idle(tt, { B: G.B, seed: seed + 1 }), { yaw: -Math.PI / 2 + .35, arms: { r: { hand: [-22, 60 + pump(tt), 84] }, l: { hand: [60, 170, 90] } }, hands: { r: 'grip', l: 'open' }, face: talkFace(tt, seed) }), t));
    };
    pair(30, 30, -420, 1250, 1); pair(31, 31, 380, 1450, 2); pair(32, 32, -60, 2100, 3); pair(33, 33, 820, 2400, 4); pair(34, 34, -900, 2300, 5);
    // a little group laughing in the foreground right: Hans and two Brits
    items.push(L.actor(HANS, 640, 900, tt => R.merge(R.idle(tt, { B: HANS.B, seed: 7 }), { yaw: -.7, arms: { l: { hand: [60, 120 + 20 * Math.max(0, Math.sin(tt * 6)), 80] } }, hands: { l: 'open' }, face: laugh(tt, 3) }), t));
    items.push(L.actor(CAST.brit(36), 900, 1000, tt => R.merge(R.idle(tt, { B: CAST.brit(36).B, seed: 8 }), { yaw: -1.3, face: laugh(tt, 4) }), t));
    L.nml(g, t, V, { mood: 'day', sun: [200, 420, 42], zFar: 4800, trees: L.treeRow(9, -2600, 2600, null, 4), craters: 6, stumps: 4, clear: (x, z) => z < 3000, items, fogA: .4 });
    FR.snow(g, t, { n: 40, seed: 32, wind: 10, a: .6 });
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 16  27.27  insert: a brass Christmas tin of chocolate offered; a cigar comes back
const s16 = { id: 'exchange', t0: b(15), mood: 'warm',
  draw(g, t, lt) {
    L.bgBlur(g, 20, g2 => { const V = new Wd.View({ cx: 0, cy: 300, cz: 0, f: 1100, hy: 700 }); L.nml(g2, t, V, { mood: 'day', zFar: 4000, craters: 5, stumps: 3, trees: L.treeRow(7, -2000, 2000, null, 2) }); });
    const give = b(15, 6), back = b(15, 11);
    const reach = ease.io(clamp((t - b(15)) / .45));
    const swap = ease.io(clamp((t - give) / .4));
    // Tom's hand (left) offers the open tin with a chocolate bar
    const tx = lerp(-200, 310, reach), ty = 1050;
    PT.handCU(g, tx - 60, ty + 210, 1.2, Math.PI - .2, { curl: [.1, .3, .35, .4, .45], skin: '#efc29e', cuffCol: '#5c4d31', sleeve: '#7a6845', plainCuff: true });
    FR.tin(g, tx + 40, ty, 1.35, -.08, 5);
    // the chocolate bar leaves the tin for Karl's fingers
    FR.chocolate(g, lerp(tx + 40, 700, swap), lerp(ty - 20, 860, swap), 1.2, lerp(-.1, .25, swap), 5);
    // Karl's hand (right) takes the chocolate; then offers a cigar back
    const kx = lerp(W + 300, 760, ease.io(clamp((t - b(15, 3)) / .4)));
    PT.handCU(g, kx + 120, 830 + 20 * swap, 1.15, Math.PI / 2 - .15, { curl: [.2, .4 + .3 * swap, .5 + .3 * swap, .55 + .3 * swap, .6 + .3 * swap], mirror: true, skin: '#f0c8a6', cuffCol: '#3f4b3e', sleeve: '#6d7363', plainCuff: true });
    if (t > back - .3) { const c = ease.io(clamp((t - back + .3) / .4)); PT.handCU(g, lerp(W + 300, 780, c), 600, 1.05, Math.PI / 2 - .05, { curl: [.5, .7, .75, .8, .8], mirror: true, skin: '#e8b48c', cuffCol: '#3f4b3e', sleeve: '#6d7363', plainCuff: true }); FR.cigar(g, lerp(W + 120, 560, c), lerp(590, 600, c), 1.5, -.1, 5); }
    E.addLight(g, tx + 40, ty, 500, '#fff0c0', .25);
  },
  grade: () => ({ mood: 'warm', lights: .8 }),
};

// ---------------------------------------------------------------- 17  29.09  E-major bar: they swap caps and laugh; Karl offers a button
const s17 = { id: 'swap_caps', t0: b(16), mood: 'day',
  draw(g, t, lt) {
    L.bgBlur(g, 14, g2 => { const V = new Wd.View({ cx: 0, cy: 300, cz: 0, f: 1100, hy: 860 }); const items = [];
      for (let i = 0; i < 6; i++) items.push(L.actor(CAST.trooper(i % 2 ? 'germ' : 'brit', 40 + i), -1300 + i * 520, 2200 + 300 * (i % 3), L.idle(CAST.trooper(i % 2 ? 'germ' : 'brit', 40 + i), { seed: i, yaw: (i % 2 ? -.6 : .6), face: laugh(t, i) }), t));
      L.nml(g2, t, V, { mood: 'day', sun: [900, 420, 40], zFar: 4800, craters: 6, stumps: 4, items, trees: L.treeRow(7, -2000, 2000, null, 2) }); });
    const sw = ease.back(clamp((t - b(16, 4)) / .3));       // the swap happens on beat 2
    const swapped = t > b(16, 4) + .15;
    const lift = Math.sin(Math.PI * clamp((t - b(16, 4) + .15) / .3));
    const tomD = swapped ? { ...TOM.D, hat: 'feld' } : TOM.D, karlD = swapped ? { ...KARL.D, hat: 'bcap', hatCol: '#7a6845' } : KARL.D;
    const lA = t > b(16, 6);
    PT.portrait(g, tomD, 330, 760 - 40 * lift, .44, { yaw: .3, gaze: [.6, 0], wide: lA ? .9 : .4, open: lA ? .35 + .15 * Math.abs(Math.sin(t * 10)) : .1, teeth: 1, lid: lA ? .8 : 1, browOut: .5, light: 1, flush: .35 });
    PT.portrait(g, karlD, 760, 820 - 40 * lift, .45, { yaw: -.3, gaze: [-.6, 0], wide: lA ? .9 : .4, open: lA ? .3 + .15 * Math.abs(Math.sin(t * 9 + 1)) : .1, teeth: 1, lid: lA ? .8 : 1, browOut: .5, light: -1, flush: .3 });
    // Karl's hand holds up a brass button between finger and thumb
    if (t > b(16, 9)) { const u = ease.back(clamp((t - b(16, 9)) / .3)); const hx = 960, hy = lerp(1500, 1110, u);
      PT.handCU(g, hx, hy, .9, Math.PI - .3, { curl: [.1, .2, .85, .9, .9], skin: '#f0c8a6', cuffCol: '#3f4b3e', sleeve: '#6d7363', plainCuff: true });
      K.ellipse(g, hx - 30, hy - 150, 20, 20, { fill: '#d6ae4e', lw: 4, inner: g2 => PT.soft(g2, hx - 36, hy - 156, 10, 10, '#fff4c8', .8) }); K.glow(g, hx - 36, hy - 156, 50, '#fff1b8', .5 * C.decay(t - b(16, 9) - .2, 3)); }
  },
  grade: () => ({ mood: 'day', lights: .6 }),
  flash: (t, lt) => .2 * C.decay(t - b(16, 4), 10) * (t > b(16, 4) ? 1 : 0),
};

// ---------------------------------------------------------------- 18  30.91  insert: two photographs side by side, held out to each other
const s18 = { id: 'photos', t0: b(17), mood: 'warm',
  draw(g, t, lt) {
    L.bgBlur(g, 22, g2 => { g2.fillStyle = '#8a7a62'; g2.fillRect(0, 0, W, H); PT.portrait(g2, KARL.D, 760, 420, .55, { gaze: [-.3, .5], wide: .5, teeth: .6 }); PT.portrait(g2, TOM.D, 280, 460, .55, { gaze: [.3, .5], wide: .5, teeth: .6 }); });
    const inK = ease.o3(clamp(lt / .45)), inT = ease.o3(clamp((lt - .4) / .45));
    FR.photo(g, lerp(W + 400, 720, inK), 980, 1.05, .1, 'karl', 5);
    PT.handCU(g, lerp(W + 400, 720, inK) + 120, 1300, .95, Math.PI - .5, { curl: [.1, .5, .55, .6, .65], mirror: true, skin: '#f0c8a6', cuffCol: '#3f4b3e', sleeve: '#6d7363', plainCuff: true });
    FR.photo(g, lerp(-400, 340, inT), 1010, 1.05, -.12, 'tom', 5);
    PT.handCU(g, lerp(-400, 340, inT) - 110, 1330, .95, Math.PI + .5, { curl: [.1, .5, .55, .6, .65], skin: '#efc29e', cuffCol: '#5c4d31', sleeve: '#7a6845', plainCuff: true });
    E.addLight(g, 540, 700, 900, '#fff0c8', .3);
  },
  grade: () => ({ mood: 'warm', lights: .8 }),
};

// ---------------------------------------------------------------- 19  32.73  faces: Karl tells him about Greta; Tom laughs (cross-cut on the half bar)
const s19 = { id: 'faces_smile', t0: b(18), mood: 'day',
  draw(g, t, lt) {
    const half = lt > .91;
    L.bgBlur(g, 16, g2 => { const V = new Wd.View({ cx: half ? 300 : -300, cy: 300, cz: 0, f: 1100, hy: 820 }); L.nml(g2, t, V, { mood: 'day', sun: [half ? 200 : 880, 400, 40], zFar: 4800, craters: 6, stumps: 4, trees: L.treeRow(7, -2000, 2000, null, 2) }); });
    const push = 1 + .04 * ((lt % .91) / .91);
    g.save(); g.translate(W / 2, 850); g.scale(push, push); g.translate(-W / 2, -850);
    if (!half) PT.portrait(g, KARL.D, W / 2 + 30, 820, .62, { yaw: -.2, gaze: [-.45, -.05], open: .12 + .18 * Math.abs(Math.sin(t * 8)), teeth: .8, wide: .6, browOut: .4, light: -1, flush: .3, blink: lt > .5 && lt < .6 ? 1 : 0 });
    else PT.portrait(g, TOM.D, W / 2 - 30, 820, .62, { yaw: .2, gaze: [.45, -.05], open: .35 + .15 * Math.abs(Math.sin(t * 11)), teeth: 1, wide: 1, lid: .75, browOut: .5, light: 1, flush: .4 });
    g.restore();
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

// ---------------------------------------------------------------- 20  34.55  Sarge holds up a football; heads turn; the crowd cheers
const s20 = { id: 'football_up', t0: b(19), mood: 'day',
  draw(g, t, lt) {
    const up = ease.back(clamp((t - b(19, 2)) / .35));
    const V = new Wd.View({ cx: 0, cy: 120, cz: 0, f: 1000, hy: 1250 });
    const items = [];
    const ring = [[-560, 1500, 'germ', 50], [-260, 1900, 'brit', 51], [300, 1850, 'germ', 52], [620, 1500, 'brit', 53], [-900, 2300, 'germ', 54], [900, 2300, 'germ', 55], [0, 2600, 'brit', 56]];
    for (const [x, z, sd, i] of ring) { const ch = CAST.trooper(sd, i); items.push(L.actor(ch, x, z, tt => R.merge(R.idle(tt, { B: ch.B, seed: i }), { yaw: -Math.atan2(x, 600) * .8, head: { pitch: -.25 * up, yaw: 0 },
      arms: up > .5 && i % 2 ? { l: { swing: .7, out: .6, elbow: .4 }, r: { swing: .7, out: .6, elbow: .4 } } : undefined, face: up > .3 ? { eyes: 'open', mouth: 'laugh', brow: 'raised', look: [0, -.6] } : talkFace(tt, i) }), t)); }
    items.push(L.actor(KARL, -330, 1100, tt => R.merge(R.idle(tt, { B: KARL.B, seed: 3 }), { yaw: .6, head: { pitch: -.25 * up }, face: { eyes: 'open', mouth: up > .3 ? 'laugh' : 'smile', brow: 'raised', look: [.4, -.6] } }), t));
    items.push(L.actor(TOM, 380, 1050, tt => R.merge(R.idle(tt, { B: TOM.B, seed: 4 }), { yaw: -.6, head: { pitch: -.25 * up }, face: { eyes: 'open', mouth: up > .3 ? 'laugh' : 'smile', brow: 'raised', look: [-.4, -.6] } }), t));
    // Sarge in the middle, ball over his head
    items.push(L.actor(SARGE, 0, 820, tt => { const uu = ease.back(clamp((tt - b(19, 2)) / .35)); return R.merge(R.idle(tt, { B: SARGE.B, seed: 2 }), { yaw: 0, arms: { l: { hand: [lerp(40, 60, uu), lerp(110, 420, uu), lerp(80, 30, uu)] }, r: { hand: [lerp(-40, -60, uu), lerp(110, 420, uu), lerp(80, 30, uu)] } }, hands: { l: 'open', r: 'open' }, face: { eyes: 'open', mouth: 'grin', brow: 'raised', look: [0, -.4] } }); }, t));
    items.push({ z: 815, draw: (g2, V2) => { const [sx, sy, s] = V2.p(0, lerp(200, 560, up), 790); FR.football(g2, sx, sy, 42 * s, t * .5, V2.lw(s)); } });
    L.nml(g, t, V, { mood: 'day', sun: [540, 560, 60], zFar: 5000, trees: L.treeRow(7, -2000, 2000, null, 2), craters: 4, stumps: 4, clear: (x, z) => z < 3200, items, fogA: .35 });
    if (up > .1) { const [sx, sy] = V.p(0, 560, 790); K.glow(g, sx, sy, 300, '#fff0c0', .35 * C.decay(t - b(19, 2) - .3, 2)); }
  },
  grade: () => ({ mood: 'day', lights: .6 }),
};

module.exports = [s14, s15, s16, s17, s18, s19, s20];
module.exports.laugh = laugh;
module.exports.talkFace = talkFace;
