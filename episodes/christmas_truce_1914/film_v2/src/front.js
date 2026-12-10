// front: the world of THE CHRISTMAS TRUCE -- Flanders, December 1914.
// Skies (night / dawn / day / sunset), the far horizon (poplars, a ruined farm, a broken church tower, smoke),
// snow ground in perspective, no man's land (craters, wire, stakes, shattered trees), the parapets of both lines
// with their Christmas trees and lanterns, the trench seen from inside and along its length, falling snow, breath.
// All in the studio's ink language (brown ink, flat fills, soft painted shading, paper texture on top).
'use strict';
const C = require('./core');
const K = require('./ink');
const E = require('./env');
const PT = require('./portrait');
const Wd = require('./world');
const { clamp, lerp, TAU, noise, hash, rng, W, H, ease } = C;
const { INK } = K;
const soft = PT.soft;

// ---------------------------------------------------------------- palettes per time of day
const SKY = {
  night: { top: '#141c33', mid: '#27345a', bot: '#46557e', snow: '#aeb9d6', snowSh: '#7e8bb0', mud: '#3a3442', far: '#34405f', farInk: '#1c2440', bag: '#8a8070', haze: '#9aa8cc' },
  dawn: { top: '#5a6a9a', mid: '#c49aa0', bot: '#f2c08a', snow: '#f1e6dc', snowSh: '#b8b0c4', mud: '#5a4a46', far: '#8a7a92', farInk: '#4a3e54', bag: '#b4a07c', haze: '#f0d6c0' },
  day: { top: '#9fb3c8', mid: '#cfd8dc', bot: '#efe6d2', snow: '#f4efe4', snowSh: '#c4c6cc', mud: '#6a5a48', far: '#a4a49e', farInk: '#5a5a5a', bag: '#bba57e', haze: '#e8e4da' },
  sunset: { top: '#4a3a66', mid: '#b2687a', bot: '#f2a66a', snow: '#f2d2c0', snowSh: '#a8889c', mud: '#5a3e40', far: '#7a5266', farInk: '#3e2a3a', bag: '#b08a6e', haze: '#f2b48c' },
};
const pal = m => SKY[m] || SKY.night;

// ---------------------------------------------------------------- sky
function sky(g, mood, hy, t, o = {}) {
  const P = pal(mood);
  const gr = g.createLinearGradient(0, -200, 0, hy + 40);
  gr.addColorStop(0, P.top); gr.addColorStop(.55, P.mid); gr.addColorStop(1, P.bot);
  g.fillStyle = gr; g.fillRect(-400, -400, W + 800, hy + 440);
  if (mood === 'night' || o.stars) {
    const r = rng(77);
    for (let i = 0; i < 140; i++) { const x = r() * (W + 400) - 200, y = r() * hy * .85 - 100, s = r() * 2.4 + .6; const tw = .55 + .45 * Math.sin(t * (1 + r() * 3) + i);
      g.fillStyle = `rgba(255,248,225,${.6 * tw * (o.starA ?? 1)})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  }
  if (o.moon) { const [mx, my, mr] = o.moon; K.glow(g, mx, my, mr * 7, '#7f95d0', .28, 'screen'); E.moon(g, mx, my, mr, { lw: 4 }); }
  if (o.sun) { const [sx, sy, sr] = o.sun; K.glow(g, sx, sy, sr * 6, mood === 'sunset' ? '#ffb070' : '#fff0c8', .5, 'source-over'); K.ellipse(g, sx, sy, sr, sr, { fill: mood === 'sunset' ? '#f7b860' : '#fbe7b0', lw: 4 }); E.addLight(g, sx, sy, sr * 7, '#ffd090', .35); }
  if (o.clouds === undefined || o.clouds === 'bank') { const D = require('./deco'); D.clouds(g, mood, hy, t, { lx: o.moon ? o.moon[0] : o.sun ? o.sun[0] : 540, ly: o.moon ? o.moon[1] : o.sun ? o.sun[1] : 200, seed: o.cloudSeed || 41, rows: o.cloudRows, skip: o.cloudSkip || (o.moon ? (x, y) => Math.abs(x - o.moon[0]) < 260 && Math.abs(y - o.moon[1]) < 150 : o.sun ? (x, y) => Math.abs(x - o.sun[0]) < 240 && Math.abs(y - o.sun[1]) < 130 : null), a: o.cloudA }); }
  else if (o.clouds !== false) {
    const cc = mood === 'night' ? '#3c4a72' : mood === 'sunset' ? '#e29a8a' : mood === 'dawn' ? '#e8b8aa' : '#f3eee4';
    const cl = o.clouds || [[180, hy * .25, 1.6], [760, hy * .14, 1.3], [520, hy * .42, 1.1]];
    for (const [x, y, s] of cl) inkCloud(g, x + ((t * 6 + x) % 1400) * .05, y, s, cc, mood);
  }
}
function inkCloud(g, x, y, s, col, mood) {
  const P = [[-120, 14], [-104, -16], [-66, -34], [-20, -46], [30, -38], [70, -50], [112, -26], [130, 12]].map(p => [x + p[0] * s, y + p[1] * s]);
  K.shape(g, P, { fill: col, lw: 3.2, ink: mood === 'night' ? '#1a2238' : INK, tension: .7, alpha: .95 });
}

// ---------------------------------------------------------------- the far horizon of Flanders (drawn at the horizon line, screen space)
// a row of poplars, a ruined farm, a broken church tower, telegraph poles, low smoke
function horizon(g, hy, mood, o = {}) {
  const P = pal(mood), x0 = (o.shift || 0);
  const ink = P.farInk, col = P.far;
  g.save();
  // low hills
  K.shape(g, [[-300, hy + 20], [-300, hy - 30], [100, hy - 46], [420, hy - 28], [760, hy - 50], [1120, hy - 34], [1400, hy - 40], [1400, hy + 20]].map(([x, y]) => [x + x0 * .3, y]), { fill: K.cmix(col, P.bot, .35), lw: 2.4, ink, tension: .6 });
  // poplars
  const r = rng(o.seed || 9);
  for (let i = 0; i < 16; i++) { const x = -200 + i * 105 + r() * 40 + x0 * .5, h = 70 + r() * 70, w = 9 + r() * 6; if (o.skip && o.skip(x)) continue;
    K.shape(g, [[x - w, hy - 6], [x - w * 1.1, hy - h * .5], [x, hy - h], [x + w * 1.1, hy - h * .5], [x + w, hy - 6]], { fill: K.cmix(col, ink, .25), lw: 2, ink, tension: .55 }); }
  // the ruined farm (gable with a hole, broken roof)
  const fx = (o.farmX ?? 260) + x0 * .6, fy = hy - 4;
  K.shape(g, [[fx - 70, fy], [fx - 70, fy - 52], [fx - 30, fy - 86], [fx - 8, fy - 64], [fx + 10, fy - 74], [fx + 26, fy - 52], [fx + 60, fy - 52], [fx + 60, fy]], { fill: col, lw: 2.4, ink, smooth: false });
  K.ellipse(g, fx - 34, fy - 40, 9, 12, { fill: ink, lw: 0, alpha: .8 }); g.fillStyle = ink; g.fillRect(fx + 20, fy - 34, 14, 18);
  for (let k = 0; k < 4; k++) K.line(g, [[fx + 26 + k * 9, fy - 52], [fx + 22 + k * 9, fy - 72 + k * 3]], 2, ink, .9, false);
  // the broken church tower
  const cx = (o.churchX ?? 820) + x0 * .6;
  K.shape(g, [[cx - 26, fy], [cx - 26, fy - 120], [cx - 14, fy - 136], [cx + 2, fy - 122], [cx + 12, fy - 148], [cx + 26, fy - 128], [cx + 26, fy]], { fill: col, lw: 2.4, ink, smooth: false });
  g.fillStyle = ink; g.globalAlpha = .7; g.fillRect(cx - 8, fy - 100, 14, 26); g.globalAlpha = 1;
  K.shape(g, [[cx - 80, fy], [cx - 80, fy - 46], [cx - 26, fy - 64], [cx - 26, fy]], { fill: col, lw: 2.4, ink, smooth: false });
  // telegraph poles leaning
  for (const [px, lean] of [[560, .06], [640, -.04], [1000, .1]]) K.line(g, [[px + x0 * .5, fy], [px + x0 * .5 + lean * 60, fy - 60]], 2.4, ink, .9, false);
  // smoke drifting from the far lines
  if (o.smoke !== false) for (const [sx, k] of [[o.smokeX ?? 620, 1], [140, .7]]) for (let i = 0; i < 5; i++) soft(g, sx + x0 * .5 + i * 26 + Math.sin(i + (o.t || 0) * .3) * 10, fy - 30 - i * 34, 40 + i * 14, 22 + i * 6, P.haze, .22 * k);
  g.restore();
}

// ---------------------------------------------------------------- snow ground in perspective (world View)
function ground(g, V, mood, o = {}) {
  const P = pal(mood);
  const yFar = Math.min(V.p(0, 0, o.zFar || 14000)[1], V.hy + 30);
  const gr = g.createLinearGradient(0, yFar, 0, H);
  gr.addColorStop(0, K.cmix(P.snow, P.far, .35)); gr.addColorStop(.25, P.snow); gr.addColorStop(1, K.cmix(P.snow, P.snowSh, .5));
  g.fillStyle = gr; g.fillRect(-100, yFar - 2, W + 200, H - yFar + 120);
  K.line(g, [[-100, yFar], [W + 100, yFar]], 2.2, P.farInk, .6, false);
  // snow drifts / mud streaks as flat ellipses in perspective, far to near
  const r = rng(o.seed || 31);
  const marks = [];
  for (let i = 0; i < (o.n || 90); i++) marks.push({ x: (r() - .5) * 9000, z: 300 + r() * 11000, w: 120 + r() * 380, k: r(), mud: r() < (o.mud ?? .45) });
  marks.sort((a, b) => b.z - a.z);
  for (const m of marks) {
    const [sx, sy, s] = V.p(m.x, 0, m.z); if (sy < yFar || sx < -500 || sx > W + 500) continue;
    const rx = m.w * s, ry = Math.max(1, m.w * s * .09);
    if (m.mud) { K.ellipse(g, sx, sy, rx, ry, { fill: K.rgba(P.mud, .55), lw: 0 }); K.ellipse(g, sx, sy - ry * .3, rx * .8, ry * .6, { fill: K.rgba(P.snow, .5), lw: 0 }); }
    else { soft(g, sx, sy, rx, ry * 2, P.snowSh, .35); soft(g, sx, sy - ry, rx * .7, ry, '#ffffff', .35); }
  }
}

// ---------------------------------------------------------------- props (local units: a man is ~436 tall)
function sandbag(g, x, y, w, h, col, lw, snow, seed = 1) {
  const j = (hash(seed) - .5) * 4;
  K.shape(g, [[x + 3, y + 2], [x + w * .5, y + 4 + j], [x + w - 3, y + 2], [x + w + 2, y - h * .5], [x + w - 4, y - h + 2], [x + w * .5, y - h - 2 - j], [x + 4, y - h + 2], [x - 2, y - h * .5]], { fill: K.shade(col, (hash(seed * 3) - .5) * .18), lw, tension: .5,
    inner: g2 => { soft(g2, x + w * .5, y - 2, w * .5, h * .35, '#1a1008', .35); g2.strokeStyle = K.rgba(INK, .25); g2.lineWidth = lw * .5; g2.beginPath(); g2.moveTo(x + w * .18, y - h * .8); g2.lineTo(x + w * .2, y - h * .2); g2.moveTo(x + w * .82, y - h * .8); g2.lineTo(x + w * .8, y - h * .2); g2.stroke(); } });
  if (snow) K.shape(g, [[x + 2, y - h + 4], [x + w * .3, y - h - 8 - j], [x + w * .7, y - h - 7], [x + w - 2, y - h + 4], [x + w * .5, y - h + 1]], { fill: snow, lw: lw * .7, tension: .6 });
}
// a parapet of sandbags (local coordinates: x0..x1 at ground y, height h)
function parapet(g, x0, x1, y, h, mood, lw, o = {}) {
  const P = pal(mood), bw = 64, bh = 26, col = o.col || P.bag, sn = o.snow === false ? null : P.snow;
  const rows = Math.ceil(h / bh);
  for (let r2 = 0; r2 < rows; r2++) {
    const yy = y - r2 * bh, off = (r2 % 2) * bw / 2, top = r2 === rows - 1;
    for (let x = x0 - off; x < x1; x += bw) { const dip = o.dip ? o.dip(x) : 0; if (r2 >= rows - dip) continue; sandbag(g, x, yy, bw - 2, bh, col, lw, (top || r2 === rows - dip - 1) ? sn : null, x * 7.3 + r2 * 13); }
  }
}
// barbed wire on stakes between two points (local), with knife-rests optional
function wire(g, x0, x1, y, h, lw, mood, seed = 3, o = {}) {
  const P = pal(mood), ink = mood === 'night' ? '#1c2034' : INK;
  const n = Math.max(2, Math.round((x1 - x0) / 120)), r = rng(seed);
  const posts = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n) + (r() - .5) * 30, lean = (r() - .5) * .25, hh = h * (.8 + r() * .3); posts.push([x, y, lean, hh]);
    K.shape(g, [[x - 4, y], [x + 4, y], [x + 4 + lean * hh, y - hh], [x - 4 + lean * hh, y - hh]], { fill: '#4a3a2a', lw: lw * .7, smooth: false, ink }); }
  g.save(); g.strokeStyle = ink; g.lineWidth = lw * .45; g.globalAlpha = .9;
  for (let s = 0; s < 3; s++) {
    g.beginPath();
    for (let i = 0; i < posts.length - 1; i++) { const [a, ya, la, ha] = posts[i], [b, yb, lb, hb] = posts[i + 1];
      const yA = ya - ha * (.3 + s * .3), yB = yb - hb * (.3 + s * .3);
      for (let k = 0; k <= 12; k++) { const u = k / 12, xx = lerp(a + la * ha * (.3 + s * .3), b + lb * hb * (.3 + s * .3), u), yy = lerp(yA, yB, u) + Math.sin(u * Math.PI) * (6 + s * 4) + Math.sin(u * 40 + s + i) * 3;
        if (i === 0 && k === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); } }
    g.stroke();
  }
  // coils + barbs
  for (let i = 0; i < posts.length - 1; i++) { const [a, ya, , ha] = posts[i], [b] = posts[i + 1];
    for (let k = 0; k < 9; k++) { const xx = lerp(a, b, (k + .5) / 9), yy = ya - ha * .45 + Math.sin(k * 2.1 + i) * 6; g.beginPath(); g.ellipse(xx, yy, 13, 17, .3, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(xx - 4, yy - 20); g.lineTo(xx + 4, yy - 14); g.stroke(); } }
  g.restore();
  if (o.snow !== false) for (const [x, yy, la, hh] of posts) K.ellipse(g, x + la * hh, yy - hh - 3, 9, 4, { fill: P.snow, lw: 0 });
}
function stump(g, x, y, h, lw, mood, seed = 1) {
  const P = pal(mood), r = rng(seed), w = 26 + r() * 16;
  const top = [[x + w * .5, y - h], [x + w * .2, y - h * .86], [x, y - h * 1.05], [x - w * .25, y - h * .9], [x - w * .5, y - h * .97]];
  K.shape(g, [[x - w * .7, y], [x - w * .5, y - h * .6], ...top.reverse(), [x + w * .5, y - h * .6], [x + w * .75, y]], { fill: '#3e2e24', lw, smooth: false, ink: mood === 'night' ? '#14121c' : INK,
    inner: g2 => { soft(g2, x + w * .3, y - h * .5, w * .3, h * .5, '#000000', .3); g2.strokeStyle = K.rgba('#ffffff', .1); g2.lineWidth = lw * .5; for (let k = 0; k < 3; k++) { g2.beginPath(); g2.moveTo(x - w * .3 + k * w * .3, y); g2.lineTo(x - w * .25 + k * w * .28, y - h * .9); g2.stroke(); } } });
  if (r() < .7) K.line(g, [[x + w * .2, y - h * .7], [x + w * 1.4, y - h * 1.0], [x + w * 1.9, y - h * 1.08]], lw * 1.2, '#3e2e24', 1, false);
  K.ellipse(g, x - w * .1, y - h * .98, w * .45, 5, { fill: P.snow, lw: 0 });
}
function crater(g, x, y, rx, lw, mood) {
  const P = pal(mood);
  K.ellipse(g, x, y, rx * 1.15, rx * .26, { fill: K.cmix(P.snow, P.snowSh, .4), lw: lw * .6 });
  K.ellipse(g, x, y + rx * .03, rx * .82, rx * .17, { fill: K.cmix(P.mud, '#000000', .15), lw: lw * .6, inner: g2 => { soft(g2, x, y + rx * .08, rx * .6, rx * .08, '#9fb0c8', mood === 'night' ? .25 : .45); } });
}
// a small Christmas tree with candles (local: base at x,y; height h). lit: 0..1 candles burning, t for flicker
function xmasTree(g, x, y, h, lw, t, o = {}) {
  const lit = o.lit ?? 1, seed = o.seed || 1;
  const tiers = 4, col = o.col || '#2f4a32', colD = K.shade(col, -.25);
  K.shape(g, [[x - 5, y], [x + 5, y], [x + 4, y - h * .2], [x - 4, y - h * .2]], { fill: '#4a3424', lw, smooth: false });
  for (let i = 0; i < tiers; i++) {
    const yb = y - h * (.14 + i * .2), yt = yb - h * .34, wb = h * (.34 - i * .065);
    K.shape(g, [[x - wb, yb], [x - wb * .55, yb - 6], [x, yt], [x + wb * .55, yb - 6], [x + wb, yb], [x + wb * .3, yb + 4], [x - wb * .3, yb + 4]], { fill: i % 2 ? col : colD, lw, tension: .25,
      inner: g2 => soft(g2, x + wb * .4, yb - h * .1, wb * .5, h * .12, '#000000', .25) });
    if (o.snow !== false) K.shape(g, [[x - wb * .9, yb - 2], [x - wb * .4, yb - 8], [x, yt + h * .06], [x + wb * .3, yb - 9], [x + wb * .6, yb - 4]], { fill: 'rgba(245,242,236,.32)', lw: 0, tension: .5 });
  }
  // tinsel swags and baubles (the decorations the soldiers made from what they had)
  if (o.deco !== false && h > 40) { const D = require('./deco');
    for (let i = 0; i < tiers - 1; i++) { const yb = y - h * (.2 + i * .2), wb = h * (.27 - i * .065);
      g.save(); g.strokeStyle = i % 2 ? 'rgba(232,196,96,.95)' : 'rgba(225,228,236,.9)'; g.lineWidth = Math.max(1, h * .012); g.beginPath(); g.moveTo(x - wb, yb - h * .02); g.quadraticCurveTo(x, yb + h * .05, x + wb * .9, yb - h * .08); g.stroke(); g.restore(); }
    const bs = [[-.18, .26, '#b8302a'], [.2, .3, '#d8a640'], [-.06, .47, '#c8ccd8'], [.12, .45, '#b8302a'], [-.1, .66, '#d8a640'], [.07, .7, '#3a6aa8'], [.26, .14, '#3a6aa8'], [-.28, .1, '#d8a640']];
    for (const [bx, by, col] of bs) D.bauble(g, x + bx * h, y - h * by, Math.max(1.5, h * .024), col, Math.max(.6, lw * .45), t, bx * 9); }
  // candles at the tier tips
  const cs = [[-.3, .16], [.3, .17], [-.22, .36], [.24, .37], [-.14, .56], [.15, .57], [0, .82]];
  cs.forEach(([cx, cy], i) => {
    const px = x + cx * h, py = y - h * cy;
    const cw = o.cw ?? clamp(h / 300, .3, 1.6); K.shape(g, [[px - 2.5 * cw, py], [px + 2.5 * cw, py], [px + 2.5 * cw, py - 11 * cw], [px - 2.5 * cw, py - 11 * cw]], { fill: '#f3ead6', lw: lw * .5, smooth: false });
    const on = clamp((lit * cs.length) - (o.order ? o.order[i] : i), 0, 1);
    if (on > 0) flame(g, px, py - 11 * cw, (o.fs ?? clamp(h * .012, .8, 6)) * on, t, seed * 10 + i, on);
  });
  if (o.star) { const s = h * .08; K.shape(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * .45 : s; return [x + Math.cos(a) * rr, y - h * .98 + Math.sin(a) * rr]; }), { fill: '#e2b34a', lw: lw * .6, smooth: false }); }
}
function flame(g, x, y, s, t, seed, a = 1) {
  const f = 1 + .15 * Math.sin(t * 19 + seed) + .1 * noise(t * 8 + seed);
  K.glow(g, x, y - s, s * 7 * f, '#ffb860', .3 * a, 'lighter');
  K.shape(g, [[x - s * .5, y], [x - s * .45, y - s * 1.2], [x + Math.sin(t * 7 + seed) * s * .3, y - s * 2.6 * f], [x + s * .45, y - s * 1.2], [x + s * .5, y]], { fill: '#ffd27a', lw: 0, tension: .6, alpha: a });
  K.ellipse(g, x, y - s * .6, s * .25, s * .45, { fill: '#fff6dc', lw: 0, alpha: a });
  E.addLight(g, x, y - s, s * 16 * f, '#ffb35a', .45 * a);
}
function candle(g, x, y, h, lw, t, seed = 1, o = {}) {
  K.shape(g, [[x - h * .12, y], [x + h * .12, y], [x + h * .11, y - h], [x - h * .11, y - h]], { fill: '#f1e6cc', lw, smooth: false, inner: g2 => { soft(g2, x + h * .08, y - h * .5, h * .06, h * .5, '#a08060', .4); } });
  K.ellipse(g, x - h * .02, y - h + 1, h * .1, h * .03, { fill: '#fff8e6', lw: lw * .5 });
  if (o.lit !== false) flame(g, x, y - h - 1, h * .17, t, seed, o.a ?? 1);
}
function lantern(g, x, y, s, lw, t, seed = 1, o = {}) {   // hurricane lamp: base, glass globe, wire guards, handle
  g.save(); g.translate(x, y); g.scale(s, s); const l = lw / s;
  K.shape(g, [[-22, 0], [22, 0], [18, -14], [-18, -14]], { fill: '#5a4a3a', lw: l, smooth: false });
  K.ellipse(g, 0, -38, 17, 26, { fill: o.lit === false ? '#9aa0a0' : '#ffe2a0', lw: l, inner: g2 => { soft(g2, 0, -36, 14, 20, '#fff8e0', .9); } });
  for (const sx of [-1, 1]) K.line(g, [[sx * 16, -14], [sx * 19, -38], [sx * 14, -62]], l * .8, INK, 1);
  K.shape(g, [[-14, -62], [14, -62], [10, -72], [-10, -72]], { fill: '#5a4a3a', lw: l, smooth: false });
  K.line(g, [[-16, -66], [0, -96], [16, -66]], l * .9, INK, 1);
  g.restore();
  if (o.lit !== false) { const f = 1 + .06 * Math.sin(t * 13 + seed); K.glow(g, x, y - 38 * s, 160 * s * f, '#ffb35a', .3, 'lighter'); E.addLight(g, x, y - 38 * s, 300 * s * f, '#ffb35a', .55 * (o.a ?? 1)); }
}
function brazier(g, x, y, s, lw, t, seed = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); const l = lw / s;
  for (const sx of [-1, 1]) K.line(g, [[sx * 26, 0], [sx * 20, -40]], l * 1.2, '#2a2420', 1, false);
  K.shape(g, [[-34, -40], [34, -40], [30, -86], [-30, -86]], { fill: '#3a3030', lw: l, smooth: false, inner: g2 => { g2.fillStyle = '#ff9a40'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g2.globalAlpha = .5 + .5 * Math.sin(t * 6 + i + j * 2 + seed); g2.fillRect(-24 + i * 14, -78 + j * 13, 6, 6); } } });
  g.restore();
  for (let i = 0; i < 3; i++) flame(g, x + (i - 1) * 16 * s, y - 86 * s, 9 * s, t, seed + i);
  E.addLight(g, x, y - 90 * s, 420 * s, '#ff8a3a', .5);
  for (let i = 0; i < 6; i++) { const u = ((t * .4 + i / 6 + seed) % 1); soft(g, x + Math.sin(i * 3 + t) * 20 * s, y - (100 + u * 260) * s, (20 + u * 40) * s, (16 + u * 30) * s, '#8a8a96', .22 * (1 - u)); }
}

// ---------------------------------------------------------------- falling snow (screen space, deterministic). depth: 0 far .. 1 near
function snow(g, t, o = {}) {
  const n = o.n ?? 140, r = rng(o.seed || 5), wind = o.wind ?? 30, k = o.k ?? 1;
  g.save();
  for (let i = 0; i < n; i++) {
    const d = r(), sp = 40 + d * 160, sz = (1.2 + d * d * 7) * (o.size ?? 1), ph = r(), x0 = r() * (W + 300) - 150;
    const y = ((ph * (H + 200) + t * sp * k) % (H + 200)) - 100;
    const x = ((x0 + t * wind * (.4 + d) + Math.sin(t * (.6 + d) + i) * 18 * d) % (W + 300) + W + 300) % (W + 300) - 150;
    const a = (.35 + d * .55) * (o.a ?? 1);
    if (d > .86 && o.bokeh !== false) { soft(g, x, y, sz * 2.2, sz * 2.2, '#ffffff', a * .55); continue; }
    g.fillStyle = `rgba(255,253,248,${a})`; g.beginPath(); g.arc(x, y, sz * .5, 0, TAU); g.fill();
  }
  g.restore();
}
// breath cloud in the cold: x,y = mouth (screen), age phase from a per-person breathing rhythm
function breath(g, x, y, s, t, seed = 1, dir = 1, o = {}) {
  const per = o.per ?? 2.6, ph = ((t + hash(seed) * per) % per) / per;
  if (ph > .55) return;
  const u = ph / .55;
  for (let i = 0; i < 3; i++) { const uu = clamp(u - i * .08); if (uu <= 0) continue;
    soft(g, x + dir * (10 + uu * 70) * s + i * 6 * s, y - uu * 26 * s, (10 + uu * 34) * s, (8 + uu * 22) * s, '#f4f6fa', (o.a ?? .5) * (1 - uu) * (1 - uu * .3)); }
}
// ink music notes drifting on the air (the carol, seen not heard)
function notes(g, t, x0, y0, x1, y1, o = {}) {
  const n = o.n ?? 6, r = rng(o.seed || 3), col = o.col || '#f3e6c4';
  g.save();
  for (let i = 0; i < n; i++) {
    const per = 3.2 + r() * 1.5, ph = (((t - (o.t0 || 0)) / per + r()) % 1 + 1) % 1, born = (t - (o.t0 || 0)) - ph * per;
    if (born < -per * r() * 0 && t - (o.t0 || 0) < ph * per) continue;
    const x = lerp(x0, x1, ph) + Math.sin(ph * 7 + i) * 40, y = lerp(y0, y1, ph) + Math.sin(ph * 9 + i * 2) * 26;
    const a = Math.sin(Math.PI * ph) * (o.a ?? .9), s = (o.s ?? 1) * (.8 + r() * .5);
    g.save(); g.translate(x, y); g.rotate(Math.sin(ph * 5 + i) * .25); g.scale(s, s); g.globalAlpha = a;
    K.glow(g, 0, -10, 40, '#ffd890', .25, 'lighter');
    K.ellipse(g, 0, 0, 11, 8, { fill: col, lw: 2.5 }, -.4);
    K.line(g, [[9, -3], [9, -42]], 3, INK, 1, false);
    if (i % 2) { K.line(g, [[9, -42], [34, -36]], 5, INK, 1, false); K.ellipse(g, 32, 4, 11, 8, { fill: col, lw: 2.5 }, -.4); K.line(g, [[41, 1], [41, -36]], 3, INK, 1, false); }
    else K.line(g, [[9, -42], [22, -30], [20, -18]], 3, INK, 1);
    g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- the trench seen from inside, looking at the parapet (screen-space layers)
// o: {mood, side ('brit'|'germ'), cam {x,y,zoom}, t, beyond(g) draws what is seen above the parapet, wallTop (screen y of the parapet top), deco}
function trenchWall(g, o) {
  const P = pal(o.mood), t = o.t || 0, top = o.wallTop ?? 980, floor = o.floor ?? 1720, lw = o.lw ?? 4.2;
  const brit = o.side !== 'germ';
  // above the parapet: sky + no man's land beyond (provided)
  if (o.beyond) o.beyond(g, top);
  // parapet sandbags with snow, a firestep, revetment of planks/wattle below
  const bagCol = brit ? P.bag : K.cmix(P.bag, '#8a8f7a', .35);
  g.save();
  parapet(g, -120, W + 120, top + 150, 160, o.mood, lw, { col: bagCol, dip: o.dip });
  // revetment: vertical posts + horizontal planks (British) / woven wattle (German)
  const rv0 = top + 150, rv1 = floor - 150;
  K.shape(g, [[-100, rv0 - 4], [W + 100, rv0 - 4], [W + 100, rv1], [-100, rv1]], { fill: brit ? '#5e4834' : '#5a4a36', lw, smooth: false, inner: g2 => {
    if (brit) { for (let y = rv0; y < rv1; y += 46) { g2.fillStyle = K.rgba(hash(y) > .5 ? '#7a5e44' : '#6a5038', 1); g2.fillRect(-100, y + 2, W + 200, 42); K.line(g2, [[-100, y + 44], [W + 100, y + 44]], lw * .6, INK, .7, false); for (let x = -80; x < W + 100; x += 170) K.line(g2, [[x + hash(x + y) * 60, y + 12], [x + 30 + hash(x + y) * 60, y + 14]], 2, INK, .35, false); } }
    else { for (let y = rv0; y < rv1; y += 22) { K.line(g2, Array.from({ length: 30 }, (_, i) => [-100 + i * 45, y + 6 + Math.sin(i * 1.6 + y) * 6]), lw * 1.5, '#7a6448', 1, true); } }
    soft(g2, W / 2, rv1, W * .7, 160, '#000000', .35);
  } });
  for (let x = 40; x < W; x += 260) K.shape(g, [[x - 14, rv0 - 20], [x + 14, rv0 - 20], [x + 14, rv1 + 10], [x - 14, rv1 + 10]], { fill: '#4a3626', lw, smooth: false, inner: g2 => soft(g2, x + 6, (rv0 + rv1) / 2, 8, 200, '#000000', .3) });
  // the firestep
  K.shape(g, [[-100, rv1], [W + 100, rv1], [W + 100, rv1 + 40], [-100, rv1 + 40]], { fill: '#6a5238', lw, smooth: false, inner: g2 => { K.ellipse(g2, W * .3, rv1 + 6, 300, 10, { fill: K.rgba(P.snow, .7), lw: 0 }); } });
  K.shape(g, [[-100, rv1 + 40], [W + 100, rv1 + 40], [W + 100, floor + 40], [-100, floor + 40]], { fill: '#4a3828', lw, smooth: false, inner: g2 => soft(g2, W / 2, rv1 + 60, W, 40, '#000000', .35) });
  // the trench floor: mud + duckboards
  K.shape(g, [[-100, floor], [W + 100, floor], [W + 100, H + 100], [-100, H + 100]], { fill: P.mud, lw, smooth: false, inner: g2 => {
    for (let i = 0; i < 12; i++) { const x = -60 + i * 110; K.shape(g2, [[x, floor + 30], [x + 96, floor + 30], [x + 110, H + 60], [x + 4, H + 60]], { fill: '#7a5e40', lw: lw * .8, smooth: false, inner: g3 => soft(g3, x + 60, floor + 80, 40, 60, '#000000', .2) }); }
    K.ellipse(g2, 260, floor + 140, 140, 18, { fill: K.rgba('#9fb0c8', .4), lw: 0 });
  } });
  g.restore();
  // things on the parapet and firestep
  if (o.deco) o.deco(g, top);
}

// ---------------------------------------------------------------- items for world views (Wd.drawItems): parapet lines, wire belts, craters, stumps, trees
function lineItems(mood, o = {}) {
  const items = [];
  // the enemy (far) parapet: a long low wall at z = o.zFar with Christmas trees and lanterns along it
  const zF = o.zFar ?? 5200, zN = o.zNear;
  const P = pal(mood);
  const wall = (z, side) => ({ z, draw: (g, V) => {
    const [x0, y0, s] = V.p(-7000, 0, z), [x1] = V.p(7000, 0, z);
    g.save(); g.translate(0, y0); g.scale(1, 1);
    const hh = 150 * s, lw = V.lw(s) * .8;
    // a continuous earthwork with a sandbag crest
    K.shape(g, [[x0, 0], [x0, -hh * .6], ...Array.from({ length: 40 }, (_, i) => [lerp(x0, x1, i / 39), -hh * (.75 + .15 * Math.sin(i * 1.7) + .1 * hash(i + z))]), [x1, -hh * .6], [x1, 0]], { fill: K.cmix(P.bag, P.far, side === 'germ' ? .45 : .3), lw, tension: .4 });
    K.line(g, Array.from({ length: 40 }, (_, i) => [lerp(x0, x1, i / 39), -hh * (.75 + .15 * Math.sin(i * 1.7) + .1 * hash(i + z)) - 2]), lw * 2.4, P.snow, .9);
    g.restore();
  } });
  items.push(wall(zF, 'germ'));
  if (o.trees) for (const tr of o.trees) items.push({ z: zF - 20, draw: (g, V) => { const [sx, sy, s] = V.p(tr.x, 0, zF - 20); const hh = 150 * s * .85; xmasTree(g, sx, sy - hh, (tr.h || 110) * s, V.lw(s) * .6, o.t || 0, { lit: typeof tr.lit === 'function' ? tr.lit(o.t || 0) : (tr.lit ?? 1), seed: tr.x }); } });
  if (o.lanterns) for (const ln of o.lanterns) items.push({ z: ln.z ?? zF - 30, draw: (g, V) => { const [sx, sy, s] = V.p(ln.x, ln.y ?? 120, ln.z ?? zF - 30); lantern(g, sx, sy, s * 1.1, V.lw(s) * .6, o.t || 0, ln.x); } });
  // wire belts in front of both lines
  for (const [z, seed] of (o.wires || [[zF - 500, 4], [zF - 700, 6]])) items.push({ z, draw: (g, V) => { const [x0, y0, s] = V.p(-3400, 0, z), [x1] = V.p(3400, 0, z); wire(g, x0, x1, y0, 110 * s, V.lw(s) * .9, mood, seed); } });
  // craters, stumps
  const r = rng(o.seed || 17);
  for (let i = 0; i < (o.craters ?? 14); i++) { const x = (r() - .5) * 5200, z = 700 + r() * (zF - 1200), rx = 120 + r() * 160; if (o.clear && o.clear(x, z)) continue; items.push({ z: z + 1, draw: (g, V) => { const [sx, sy, s] = V.p(x, 0, z); crater(g, sx, sy, rx * s, V.lw(s), mood); } }); }
  for (let i = 0; i < (o.stumps ?? 6); i++) { const x = (r() - .5) * 5600, z = 900 + r() * (zF - 1000), h = 160 + r() * 200; if (o.clear && o.clear(x, z)) continue; items.push({ z, draw: (g, V) => { const [sx, sy, s] = V.p(x, 0, z); stump(g, sx, sy, h * s, V.lw(s), mood, i + 3); } }); }
  return items;
}
// the near (own) parapet seen from just behind it, bottom of frame (screen space)
function nearParapet(g, mood, y, lw, o = {}) {
  parapet(g, -150, W + 150, y + 170, 190, mood, lw, { col: o.col, dip: o.dip });
}

// ---------------------------------------------------------------- inserts
// sepia photograph: a mother and a little girl (Tom) or a young woman (Karl). x,y centre, s scale (photo 300x400 at s=1)
function photo(g, x, y, s, rot, who, lw = 4) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const l = lw / s;
  K.shape(g, [[-160, -210], [160, -210], [160, 210], [-160, 210]], { fill: '#efe4cc', lw: l, smooth: false, inner: g2 => { soft(g2, 120, 160, 120, 90, '#b09060', .3); } });
  K.shape(g, [[-136, -186], [136, -186], [136, 150], [-136, 150]], { fill: '#b89a74', lw: l * .6, smooth: false, inner: g2 => {
    const gr = g2.createRadialGradient(0, -20, 20, 0, -20, 220); gr.addColorStop(0, '#d8c09a'); gr.addColorStop(1, '#7a5a3a'); g2.fillStyle = gr; g2.fillRect(-140, -190, 280, 345);
    const sep = { skin: '#e2c8a4', skinSh: '#b8946e', lip: '#a07060', iris: '#5a4030', brow: '#5a3a24', hair: '#5a3a24', hairHi: '#7a5a3a', hairStyle: 'bob', jawW: 236, chin: .85, nose: .85, noseW: .85, browW: .8, stubble: 0, age: 0, female: true, collar: 'gown', shirt: '#e8dcc4', doublet: '#6a5238' };
    if (who === 'tom') { PT.portrait(g2, { ...sep, hairStyle: 'bob', hair: '#4a3020' }, -40, -50, .21, { gaze: [.1, 0], open: 0, wide: .5, teeth: .3 }); PT.portrait(g2, { ...sep, hair: '#8a6a40', hairHi: '#a8885a', doublet: '#e0d0b0', jawW: 230 }, 70, 40, .16, { wide: .7, gaze: [-.2, 0], teeth: .5 }); }
    else { PT.portrait(g2, { ...sep, hair: '#c9a463', hairHi: '#e0c080', doublet: '#4a4a5a' }, 0, -20, .24, { gaze: [0, 0], wide: .55 }); }
  } });
  if (who === 'tom') { g.fillStyle = '#5a4030'; g.font = 'italic 600 26px "Cormorant Garamond"'; g.textAlign = 'center'; g.fillText('Mum & Rosie, 1914', 0, 188); }
  else { g.fillStyle = '#5a4030'; g.font = 'italic 600 26px "Cormorant Garamond"'; g.textAlign = 'center'; g.fillText('Deine Greta', 0, 188); }
  g.restore();
}
// the Princess Mary Christmas gift tin (brass, embossed), lid open with chocolate inside
function tin(g, x, y, s, rot, lw = 4, o = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const l = lw / s;
  K.shape(g, [[-130, -80], [130, -80], [130, 80], [-130, 80]], { fill: '#c9a04a', lw: l, smooth: false, inner: g2 => { soft(g2, -60, -40, 90, 50, '#fff0c0', .5); soft(g2, 80, 50, 90, 50, '#6a4a10', .4);
    g2.strokeStyle = K.rgba('#6a4a10', .7); g2.lineWidth = 3; g2.strokeRect(-115, -65, 230, 130); g2.beginPath(); g2.ellipse(0, 0, 40, 46, 0, 0, TAU); g2.stroke(); g2.beginPath(); g2.ellipse(0, -4, 22, 26, 0, 0, TAU); g2.stroke();
    g2.font = '700 18px Cinzel'; g2.fillStyle = '#6a4a10'; g2.textAlign = 'center'; g2.fillText('CHRISTMAS 1914', 0, 62); } });
  g.restore();
}
function chocolate(g, x, y, s, rot, lw = 4) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const l = lw / s;
  K.shape(g, [[-90, -40], [90, -40], [90, 40], [-90, 40]], { fill: '#5a3020', lw: l, smooth: false, inner: g2 => { for (let i = -2; i <= 2; i++) K.line(g2, [[i * 36, -40], [i * 36, 40]], 3, '#3a1a10', 1, false); K.line(g2, [[-90, 0], [90, 0]], 3, '#3a1a10', 1, false); } });
  K.shape(g, [[-20, -44], [90, -44], [90, 44], [-20, 44]], { fill: '#e8dcc0', lw: l, smooth: false, inner: g2 => { g2.fillStyle = '#a8342c'; g2.fillRect(-20, -14, 110, 28); g2.font = '700 15px Inter'; g2.fillStyle = '#f3ead6'; g2.fillText('CHOCOLATE', -8, 6); } });
  g.restore();
}
function cigar(g, x, y, s, rot, lw = 4) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const l = lw / s;
  K.capsule(g, [-80, 0], [80, 0], 13, 11, { fill: '#7a4a2a', lw: l }); K.shape(g, [[-30, -14], [0, -14], [0, 14], [-30, 14]], { fill: '#c8342c', lw: l * .6, smooth: false, inner: g2 => { g2.fillStyle = '#e2b34a'; g2.fillRect(-28, -4, 26, 8); } });
  g.restore();
}
function football(g, x, y, r, rot, lw = 4, o = {}) {   // 1914 leather ball: brown panels, a laced slot
  g.save(); g.translate(x, y); g.rotate(rot);
  K.ellipse(g, 0, 0, r, r, { fill: '#9a5e30', lw, inner: g2 => { soft(g2, -r * .35, -r * .4, r * .55, r * .4, '#ffe0b0', .45); soft(g2, r * .4, r * .45, r * .7, r * .5, '#2a1008', .45);
    g2.strokeStyle = K.rgba(INK, .55); g2.lineWidth = lw * .55; g2.beginPath(); g2.moveTo(-r, -r * .1); g2.quadraticCurveTo(0, r * .25, r, -r * .1); g2.moveTo(-r * .2, -r); g2.quadraticCurveTo(r * .15, 0, -r * .2, r); g2.moveTo(r * .45, -r * .9); g2.quadraticCurveTo(r * .65, 0, r * .45, r * .9); g2.stroke();
    g2.strokeStyle = '#e8d4b0'; g2.lineWidth = lw * .5; for (let i = -2; i <= 2; i++) { g2.beginPath(); g2.moveTo(-r * .32 + i * 2, -r * .55 + i * r * .14); g2.lineTo(-r * .02 + i * 2, -r * .5 + i * r * .14); g2.stroke(); } } });
  if (o.snow) K.ellipse(g, -r * .2, -r * .7, r * .3, r * .1, { fill: 'rgba(250,250,250,.8)', lw: 0 });
  g.restore();
}
// the Christmas card Karl gives Tom: a drawn candle-lit tree, "Frohe Weihnachten 1914", signed "Karl"
function card(g, x, y, s, rot, open = 1, lw = 4) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const l = lw / s;
  K.shape(g, [[-200, -270], [200, -270], [200, 270], [-200, 270]], { fill: '#f1e6cc', lw: l, smooth: false, inner: g2 => {
    soft(g2, 150, 200, 160, 140, '#b09060', .25);
    g2.strokeStyle = '#8a2a24'; g2.lineWidth = 6; g2.strokeRect(-178, -248, 356, 496); g2.strokeStyle = '#3a5a3a'; g2.lineWidth = 2.5; g2.strokeRect(-166, -236, 332, 472);
    xmasTree(g2, 0, 40, 210, 3.4, 0, { lit: 1, star: true, col: '#3a5a3a' });
    g2.textAlign = 'center'; g2.fillStyle = '#5a2a1e'; g2.font = 'italic 700 44px "Cormorant Garamond"'; g2.fillText('Frohe Weihnachten', 0, 120);
    g2.font = '700 30px Cinzel'; g2.fillStyle = '#8a2a24'; g2.fillText('1914', 0, 166);
    g2.font = 'italic 600 34px "Cormorant Garamond"'; g2.fillStyle = '#3a3040'; g2.fillText('— für Tom, von Karl', 0, 222);
    for (const [hx, hy] of [[-150, -210], [150, -210]]) { for (const a of [-.6, .6]) K.shape(g2, [[hx, hy], [hx + Math.cos(a) * 34, hy + Math.sin(a) * 20 - 6], [hx + Math.cos(a) * 50, hy + Math.sin(a) * 30]], { fill: '#3a6a3a', lw: 2.5, tension: .3 }); K.ellipse(g2, hx, hy + 6, 7, 7, { fill: '#b8302a', lw: 2 }); }
  } });
  g.restore();
}

module.exports = { SKY, pal, sky, inkCloud, horizon, ground, sandbag, parapet, wire, stump, crater, xmasTree, flame, candle, lantern, brazier, snow, breath, notes, trenchWall, lineItems, nearParapet, photo, tin, chocolate, cigar, football, card };
