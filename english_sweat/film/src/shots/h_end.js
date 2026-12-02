// 53.33 - 64.00  THE DISAPPEARANCE + THE MYSTERY REMAINS
//  Years stamp on the accents (1485 / 1508 / 1517 / 1528 / 1551) with a vignette per outbreak and a map of England;
//  the ink crumbles to dust on the squeezed hook ("Then, mysteriously, it vanished."); one drop falls on the blank page
//  in the stop; 2026: a modern man in a bathroom mirror, the opening composition, a drop of sweat... and the loop.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PS = require('../person');
const PT = require('../portrait');
const CAST = require('../cast');
const SE = require('../sets');
const PO = require('../post');
const HK = require('./a_hook');
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, hash, BEAT, BAR, S16, EV, HIT, lastEvent } = C;

const YEARS = [
  { y: '1485', t: b(30), place: 'Bosworth · London', note: 'arrives with the new Tudor king', big: 'The first outbreak' },
  { y: '1508', t: b(30, 8), place: 'London', note: 'returns', big: 'It strikes London again' },
  { y: '1517', t: b(31), place: 'Oxford · Cambridge', note: 'the scholars fall', big: 'Oxford and Cambridge fall sick' },
  { y: '1528', t: b(31, 8), place: 'London · the Court', note: 'the King flees from house to house', big: 'The King flees London' },
  { y: '1551', t: b(32), place: 'Shrewsbury', note: 'the last great outbreak', big: 'The last outbreak' },
];
const ENG = [[.55, 0], [.62, .1], [.68, .22], [.78, .38], [.82, .5], [.98, .52], [.95, .62], [.9, .72], [1, .78], [.95, .82], [.75, .86], [.6, .87], [.45, .88], [.3, .9], [.05, .98], [.15, .86], [.38, .74], [.25, .72], [.05, .66], [.2, .55], [.15, .42], [.38, .42], [.38, .33], [.32, .2], [.38, .08]];
const PLACES = { London: [.84, .74], Oxford: [.64, .68], Cambridge: [.8, .6], Shrewsbury: [.42, .56], Bosworth: [.63, .55] };
const DOTS = [['Bosworth', 0], ['London', 0], ['London', 1], ['Oxford', 2], ['Cambridge', 2], ['London', 3], ['Shrewsbury', 4]];

function parchment(g) {
  g.fillStyle = '#ead8b4'; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = .55; g.drawImage(PO.paper(), 0, 0); g.restore();
  const vg = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200); vg.addColorStop(0, 'rgba(120,70,30,0)'); vg.addColorStop(1, 'rgba(120,70,30,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function map(g, x, y, w, h, t, upto) {
  K.shape(g, ENG.map(([u, v]) => [x + u * w, y + v * h]), { fill: '#e2cca0', lw: 4, ink: '#5a3a20', tension: .45, inner: g2 => { g2.strokeStyle = 'rgba(90,58,32,.25)'; g2.lineWidth = 2; for (let i = 0; i < 12; i++) { g2.beginPath(); g2.moveTo(x, y + i * h / 12); g2.lineTo(x + w, y + i * h / 12 + 20); g2.stroke(); } } });
  for (const [name, yi] of DOTS) {
    const yr = YEARS[yi]; if (t < yr.t - HIT) continue;
    const a = t - yr.t, [u, v] = PLACES[name];
    const r = 11 + 26 * C.decay(a, 6);
    K.ellipse(g, x + u * w, y + v * h, r, r, { fill: '#9a2a20', lw: 3 });
    if (a < .6) { g.save(); g.globalAlpha = .6 * (1 - a / .6); g.strokeStyle = '#9a2a20'; g.lineWidth = 4; g.beginPath(); g.arc(x + u * w, y + v * h, 20 + a * 140, 0, TAU); g.stroke(); g.restore(); }
  }
}
// vignettes (ink-on-parchment scenes inside an arched frame)
function vignette(g, k, t, cx, cy, w, h) {
  g.save();
  const P = [[cx - w / 2, cy + h / 2], [cx - w / 2, cy - h / 2 + w / 2]];
  for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; P.push([cx + Math.cos(a) * w / 2, cy - h / 2 + w / 2 + Math.sin(a) * w / 2]); }
  P.push([cx + w / 2, cy + h / 2]);
  g.beginPath(); K.poly(g, P); g.clip();
  const sky = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); sky.addColorStop(0, '#d9c4a0'); sky.addColorStop(1, '#efe0c0'); g.fillStyle = sky; g.fillRect(cx - w, cy - h, w * 2, h * 2);
  const gy = cy + h * .28;
  const ink = (P2, fill) => K.shape(g, P2, { fill, lw: 4, ink: '#3a2414', smooth: false });
  if (k === 0) {        // Bosworth: the Tudor army marching on the kicks, rose banners
    g.fillStyle = '#b9a37a'; g.fillRect(cx - w, gy, w * 2, h);
    for (let i = 0; i < 7; i++) { const x = cx - w / 2 + 40 + i * 90 + ((t * 80) % 90), step = Math.sin(TAU * t / BEAT + i) * 6;
      ink([[x - 16, gy], [x + 16, gy], [x + 12, gy - 110], [x - 12, gy - 110]], '#7a2a20'); K.ellipse(g, x, gy - 128, 18, 20, { fill: '#c9a880', lw: 3.5, ink: '#3a2414' }); K.shape(g, [[x - 20, gy - 140], [x + 20, gy - 140], [x, gy - 168]], { fill: '#8a8a8a', lw: 3, ink: '#3a2414', smooth: false });
      K.line(g, [[x + 22, gy - 60 + step], [x + 34, gy - 260 + step]], 4, '#3a2414', 1, false); }
    SE.banner(g, cx + 40, cy - 250, 110, 190, t, { col: '#b8302a', emblem: 'rose', lw: 4 });
  } else if (k === 1 || k === 3) {   // London rooftops, a church bell tolling; 1528 adds the crown fleeing
    SE.london(g, cx - w / 2 - 80, gy + 20, w + 160, 'day', { col: '#d6c2a0', ink: '#3a2414', ps: .5, pauls: .55, spire: 640 });
    g.fillStyle = '#b9a37a'; g.fillRect(cx - w, gy + 20, w * 2, h);
    if (k === 3) { const x = cx - 220 + ((t - YEARS[3].t) * 260); g.save(); g.translate(x, gy - 80); g.scale(.9, .9);
      K.shape(g, [[-60, 0], [60, 0], [70, -60], [35, -30], [0, -80], [-35, -30], [-70, -60]], { fill: '#d6a845', lw: 4, ink: '#3a2414', smooth: false }); SE.tudorRose(g, 0, -20, 18, 2.5); g.restore();
      SE.horse(g, x - 40, gy + 60, .55, (t / BEAT) % 1, { gallop: true, col: '#6a4a32', lw: 3.5 }); }
    else for (let i = 0; i < 3; i++) { const a = t - YEARS[1].t - i * .3; if (a > 0) { g.save(); g.globalAlpha = Math.max(0, .6 - a * .5); g.strokeStyle = '#7a2a1a'; g.lineWidth = 4; g.beginPath(); g.arc(cx + 30, cy - 120, 30 + a * 160, 0, TAU); g.stroke(); g.restore(); } }
  } else if (k === 2) { // Oxford & Cambridge: college towers, scholars in gowns
    for (const [x, hh] of [[cx - 180, 330], [cx - 40, 420], [cx + 120, 360], [cx + 230, 280]]) { ink([[x - 50, gy], [x + 50, gy], [x + 50, gy - hh], [x - 50, gy - hh]], '#cdb890'); for (let j = 0; j < 4; j++) ink([[x - 50 + j * 28, gy - hh], [x - 36 + j * 28, gy - hh], [x - 36 + j * 28, gy - hh - 22], [x - 50 + j * 28, gy - hh - 22]], '#cdb890'); K.shape(g, [[x - 16, gy - hh * .5], [x + 16, gy - hh * .5], [x + 16, gy - hh * .5 - 60], [x, gy - hh * .5 - 76], [x - 16, gy - hh * .5 - 60]], { fill: '#5a4a3a', lw: 3, ink: '#3a2414', smooth: false }); }
    g.fillStyle = '#b9a37a'; g.fillRect(cx - w, gy, w * 2, h);
    for (let i = 0; i < 4; i++) { const x = cx - 200 + i * 130, sw = Math.sin(TAU * t / BEAT + i) * 8; ink([[x - 30, gy + 80], [x + 30, gy + 80], [x + 18 + sw, gy - 40], [x - 18 + sw, gy - 40]], '#2a2228'); K.ellipse(g, x + sw, gy - 60, 18, 20, { fill: '#d8b890', lw: 3.5, ink: '#3a2414' }); K.shape(g, [[x - 26 + sw, gy - 76], [x + 26 + sw, gy - 76], [x + 20 + sw, gy - 90], [x - 20 + sw, gy - 90]], { fill: '#2a2228', lw: 3, ink: '#3a2414', smooth: false }); }
  } else if (k === 4) { // Shrewsbury: a town on the river with its bridge
    g.fillStyle = '#9ab0b0'; g.fillRect(cx - w, gy + 30, w * 2, h);
    for (let i = 0; i < 8; i++) K.line(g, [[cx - w / 2 + i * 80 + ((t * 40) % 80), gy + 70 + (i % 3) * 30], [cx - w / 2 + i * 80 + 40 + ((t * 40) % 80), gy + 70 + (i % 3) * 30]], 3, '#5a7a7a', .8, false);
    for (let i = 0; i < 5; i++) { const x = cx - 260 + i * 120; ink([[x - 44, gy + 30], [x + 44, gy + 30], [x + 44, gy - 90 - (i % 2) * 30], [x, gy - 140 - (i % 2) * 30], [x - 44, gy - 90 - (i % 2) * 30]], '#d6c2a0'); }
    ink([[cx - w / 2, gy + 30], [cx + w / 2, gy + 30], [cx + w / 2, gy + 60], [cx - w / 2, gy + 60]], '#b9a37a');
    for (let i = 0; i < 5; i++) { const x = cx - w / 2 + 70 + i * 130; g.fillStyle = '#9ab0b0'; g.beginPath(); g.arc(x, gy + 60, 46, Math.PI, 0); g.fill(); g.strokeStyle = '#3a2414'; g.lineWidth = 4; g.stroke(); }
  }
  g.restore();
  K.shape(g, P, { fill: null, lw: 7, ink: '#3a2414', smooth: false });
  K.shape(g, P.map(([x, y]) => [cx + (x - cx) * 1.04, cy + (y - cy) * 1.03]), { fill: null, lw: 3, ink: '#8a5a2a', smooth: false });
}
function timelineScene(g, t) {
  parchment(g);
  let k = 0; YEARS.forEach((Y, i) => { if (t >= Y.t - HIT) k = i; });
  const Y = YEARS[k], a = t - Y.t;
  const inn = ease.o3(clamp(a / .16));
  // header: which outbreak this is
  g.save(); g.globalAlpha = clamp(a / .08);
  K.outlinedText(g, `OUTBREAK ${k + 1} OF 5`, W / 2, 140, { font: '700 58px Cinzel', fill: '#5a2a1a', lw: 2, ink: '#2a140a', base: 'middle' });
  g.restore();
  // the big stamped year
  const sc = lerp(1.6, 1, inn);
  g.save(); g.translate(W / 2, 330); g.scale(sc, sc); g.globalAlpha = clamp(a / .06);
  K.outlinedText(g, Y.y, 0, 0, { font: '700 230px Cinzel', fill: '#7a1f18', lw: 14, ink: '#2a140a', shadow: 6, base: 'middle' });
  g.restore();
  if (a < .5) for (let i = 0; i < 8; i++) { const ang = hash(i * 7 + k) * TAU, d = 190 + a * 500 * hash(i * 3 + k); K.ellipse(g, W / 2 + Math.cos(ang) * d, 330 + Math.sin(ang) * d * .5, 9 * (1 - a * 2), 9 * (1 - a * 2), { fill: '#7a1f18', lw: 0 }); }
  // the scene: slides in from the right on each new outbreak
  g.save(); g.translate(lerp(260, 0, inn) * (k > 0 ? 1 : 0), 0); g.globalAlpha = k > 0 ? clamp(a / .1) : 1;
  vignette(g, k, t, W / 2, 1000, 960, 880);
  g.restore();
  // one big, readable line
  g.save(); g.globalAlpha = clamp((a - .05) / .1); g.translate(0, lerp(30, 0, inn));
  K.outlinedText(g, Y.big, W / 2, 1560, { font: '800 66px Inter', fill: '#fff4e0', lw: 7, ink: '#2a140a', base: 'middle' });
  g.restore();
  // five big beads: the outbreaks so far
  YEARS.forEach((YY, i) => { const x = 220 + i * 160, on = i <= k; K.ellipse(g, x, 1730, on ? 30 : 20, on ? 30 : 20, { fill: on ? '#9a2a20' : '#d8c4a0', lw: 5, ink: '#5a3a20' }); });
}
const s33 = { id: 'timeline', t0: b(30),
  draw(g, t, lt) { timelineScene(g, t); },
  grade: () => ({ mood: 'plate' }), finish: () => ({ vig: .55, paper: .3 }),
  flash: (t) => { let f = 0; for (const Y of YEARS) f = Math.max(f, .4 * C.decay(t - Y.t, 16) * (t >= Y.t ? 1 : 0)); return f; },
};
// ---------------------------------------------------------------- 34  it vanished: the ink crumbles into dust; one drop on the blank page
const VAN0 = b(32, 12), STOP = b(33, 12);
let FROZEN = null;
const s34 = { id: 'vanish', t0: b(32) + 1e-4 + .5,
  draw(g, t, lt) {
    const d = clamp((t - (b(33) - .4)) / (STOP - b(33) + .3));        // dissolve on the squeezed hook
    parchment(g);
    if (d < 1) {
      if (!FROZEN) { FROZEN = require('@napi-rs/canvas').createCanvas(W, H); timelineScene(FROZEN.getContext('2d'), b(32) + .5); }
      const T = 90;
      for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) {
        const th = hash(x * .37 + y * .11) * .7 + (1 - y / H) * .3;          // the top crumbles first
        const u = clamp((d - th * .7) / .3);
        if (u >= 1) continue;
        const dx = u * u * (300 + 400 * hash(x + y)), dy = -u * u * (200 + 300 * hash(x * 3 + y));
        g.globalAlpha = 1 - u;
        g.drawImage(FROZEN, x, y, T, T, x + dx, y + dy, T * (1 - u * .5), T * (1 - u * .5));
        // fine ink dust peeling off the crumbling tile
        if (u > 0) for (let k = 0; k < 3; k++) { const hx = hash(x * 7 + y * 3 + k); K.ellipse(g, x + hx * T + dx * 1.4, y + hash(y + k * 9) * T + dy * 1.6, 4 + 3 * hx, 4 + 3 * hx, { fill: '#5a3a20', lw: 0, alpha: .6 * (1 - u) }); }
      }
      g.globalAlpha = 1;
    }
    // the drop on the blank page in the stop
    if (t > STOP - .05) {
      const a = t - STOP;
      if (a < .22) PT.drop(g, { x: W / 2, y: lerp(-80, 880, (a / .22) ** 2), r: 40, trail: 0 }, 5);
      else { const s = ease.o3(clamp((a - .22) / .2)); K.ellipse(g, W / 2, 900, 60 + 150 * s, 36 + 70 * s, { fill: `rgba(120,90,60,${.35 * (1 - s * .4)})`, lw: 0 }); for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU; K.ellipse(g, W / 2 + Math.cos(ang) * (90 + 160 * s), 900 + Math.sin(ang) * (50 + 80 * s), 12 * (1 - s), 10 * (1 - s), { fill: 'rgba(120,90,60,.5)', lw: 0 }); } }
    }
  },
  grade: () => ({ mood: 'plate' }), finish: () => ({ vig: .6, paper: .3 }),
};
// ---------------------------------------------------------------- 35  2026: the bathroom mirror, the same composition, a drop of sweat
function bathroom(g, t) {
  g.fillStyle = '#e8ecee'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(150,160,166,.8)'; g.lineWidth = 4;
  for (let y = 0; y < H; y += 70) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = ((y / 70) % 2) * 70; x < W; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 70); g.stroke(); } }
  // shelf + modern bits: toothbrush cup, a phone showing the date
  K.shape(g, [[60, 1600], [1020, 1600], [1020, 1640], [60, 1640]], { fill: '#c9ced2', lw: 5, smooth: false });
  K.shape(g, [[110, 1600], [170, 1600], [160, 1480], [120, 1480]], { fill: '#7fb0c0', lw: 4, smooth: false });
  K.line(g, [[130, 1480], [120, 1380]], 7, '#e05a4a', 1, false); K.line(g, [[150, 1480], [165, 1390]], 7, '#4a8ac0', 1, false);
  K.shape(g, [[820, 1600], [960, 1600], [960, 1590], [820, 1590]], { fill: '#2a2e34', lw: 4, smooth: false });
  g.save(); g.translate(890, 1560); g.rotate(-.1); K.shape(g, [[-60, -110], [60, -110], [60, 110], [-60, 110]], { fill: '#1a1e24', lw: 5, smooth: false, inner: g2 => { g2.fillStyle = '#3a5a7a'; g2.fillRect(-52, -100, 104, 200); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.font = '800 30px Inter'; g2.fillText('07:14', 0, -40); g2.font = '600 15px Inter'; g2.fillText('Wed 2 Dec 2026', 0, -14); } }); g.restore();
}
const s35 = { id: 'modern_mirror', t0: b(33, 16) - 1e-4,
  draw(g, t, lt) {
    const loopX = clamp((t - (C.DUR - .42)) / .4);        // the last frames dissolve into frame 0
    bathroom(g, t);
    const cx = W / 2, cy = 800;
    const push = 1 + .07 * ease.io(clamp(lt / 3.5));
    // the last beat: push into his eye, matching the opening close-up exactly (then dissolve into frame 0)
    const into = ease.i3(clamp((t - (C.DUR - .85)) / .85));
    const z = lerp(push, 3.3, into), fx = lerp(cx, HK.EYE[0], into), fy = lerp(cy - 60, HK.EYE[1], into);
    g.save(); g.translate(W / 2, 860); g.rotate(.03 * into); g.scale(z, z); g.translate(-fx, -fy + 60);
    SE.modernMirror(g, { x: 70, y: 70, w: 940, h: 1440, fog: .05 }, (g2) => {
      g2.fillStyle = '#d6dde0'; g2.fillRect(70, 70, 940, 1440);
      g2.strokeStyle = 'rgba(150,160,166,.6)'; g2.lineWidth = 3; for (let y = 70; y < 1510; y += 80) { g2.beginPath(); g2.moveTo(70, y); g2.lineTo(1010, y); g2.stroke(); }
      // the drop: appears at the hairline and crawls exactly like the first one
      const u = clamp((t - b(34, 4)) / 3.0), dy = -330 + 300 * (u * u * (1.4 - .4 * u));
      const notice = ease.o(clamp((t - b(34, 12)) / .3));
      const sweat = t > b(34, 3) ? [{ x: -110 + 14 * Math.sin(u * 5), y: dy, r: 10 + 18 * clamp((t - b(34, 3)) * 3), trail: dy + 330 }] : [];
      PT.portrait(g2, 'modern', cx + 6, cy - 50 + Math.sin(t * 5.6) * 3, 1.05, { lid: lerp(.95, 1.3, notice), browIn: lerp(0, 1, notice), browOut: .3 * notice, gaze: notice > .5 ? [-.15, -.6] : [0, 0], open: .1 * notice, pale: .15 * notice, sweat });
      E.addLight(g2, cx, cy - 200, 700, '#f4fbff', .25);
    });
    g.restore();
    if (loopX > 0) { g.save(); g.globalAlpha = ease.io(loopX); HK.drawHookFrame(g, 0); g.restore(); }
  },
  grade: (t) => ({ mood: 'modern', mood2: 'candle', mix: clamp((t - (C.DUR - .42)) / .4) }), finish: () => ({ vig: .6 }),
  flash: (t, lt) => .5 * C.decay(lt, 12),
};

module.exports = [s33, s34, s35];
