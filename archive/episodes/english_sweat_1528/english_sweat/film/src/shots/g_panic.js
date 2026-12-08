// 48.00 - 53.33  ENGLAND IN PANIC (the musical peak)
//  bells swing on the kicks and toll with the cracked bells; doors slam down the street one per kick, shutters on the
//  claps; the wealthy flee on horseback; Henry VIII's court recoils in a wave on the claps; the King rises and leaves.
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

const kick = MK.kickHit;
const draw = (g, ch, x, y, s, poseFn, t, o = {}) => PS.drawPerson(g, ch, poseFn(t), { x, y, s, lw: 4.2, t, lagA: poseFn(t - .07), lagB: poseFn(t - .16), ...o });

// ---------------------------------------------------------------- bells: a proper church bell (crown, shoulder, waist, sound-bow, lip) hung from a
// headstock on a beam, with its wheel and rope; a smaller bell behind. They swing on the beat and do not overlap.
function bellShape(g, s, lw, col) {
  const P = [[-55, 0], [-95, 30], [-110, 90], [-104, 160], [-112, 220], [-140, 275], [-168, 305], [-160, 318], [160, 318], [168, 305], [140, 275], [112, 220], [104, 160], [110, 90], [95, 30], [55, 0]];
  K.shape(g, P, { fill: col, lw, tension: .45, inner: g2 => {
    const gr = g2.createLinearGradient(-170, 0, 170, 0); gr.addColorStop(0, 'rgba(60,30,5,.55)'); gr.addColorStop(.3, 'rgba(255,230,160,.35)'); gr.addColorStop(.45, 'rgba(255,240,200,.15)'); gr.addColorStop(1, 'rgba(40,20,5,.65)');
    g2.fillStyle = gr; g2.fillRect(-180, 0, 360, 330);
    g2.strokeStyle = 'rgba(50,25,5,.55)'; g2.lineWidth = lw * .6; for (const yy of [60, 250, 268]) { g2.beginPath(); g2.moveTo(-200, yy); g2.lineTo(200, yy); g2.stroke(); }
    g2.font = 'italic 26px "IM FELL English"'; g2.fillStyle = 'rgba(60,30,8,.6)'; g2.textAlign = 'center'; g2.fillText('+ AVE MARIA +', 0, 245);
  } });
  K.ellipse(g, 0, 312, 160, 16, { fill: '#2a1608', lw });
}
function bellRig(g, x, y, s, ang, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const lw = 6 / s;
  // wheel (behind), turning with the bell
  g.save(); g.rotate(ang); K.ellipse(g, 0, 0, 230, 230, { fill: null, lw: lw * 3, ink: '#5a3a22' }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.line(g, [[0, 0], [Math.cos(a) * 225, Math.sin(a) * 225]], lw * 1.4, '#5a3a22', 1, false); } g.restore();
  // headstock + bell
  g.save(); g.rotate(ang);
  K.shape(g, [[-150, -30], [150, -30], [150, 20], [-150, 20]], { fill: '#6b4428', lw, smooth: false });
  g.translate(0, 20); bellShape(g, s, lw, o.col || '#b0832e');
  g.rotate(-ang * .35);   // the clapper lags the swing
  K.line(g, [[0, 30], [0, 270]], lw * 2.4, '#2a1608', 1, false); K.ellipse(g, 0, 282, 22, 26, { fill: '#2a1608', lw });
  g.restore();
  K.ellipse(g, 0, 0, 16, 16, { fill: '#3a2418', lw });
  g.restore();
}
const s30 = { id: 'bells', t0: b(27),
  draw(g, t, lt) {
    // belfry: stone walls, louvred openings with the sunset beyond, a great oak beam
    g.fillStyle = '#6e5e50'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 90) for (let x = (y / 90 % 2) * 70; x < W; x += 140) K.shape(g, [[x, y], [x + 136, y], [x + 136, y + 86], [x, y + 86]], { fill: K.cmix('#7a6a5a', '#5a4a3e', hash(x * .1 + y)), lw: 3, smooth: false });
    for (const lx of [90, 830]) { g.fillStyle = '#e8b070'; g.fillRect(lx, 180, 160, 520); for (let i = 0; i < 8; i++) K.shape(g, [[lx - 10, 200 + i * 62], [lx + 170, 200 + i * 62], [lx + 170, 232 + i * 62], [lx - 10, 232 + i * 62]], { fill: '#4a2e1c', lw: 3, smooth: false }); E.addLight(g, lx + 80, 440, 460, '#ffb060', .5); }
    const zoom = 1 + .05 * ease.io(clamp(lt / .9));
    g.save(); g.translate(W / 2, 900); g.scale(zoom, zoom); g.translate(-W / 2, -900);
    const sw = (ph) => Math.sin(TAU * (t + ph) / (2 * BEAT)) * .5;
    // the small bell behind (darker, out of focus)
    PO.blurred(g, 4, g2 => bellRig(g2, 820, 560, .75, sw(BEAT), { col: '#8a6424' }));
    K.shape(g, [[-40, 520], [W + 40, 520], [W + 40, 600], [-40, 600]], { fill: '#4a2e1c', lw: 6, smooth: false });   // the beam
    bellRig(g, 470, 640, 1.25, sw(0));
    // the rope from the wheel down out of frame
    const a0 = sw(0); K.line(g, [[470 + Math.cos(a0) * 230 * 1.25, 640 + Math.sin(a0) * 230 * 1.25], [560, H + 40]], 9, '#c9a46a', 1);
    g.restore();
    for (const bt of EV.bell.filter(x => x <= t + HIT && x > t - 1)) { const a = t - bt; for (let k = 0; k < 3; k++) { const r = (a * 900 + k * 90); g.save(); g.globalAlpha = .35 * (1 - a); g.strokeStyle = '#ffe2b0'; g.lineWidth = 8; g.beginPath(); g.arc(470, 1000, r, 0, TAU); g.stroke(); g.restore(); } }
  },
  grade: () => ({ mood: 'warm' }), finish: () => ({ vig: .7 }),
  flash: (t, lt) => .7 * C.decay(lt, 9),
};
// ---------------------------------------------------------------- doors slam one per kick; shutters on the claps; people flee
const SLAM0 = b(27, 8);
const KS = EV.kick.filter(k => k >= SLAM0 - .01 && k < b(28) + .01);
const CS = EV.clap.filter(k => k >= SLAM0 - .5 && k < b(28) + .01);
const s30b = { id: 'doors_slam', t0: SLAM0,
  draw(g, t, lt) {
    const V = new Wd.View({ cx: 0, cy: 230, cz: lerp(0, 260, ease.io(clamp(lt / .9))), f: 1100, hy: 820 });
    MK.backdrop(g, V, t, 'dusk', { sun: false, ps: .95 });
    const door = (side, i) => { const k = KS[(i * 2 + (side > 0 ? 1 : 0)) % Math.max(1, KS.length)]; if (k == null || i > 2) return 1; return 1 - ease.back(clamp((t + HIT - k) / .1)); };
    const shut = (side, i, idx) => { const c = CS[(i + idx + (side > 0 ? 1 : 0)) % Math.max(1, CS.length)]; return c == null ? 1 : 1 - ease.back(clamp((t + HIT - c) / .1)); };
    const items = MK.marketItems(t, { seed: 23, mood: 'dusk', mode: 'panic', z0: 700, half: 640, doorOpen: door, shutter: shut, stalls: false, horse: false, lit: .5, bunting: false, skip: p => p.z < 1500 || p.i % 2 === 0 });
    Wd.drawItems(g, V, items);
    // dust kicked up on each slam
    for (const k of KS) { const a = t - k; if (a > 0 && a < .5) { g.save(); g.globalAlpha = .4 * (1 - a / .5); g.fillStyle = '#d8c0a0'; for (let i = 0; i < 6; i++) K.ellipse(g, 200 + hash(k * 9 + i) * 680, 1250 - a * 200, 60 + a * 200, 30 + a * 60, { fill: '#d8c0a0', lw: 0 }); g.restore(); } }
  },
  grade: () => ({ mood: 'dusk', amt: .8 }), finish: () => ({ vig: .72 }),
};
// ---------------------------------------------------------------- the wealthy flee: galloping horse, rider in furs, carts, running townsfolk
const RICH = require('../person').makeChar({ name: 'rich', outfit: 'tunic', top: '#5a2430', sleeve: '#c99a3e', legs: '#2b2730', hat: 'flatcap', hatCol: '#1e1b22', feather: '#e8dcc0',
  hair: 'short', hairCol: '#3b2a20', beard: '#3b2a20', cape: true, capeCol: '#3a1f2a', capeLin: '#c99a3e', fur: '#8a6a4a', capeLen: .45, chain: true, seed: 50 });
const s31 = { id: 'flee', t0: b(28),
  draw(g, t, lt) {
    const v = 520;
    const hx = -500 + v * lt;
    const V = new Wd.View({ cx: hx - 60, cy: 300, cz: 0, f: 1150, hy: 960 });
    MK.backdrop(g, V, t, 'dusk', { sun: false, ps: .95 });
    const items = MK.marketItems(t, { seed: 41, mood: 'dusk', mode: 'panic', z0: 1300, stalls: false, horse: false, lit: .3, doorOpen: () => 0, shutter: () => 0 });
    // horse + rider (gallop: a stride every beat)
    items.push({ z: 900, draw: (g2, V2) => { const [sx, sy, s] = V2.p(hx, 0, 900); const ph = ((t / BEAT) % 1);
      SE.horse(g2, sx, sy, s * 1.15, ph, { lw: V2.lw(s), col: '#6a4a32', gallop: true, cloth: '#5a2430' });
      const bob = Math.sin(ph * TAU * 2) * 16 * s;
      PS.drawPerson(g2, RICH, R.merge(R.idle(t, { seed: 50 }), { yaw: Math.PI / 2 - .3, lean: .35, bob: -60, legs: { l: [40, 60, 40], r: [-40, 60, 40] }, knees: { l: .9, r: .9 },
        arms: { l: { hand: [30, 120, 120] }, r: { hand: [-20, 120, 120] } }, head: { yaw: -.6 }, face: { eyes: 'wide', mouth: 'o', brow: 'worry' } }), { x: sx - 20 * s, y: sy - 200 * s * 1.15 + bob, s: s, lw: V2.lw(s), t, wind: 1.2 }); } });
    // a cart rattling after him
    items.push({ z: 1250, draw: (g2, V2) => { const cx2 = hx - 700; const [sx, sy, s] = V2.p(cx2, 0, 1250); SE.cart(g2, sx - 330 * s, sy + Math.abs(Math.sin(t * 20)) * -6 * s, s, -t * 6, { lw: V2.lw(s), load: g3 => { E.sack(g3, -60, -170, 1.3, { lw: 4 }); E.crate(g3, 40, -170, 120, 90, { lw: 4 }); } });
      SE.horse(g2, sx, sy, s, ((t / BEAT + .3) % 1), { lw: V2.lw(s), col: '#7a5236', gallop: true }); } });
    // a physician hurrying the other way, book under his arm
    items.push({ z: 760, draw: (g2, V2) => ST.actor(g2, V2, CAST.docYoung, hx + 700 - 260 * lt, 760, ST.walker(CAST.docYoung.B, { stride: 110, yaw: -Math.PI / 2 + .2, lean: .2, arm: .3, face: { eyes: 'wide', mouth: 'frown', brow: 'worry' } }), t, { occlude: false }) });
    Wd.drawItems(g, V, items);
    PO.blurred(g, 10, g2 => { for (let i = -3; i < 6; i++) { const [sx, sy, s] = V.p(i * 700 + 200, 0, 480); g2.save(); g2.translate(sx, sy); g2.scale(s, s); E.barrel(g2, 0, 0, 1.6, { lw: 4 / s }); g2.restore(); } });
  },
  grade: () => ({ mood: 'dusk', amt: .8 }), finish: () => ({ vig: .7 }),
};
// ---------------------------------------------------------------- 32  the court of Henry VIII
function hall(g, t) {
  g.fillStyle = '#5a2230'; g.fillRect(0, 0, W, H);
  // tapestries + tall windows
  for (let i = 0; i < 3; i++) { const x = 40 + i * 360; K.shape(g, [[x, 140], [x + 300, 140], [x + 300, 860], [x, 860]], { fill: ['#6a5a3a', '#4a5a4a', '#6a4a3a'][i], lw: 5, smooth: false, inner: g2 => { g2.strokeStyle = 'rgba(230,200,140,.35)'; g2.lineWidth = 4; for (let k = 0; k < 6; k++) { g2.beginPath(); g2.arc(x + 150, 500, 40 + k * 30, 0, TAU); g2.stroke(); } g2.fillStyle = 'rgba(30,15,10,.25)'; for (let k = 0; k < 5; k++) g2.fillRect(x + 30 + k * 55, 600, 30, 200); } }); }
  // cloth of estate behind the throne with the Tudor rose
  K.shape(g, [[300, 100], [780, 100], [800, 1080], [280, 1080]], { fill: '#8e1f24', lw: 6, smooth: false, inner: g2 => { g2.strokeStyle = '#d6a845'; g2.lineWidth = 8; g2.strokeRect(310, 110, 460, 960); for (let k = 0; k < 8; k++) for (let j = 0; j < 12; j++) if ((k + j) % 2) SE.tudorRose(g2, 330 + k * 60, 150 + j * 80, 12, 2); } });
  K.shape(g, [[260, 80], [820, 80], [840, 160], [240, 160]], { fill: '#d6a845', lw: 6, smooth: false });
  SE.tudorRose(g, 540, 330, 90, 5);
  // checkered floor
  g.fillStyle = '#e6d6b4'; g.fillRect(0, 1080, W, H - 1080);
  for (let r = 0; r < 10; r++) for (let c = -4; c < 14; c++) if ((r + c) % 2) { const y0 = 1080 + r * r * 9 + r * 30, y1 = 1080 + (r + 1) * (r + 1) * 9 + (r + 1) * 30; const k0 = 1 + r * .2, k1 = 1 + (r + 1) * .2; g.fillStyle = '#3a2a22'; g.beginPath(); g.moveTo(540 + (c * 90 - 540) * k0, y0); g.lineTo(540 + ((c + 1) * 90 - 540) * k0, y0); g.lineTo(540 + ((c + 1) * 90 - 540) * k1, y1); g.lineTo(540 + (c * 90 - 540) * k1, y1); g.fill(); }
  // dais + throne
  K.shape(g, [[220, 1080], [860, 1080], [900, 1160], [180, 1160]], { fill: '#6b4428', lw: 6, smooth: false });
  K.shape(g, [[400, 1080], [680, 1080], [680, 560], [640, 520], [440, 520], [400, 560]], { fill: '#6b3a1a', lw: 6, smooth: false, inner: g2 => { g2.fillStyle = '#8e1f24'; g2.fillRect(430, 600, 220, 360); } });
  // torches
  for (const tx of [130, 950]) { K.shape(g, [[tx - 14, 600], [tx + 14, 600], [tx + 8, 760], [tx - 8, 760]], { fill: '#3a2418', lw: 4, smooth: false }); const fl = Math.sin(t * 11 + tx) * 6; K.shape(g, [[tx + fl * .4, 520 + fl], [tx + 26, 580], [tx + 14, 606], [tx - 14, 606], [tx - 26, 580]], { fill: '#f8b84a', lw: 3, tension: .55 }); E.addLight(g, tx, 570, 420, '#f3a64a', .55); }
}
const COURT = [0, 1, 2, 3].map(i => CAST.townsfolk(300 + i * 7, { rich: true, woman: i % 2 === 1 }));
const SICKC = CAST.townsfolk(333, { rich: true, woman: false });
// the King's handkerchief, held in his right hand
const hanky = (g2, J, pr, lw) => { const h = pr(J.wrr); K.shape(g2, [[h[0] - 14, h[1] - 4], [h[0] + 14, h[1] - 8], [h[0] + 18, h[1] + 22], [h[0] + 4, h[1] + 40], [h[0] - 12, h[1] + 26]], { fill: '#f4efe2', lw: lw * .8, tension: .4 }); };
const s32 = { id: 'court', t0: b(29),
  draw(g, t, lt) {
    const fall = EV.clap.find(c => c >= b(29) - .05) ?? b(29, 4);     // a courtier collapses at the King's feet on the clap
    const rise = b(29, 8);                                               // the King jumps up and recoils
    const push = 1 + .06 * ease.io(clamp(lt / 1.78));
    g.save(); g.translate(W / 2, 900); g.scale(push, push); g.translate(-W / 2, -900);
    hall(g, t);
    const KING = CAST.henry;
    // 1) the sweating King on his throne, mopping his brow  2) he leaps up, recoils, handkerchief to his mouth, waving them back
    draw(g, KING, 540, 1110 - 30 * ease.o3(clamp((t - rise) / .3)), lerp(1.9, 1.62, ease.o3(clamp((t - rise) / .3))), tt => {
      const u = ease.back(clamp((tt - rise) / .3));
      const wipe = Math.sin(TAU * tt / BEAT);
      const P = R.merge(R.idle(tt, { B: KING.B, seed: 30 }), { yaw: 0, tremble: .35, breath: 2.4, prop: { z: 200, draw: hanky } });
      if (u < .2) {
        P.bob = -95; P.legs = { l: [40, 13, 80], r: [-40, 13, 80] }; P.knees = { l: .3, r: .3 }; P.lean = .08;
        P.arms = { r: { hand: [-62, 232 + 10 * wipe, 40] }, l: { hand: [-60, 95, 90] } }; P.hands = { r: 'grip' }; P.wrist = { r: -.6 };
        P.head = { pitch: .12, yaw: -.1 };
        P.face = { eyes: 'half', mouth: 'gasp', brow: 'worry', sweat: 1, flush: 1.2, look: [.3, .6] };
      } else {
        P.lean = -.18 * u; P.sway = -20 * u;
        P.arms = { r: { hand: [-40, 160, 70] }, l: { swing: 1.5, out: .6, elbow: .2 } }; P.hands = { r: 'grip', l: 'open' };
        P.head = { pitch: -.1, yaw: .15 };
        P.face = { eyes: 'wide', mouth: 'closed', brow: 'worry', sweat: 1, flush: 1.2, look: [.4, .7] };
      }
      return P;
    }, t);
    // the sick courtier at the foot of the dais: clutches his chest and drops on the clap
    draw(g, SICKC, 290, 1520, 1.6, tt => {
      const dd = ease.o3(clamp((tt - fall) / .3));
      const P = R.merge(R.idle(tt, { B: SICKC.B, seed: 333 }), { yaw: .5, lean: .3 + .3 * dd, tremble: .6, breath: 3, head: { pitch: .2 },
        face: { eyes: dd > .5 ? 'closed' : 'half', mouth: 'gasp', brow: 'worry', sweat: 1, flush: 1.5 } });
      P.arms = { l: { hand: [10, 120, 40] }, r: { hand: [-20, 125, 44] } }; P.hands = { l: 'claw', r: 'claw' };
      P.bob = -125 * dd; P.legs = { l: [30, 13, lerp(10, 90, dd)], r: [-30, 13, lerp(0, 70, dd)] }; P.knees = { l: .1, r: .1 };
      return P;
    }, t);
    // the other courtiers, at the sides, shrink back from him in a wave on the claps
    const claps = EV.clap.filter(c => c >= b(29) - .05 && c < b(30));
    const pos = [[110, 1360, 1.3], [970, 1360, 1.3], [60, 1560, 1.5], [1020, 1560, 1.5]];
    COURT.forEach((ch, i) => {
      const [x, y, s] = pos[i];
      const ci = claps[Math.min(claps.length - 1, Math.floor(i / 2))] ?? fall;
      draw(g, ch, x, y, s, tt => {
        const u = ease.back(clamp((tt - ci) / .18));
        const away = x < W / 2 ? -1 : 1;
        return R.merge(R.idle(tt, { B: ch.B, seed: 300 + i }), { yaw: -away * .6 + away * u * .4, lean: -.15 * u, sway: away * 26 * u,
          head: { yaw: -away * .4 }, arms: u > .3 ? { l: { hand: [-10, 205, 60] }, r: { swing: .8, out: .4, elbow: 1.0 } } : undefined, hands: u > .3 ? { l: 'open' } : undefined,
          face: { eyes: u > .3 ? 'wide' : 'open', mouth: u > .3 ? 'gasp' : 'closed', brow: u > .3 ? 'worry' : 'neutral' } });
      }, t);
    });
    g.restore();
  },
  grade: () => ({ mood: 'royal' }), finish: () => ({ vig: .72 }),
  flash: (t, lt) => .5 * C.decay(lt, 10),
};

module.exports = [s30, s30b, s31, s32];
