// 21.33 - 28.44  INSIDE THE BODY: push into his chest -> an anatomical plate (the studio's "PLATE" style); the heart
// races with the music (kicks + heartbeat 'lubs', then every 16th of the squeezed hook), beats alone in the stop;
// match cut heart -> burning sun; the street is full of the sick; Thomas realises he is not alone.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PT = require('../portrait');
const Wd = require('../world');
const ST = require('../stage');
const CAST = require('../cast');
const SE = require('../sets');
const MK = require('../market');
const PO = require('../post');
const { makeChar } = require('../person');
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, hash, BEAT, BAR, S16, EV, HIT, lastEvent } = C;

const THW = makeChar({ ...CAST.thomas, name: 'thomasWet', top: '#57281a', sleeve: '#6a3420', legs: '#2c2632', B: undefined, body: 'adult' });
const AN = CAST.anne;
const HX = W / 2, HY = 860;      // heart position on screen (shared with the match cut)

// heart beat envelope: kicks + heartbeat events; in the squeezed bar every 16th; in the stop only the heartbeats
function beatEnv(t) {
  const ev = t > b(13) && t < b(13, 12) ? null : [...EV.kick, ...EV.heartbeat];
  let d;
  if (!ev) d = ((t + HIT) % S16 + S16) % S16;
  else d = lastEvent(ev.sort((a, c) => a - c), t + HIT);
  return Math.exp(-d * 14) * (d < 0 ? 0 : 1);
}

function plate(g, t, o = {}) {
  // parchment page
  g.fillStyle = '#efe1c0'; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = .5; g.drawImage(PO.paper(), 0, 0); g.restore();
  g.strokeStyle = 'rgba(110,40,30,.65)'; g.lineWidth = 4; g.strokeRect(60, 120, W - 120, H - 240); g.lineWidth = 1.5; g.strokeRect(76, 136, W - 152, H - 272);
  g.fillStyle = '#5a2a1a'; g.font = '40px "IM FELL English SC"'; g.textAlign = 'left'; g.fillText('PLATE II · THE HEART', 110, H - 175);
  g.font = 'italic 32px "IM FELL English"'; g.fillStyle = 'rgba(90,42,26,.8)'; g.fillText('of the sweating sickness, as it was observed', 110, H - 135);
  // ribcage in faint ink
  g.save(); g.strokeStyle = 'rgba(70,40,25,.35)'; g.lineWidth = 6;
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(HX, HY - 260 + i * 95, 330 - i * 8, 130, 0, sd > 0 ? -Math.PI * .45 : Math.PI * .55, sd > 0 ? Math.PI * .45 : Math.PI * 1.45); g.stroke(); }
  g.fillStyle = 'rgba(70,40,25,.18)'; g.fillRect(HX - 24, HY - 360, 48, 600); g.restore();
  heart(g, HX, HY, 1, t, o);
  // foreground ribs, out of focus, drifting (depth)
  PO.blurred(g, 7, g2 => { g2.strokeStyle = 'rgba(236,220,190,.7)'; g2.lineWidth = 30; g2.lineCap = 'round'; const dx = 30 * Math.sin(t * .6); for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { g2.beginPath(); g2.arc(HX + dx + sd * 80, HY - 420 + i * 230, 560, sd < 0 ? Math.PI * .78 : Math.PI * .02, sd < 0 ? Math.PI * .98 : Math.PI * .22); g2.stroke(); } });
  // labels
  const lab = (x, y, tx, sub, lx, ly) => { K.line(g, [[lx, ly], [x - 10, y - 12]], 2.5, 'rgba(90,42,26,.7)', 1, false); g.fillStyle = '#4a2214'; g.font = 'italic 60px "IM FELL English"'; g.fillText(tx, x, y); g.font = 'italic 44px "IM FELL English"'; g.fillStyle = 'rgba(150,50,40,.95)'; g.fillText(sub, x, y + 48); };
  lab(700, 440, 'Arteries', 'pounding', 600, 500); lab(700, 1110, 'Heart', o.sub || 'racing', 610, 1000);
  // pulse line along the bottom, drawn by the beats
  pulseLine(g, t, o);
}
function heart(g, x, y, s, t, o = {}) {
  // contraction: atria squeeze just before the beat, ventricles squeeze + twist on it
  const v = o.still ? 0 : beatEnv(t), a = o.still ? 0 : beatEnv(t + .09);
  g.save(); g.translate(x, y); g.scale(s, s);
  const lw = 6 / s;
  // glow behind, pulsing with the beat
  K.glow(g, 0, 60, 520 + 120 * v, '#ff3a20', .25 + .45 * v, 'source-over');
  // great vessels (behind), with blood racing through them
  const flow = (P, col, speed, n) => { for (let k = 0; k < n; k++) { const u = ((t * speed + k / n) % 1 + 1) % 1; const seg = u * (P.length - 1), i0 = Math.floor(seg), f = seg - i0; const p0 = P[i0], p1 = P[Math.min(P.length - 1, i0 + 1)]; K.ellipse(g, lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f), 9, 9, { fill: col, lw: 0, alpha: .7 }); } };
  const aorta = [[10, -140], [-10, -290], [40, -350], [130, -355], [190, -300], [185, -200]];
  K.shape(g, [[-20, -150], [-10, -300], [40, -362], [130, -362], [195, -300], [178, -272], [125, -322], [70, -318], [40, -262], [50, -150]], { fill: '#c8433a', lw, tension: .45, inner: g2 => { PT.soft(g2, 80, -330, 120, 30, '#ffd0c0', .45); } });
  K.shape(g, [[-120, -140], [-130, -330], [-80, -336], [-70, -140]], { fill: '#4a6aa0', lw, tension: .3, inner: g2 => PT.soft(g2, -110, -250, 14, 80, '#c0d0ff', .4) });
  K.shape(g, [[40, -120], [120, -250], [200, -240], [210, -210], [140, -200], [90, -110]], { fill: '#6e86b8', lw, tension: .4 });
  const sp = t > b(13) && t < b(13, 12) ? 2.6 : 1.1;
  flow(aorta, '#ff9a8a', sp, 6); flow([[-100, -330], [-100, -150]], '#a8c0ff', sp * .8, 4);
  // atria (top lobes)
  for (const sd of [-1, 1]) { g.save(); g.translate(sd * 120, -130); g.scale(1 - .22 * a, 1 - .22 * a);
    K.shape(g, [[-80, 20], [-60, -60], [0, -85], [60, -60], [80, 20], [0, 50]], { fill: sd < 0 ? '#9a3a4a' : '#a8443a', lw, tension: .5, inner: g2 => PT.soft(g2, -20, -40, 50, 30, '#ffd8c8', .35) }); g.restore(); }
  // ventricles: squeeze + twist
  g.save(); g.rotate(-.06 * v); g.scale(1 - .1 * v, 1 - .07 * v);
  const P = [[-160, -120], [-60, -170], [60, -175], [170, -110], [215, 20], [170, 170], [60, 300], [10, 350], [-60, 300], [-170, 160], [-215, 10]];
  K.shape(g, P, { fill: o.col || '#b8352c', lw, tension: .5, inner: g2 => {
    // form: deep shadow side, rim light, a wet specular highlight
    PT.soft(g2, 110, 90, 220, 300, '#4a0808', .7); PT.soft(g2, -120, -40, 120, 100, '#ffd8c8', .45 + .2 * v);
    g2.strokeStyle = 'rgba(255,220,200,.6)'; g2.lineWidth = 9; g2.beginPath(); g2.moveTo(-200, -20); g2.quadraticCurveTo(-190, 150, -70, 290); g2.stroke();
    K.ellipse(g2, -110, -90, 34, 18, { fill: 'rgba(255,255,255,.55)', lw: 0 }, -.5);
    g2.strokeStyle = 'rgba(80,10,10,.6)'; g2.lineWidth = 6; g2.beginPath(); g2.moveTo(-20, -160); g2.bezierCurveTo(30 + 20 * v, -20, -10, 150, 20, 330); g2.stroke();
    g2.strokeStyle = 'rgba(232,192,112,.85)';
    const br = (x0, y0, an, L, dd) => { if (dd > 3) return; const x1 = x0 + Math.sin(an) * L, y1 = y0 + Math.cos(an) * L; g2.lineWidth = 6 - dd * 1.4; g2.beginPath(); g2.moveTo(x0, y0); g2.quadraticCurveTo((x0 + x1) / 2 + 12, (y0 + y1) / 2, x1, y1); g2.stroke(); br(x1, y1, an - .45, L * .7, dd + 1); br(x1, y1, an + .4, L * .65, dd + 1); };
    br(-120, -40, .25, 110, 0); br(110, -20, -.2, 100, 0);
  } });
  g.restore();
  g.restore();
}
function pulseLine(g, t, o) {
  const y0 = 1520, x0 = 110, x1 = W - 110;
  g.save(); g.beginPath(); g.rect(x0, y0 - 140, x1 - x0, 260); g.clip();
  g.strokeStyle = '#7a2218'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
  const span = 1.6;
  for (let i = 0; i <= 220; i++) {
    const u = i / 220, tt = t - span * (1 - u);
    const e = o.flat && tt > o.flat ? 0 : beatEnv(tt);
    const spike = e > .85 ? -110 * Math.sin((1 - e) * 40) : -20 * e;
    const x = lerp(x0, x1, u), y = y0 + spike;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke(); g.restore();
  K.ellipse(g, x1, y0 + (-20 * beatEnv(t)), 9, 9, { fill: '#b8352c', lw: 3 });
}

// ---------------------------------------------------------------- 14  push into the chest -> plate; "Their hearts raced."
const s14 = { id: 'into_chest', t0: b(12),
  draw(g, t, lt) {
    const z = ease.i3(clamp(lt / .55));
    if (z < 1) {
      // he presses a hand to his chest; the camera rushes in
      g.save(); g.translate(W / 2, 1150); g.scale(1 + z * 7, 1 + z * 7); g.translate(-W / 2, -1150);
      PO.warp(g, g2 => { const V = new Wd.View({ cx: 0, cy: 290, cz: 0, f: 1200, hy: 900 }); MK.backdrop(g2, V, t, 'day', { sunR: 180, sunX: 540, sunY: 240 }); Wd.drawItems(g2, V, MK.marketItems(t, { seed: 23, z0: 1400, skip: p => p.z < 1200 })); }, 6, t * 3, { blur: 6, freq: .05, speed: 9, step: 6 });
      const V = new Wd.View({ cx: 0, cy: 290, cz: 0, f: 1500, hy: 1000 });
      ST.actor(g, V, THW, 0, 620, tt => R.merge(R.idle(tt, { seed: 3 }), { yaw: 0, lean: .1, arms: { l: { hand: [16, 112, 40] }, r: { hand: [-20, 104, 38] } }, hands: { l: 'open', r: 'open' },
        head: { pitch: .25 }, face: { eyes: 'half', mouth: 'gasp', brow: 'worry', sweat: 1 } }), t, { occlude: false });
      g.restore();
      g.save(); g.globalAlpha = z; plate(g, t); g.restore();
    } else plate(g, t);
  },
  grade: (t, lt) => ({ mood: lt < .5 ? 'heat' : 'plate' }), finish: () => ({ vig: .55, paper: .3 }),
};
// ---------------------------------------------------------------- 15  the squeezed hook: the heart races in 16ths, then beats alone in the stop
const s15 = { id: 'heart_race', t0: b(13),
  draw(g, t, lt) {
    const shake = t < b(13, 12) ? 3 + 6 * lt : 0;
    g.save(); g.translate(noise(t * 40) * shake, noise(t * 33) * shake);
    const zm = 1 + .25 * ease.io(clamp(lt / 1.3));
    g.translate(HX, HY); g.scale(zm, zm); g.translate(-HX, -HY);
    plate(g, t, { sub: t > b(13, 12) ? 'failing' : 'racing' });
    g.restore();
    // in the stop the page darkens around the heart
    const st = clamp((t - b(13, 12)) / .12);
    if (st > 0) { const vg = g.createRadialGradient(HX, HY, 200, HX, HY, 900); vg.addColorStop(0, 'rgba(10,4,2,0)'); vg.addColorStop(1, `rgba(10,4,2,${.85 * st})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  },
  grade: () => ({ mood: 'plate' }), finish: () => ({ vig: .6, paper: .3 }),
};
// ---------------------------------------------------------------- the sick: a clear tableau of four townsfolk, each with one readable action
const SICK = [
  { ch: CAST.townsfolk(201, { woman: false }), x: -190, z: 1000, kind: 'collapse' },
  { ch: CAST.townsfolk(202, { woman: true }), x: 250, z: 1060, kind: 'sit' },
  { ch: CAST.townsfolk(203, { woman: false }), x: 70, z: 1420, kind: 'wipe' },
  { ch: CAST.townsfolk(204, { woman: true }), x: -140, z: 1650, kind: 'fan' },
];
function sickPose(p, collapseT) {
  return tt => {
    const sw = Math.sin(tt * 2.2 + p.x) * .05;
    const P = R.merge(R.idle(tt, { B: p.ch.B, seed: p.x }), { yaw: p.x > 0 ? -.5 : .5, lean: .25 + sw, head: { pitch: .25 }, tremble: .5, breath: 2.6,
      face: { eyes: 'half', mouth: 'gasp', brow: 'worry', sweat: 1, flush: 1.5 } });
    if (p.kind === 'collapse') {   // clutches his chest and falls to his knees on the clap
      const d = ease.o3(clamp((tt - collapseT) / .3));
      P.arms = { l: { hand: [10, 120, 40] }, r: { hand: [-20, 125, 44] } }; P.hands = { l: 'claw', r: 'claw' };
      P.bob = -125 * d; P.lean = .3 + .25 * d; P.legs = { l: [30, 13, lerp(10, 90, d)], r: [-30, 13, lerp(0, 70, d)] }; P.knees = { l: .1, r: .1 };
      P.face = { eyes: d > .5 ? 'wide' : 'half', mouth: 'gasp', brow: 'worry', sweat: 1, flush: 1.5 };
    } else if (p.kind === 'sit') {  // slumped down against a barrel
      P.bob = -150; P.lean = -.1; P.legs = { l: [34, 13, 160], r: [-34, 13, 150] }; P.knees = { l: .3, r: .3 }; P.arms = { l: { swing: .2, out: .5, elbow: .3 }, r: { hand: [-10, 150, 40] } }; P.hands = { r: 'open' }; P.head = { pitch: -.25, roll: .25 };
    } else if (p.kind === 'wipe') {  // wipes his brow with his sleeve, swaying
      P.arms = { r: { hand: [40, 236, 42] }, l: { swing: .1, out: .2, elbow: .4 } }; P.hands = { r: 'open' }; P.wrist = { r: -.6 };
    } else if (p.kind === 'fan') {   // fans herself with her hand, fast, on the 8ths
      const f = Math.sin(TAU * tt / (BEAT / 2));
      P.arms = { r: { hand: [30 + 20 * f, 200, 70] }, l: { hand: [-10, 130, 40] } }; P.hands = { r: 'open', l: 'grip' }; P.wrist = { r: .4 * f };
    }
    return P;
  };
}
function sickItems(t, collapseT) {
  const items = [];
  const [bx, bz] = [380, 1120];
  items.push(Wd.propItem(bx, bz, (g2, s) => E.barrel(g2, 0, 0, 1.7, { lw: 4.5 / s })));
  for (const p of SICK) items.push({ z: p.z, draw: (g2, V2) => ST.actor(g2, V2, p.ch, p.x, p.z, sickPose(p, collapseT), t, { occlude: false }) });
  return items;
}
const COLLAPSE = b(14, 4);      // 25.33 clap
// ---------------------------------------------------------------- 16  MATCH CUT: the heart becomes the burning sun; tilt down to the sick
const s16 = { id: 'sun_sick_street', t0: b(14),
  draw(g, t, lt) {
    const tilt = ease.io(clamp((lt - .2) / .7));
    const V = new Wd.View({ cx: 0, cy: 290, cz: 200, f: 1300, hy: lerp(2350, 1050, tilt) });
    const sunY = V.hy - 1490;
    MK.backdrop(g, V, t, 'day', { sunX: HX, sunY: sunY, sunR: lerp(210, 120, tilt) + 14 * beatEnv(t), ps: .95 });
    const items = MK.marketItems(t, { seed: 23, z0: 1300, mode: 'empty', bunting: false, horse: false });
    items.push(...sickItems(t, COLLAPSE));
    Wd.drawItems(g, V, items);
    if (lt < .3) { g.save(); g.globalAlpha = 1 - lt / .3; plateHeartOnly(g, t, sunY); g.restore(); }
  },
  grade: () => ({ mood: 'heat' }), finish: () => ({ vig: .7 }),
  flash: (t, lt) => .5 * C.decay(lt, 10),
};
function plateHeartOnly(g, t, y) { heart(g, HX, y + 40, .7, t); }
// ---------------------------------------------------------------- 17  over his shoulder: he is not alone. His head snaps to each of them on the claps,
// then he turns to us, horrified
const s17 = { id: 'not_alone', t0: b(15),
  draw(g, t, lt) {
    const V = new Wd.View({ cx: lerp(30, -30, lt / 1.8), cy: 440, cz: 200, f: 1300, hy: 1000 });
    MK.backdrop(g, V, t, 'day', { sunX: 880, sunR: 150 });
    const items = MK.marketItems(t, { seed: 23, z0: 1300, mode: 'empty', bunting: false, horse: false });
    items.push(...sickItems(t, COLLAPSE));
    Wd.drawItems(g, V, items);
    const claps = EV.clap.filter(c => c >= b(15) - .05 && c < b(16));
    let k = 0; for (const c of claps) if (c <= t + HIT) k++;
    const dirs = [.0, .55, -.55, .3];
    const turn = ease.back(clamp((t - b(15, 12)) / .25));
    const hy = lerp(dirs[k % dirs.length], Math.PI - .3, turn);
    // Thomas from behind, big in the foreground (over-the-shoulder); Anne beside him
    ST.actor(g, V, THW, -130, 560, tt => R.merge(R.idle(tt, { seed: 3 }), { yaw: Math.PI + .25, lean: .15, tremble: .4, breath: 2.5, head: { yaw: hy, pitch: .05 },
      arms: { r: { hand: [-40, 110, 60] } }, face: { eyes: 'wide', mouth: 'gasp', brow: 'worry', sweat: 1 } }), t, { occlude: false });
    ST.actor(g, V, AN, 150, 680, tt => R.merge(R.idle(tt, { B: AN.B, seed: 4 }), { yaw: Math.PI - .4, head: { yaw: -.4 + .3 * turn }, arms: { l: { hand: [-120, 140, 40] } }, hands: { l: 'grip' } }), t, { occlude: false });
  },
  grade: () => ({ mood: 'heat' }), finish: () => ({ vig: .7 }),
};

module.exports = [s14, s15, s16, s17];
module.exports.heart = heart;
module.exports.plate = plate;
module.exports.beatEnv = beatEnv;
