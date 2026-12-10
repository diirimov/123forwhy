// deco (V2): the richer world of THE CHRISTMAS TRUCE -- layered moonlit cloud banks, light shafts, Christmas decorations
// (garlands, paper lanterns, painted signs, baubles), trench props (ladders, crates, buckets, mess tins, a dugout with
// warm light, a stove pipe, icicles), battlefield clutter (grass tufts, broken wheels, helmets, shattered trees),
// foreground snow banks, a hero halo, and the trench seen along its length (one-point perspective) for the opening.
// Everything is a pure function of t and seeds.
'use strict';
const C = require('./core');
const K = require('./ink');
const E = require('./env');
const PT = require('./portrait');
const PS = require('./person');
const PO = require('./post');
const FR = require('./front');
const { clamp, lerp, TAU, noise, hash, rng, W, H, ease } = C;
const { INK } = K;
const soft = PT.soft;

// ---------------------------------------------------------------- cloud banks with lit rims
const CLOUD = {
  night: { body: '#2e3b63', lit: '#8796c8', dark: '#1b2442', ink: '#121830', a: .96 },
  dawn: { body: '#c99aa6', lit: '#ffe2c4', dark: '#7e6486', ink: '#4a3a54', a: .95 },
  day: { body: '#ece6da', lit: '#ffffff', dark: '#b9b4ae', ink: '#6a625a', a: .95 },
  sunset: { body: '#b8707e', lit: '#ffcf9c', dark: '#5e4266', ink: '#3a2638', a: .96 },
};
function cloudShape(x, y, w, h, seed) {
  const r = rng(seed), N = 26, P = [], m = 3 + Math.floor(r() * 3), ph = r() * 6;
  for (let k = 0; k <= N; k++) { const u = k / N; const bump = .62 + .38 * Math.abs(Math.sin(u * Math.PI * m + ph)); P.push([x - w / 2 + w * u, y - h * Math.pow(Math.sin(Math.PI * u), .6) * bump]); }
  for (let k = N; k >= 0; k -= 2) { const u = k / N; P.push([x - w / 2 + w * u, y + h * .08 * Math.sin(u * 9 + ph)]); }
  return P;
}
// one cloud: lit from the light (lx, ly)
function cloud(g, x, y, w, h, mood, seed, o = {}) {
  const Cc = CLOUD[mood] || CLOUD.night, P = cloudShape(x, y, w, h, seed), lx = o.lx ?? x, ly = o.ly ?? y - 400;
  K.shape(g, P, { fill: Cc.body, lw: o.lw ?? 2.6, ink: Cc.ink, tension: .55, alpha: (o.a ?? 1) * Cc.a, inner: g2 => {
    const gr = g2.createLinearGradient(0, y - h, 0, y + 10); gr.addColorStop(0, K.rgba(Cc.lit, .0)); gr.addColorStop(.55, K.rgba(Cc.dark, .0)); gr.addColorStop(1, K.rgba(Cc.dark, .7));
    g2.fillStyle = gr; g2.fillRect(x - w, y - h * 1.2, w * 2, h * 1.4);
    const dx = clamp((lx - x) / (w * .8), -1, 1);   // the lit rim faces the light
    soft(g2, x + dx * w * .28, y - h * .78, w * .42, h * .32, Cc.lit, .75);
    soft(g2, x + dx * w * .05, y - h * .45, w * .3, h * .3, Cc.lit, .25);
  } });
}
// a sky full of layered cloud banks (rows from high to low, drifting), sized to the horizon hy
function clouds(g, mood, hy, t, o = {}) {
  const r = rng(o.seed || 41), lx = o.lx ?? 540, ly = o.ly ?? 200;
  const rows = o.rows || [[.08, 1.25, 3], [.3, 1, 4], [.55, .8, 5], [.78, .6, 7]];
  for (const [fy, sc, n] of rows) {
    for (let i = 0; i < n; i++) {
      const w = (260 + r() * 260) * sc, h = (70 + r() * 60) * sc, sp = (4 + r() * 4) * sc, span = W + 900;
      const x = ((r() * span + t * sp) % span + span) % span - 450, y = hy * fy + (r() - .5) * 60 * sc - 40;
      if (o.skip && o.skip(x, y)) continue;
      cloud(g, x, y, w, h, mood, i * 13 + fy * 100 + (o.seed || 0), { lx, ly, a: o.a ?? (.85 + .15 * sc), lw: 1.6 + 1.6 * sc });
    }
  }
}
// soft shafts of light from a source (moon, sun, a window) fanning downward
function rays(g, x, y, t, o = {}) {
  const n = o.n ?? 5, len = o.len ?? 1500, col = o.col || '#c8d4ff', a = o.a ?? .12, ang = o.ang ?? Math.PI / 2, spread = o.spread ?? .7;
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? .5 : i / (n - 1), th = ang + (u - .5) * spread + .03 * Math.sin(t * .4 + i * 2), wd = (o.w ?? .05) * (.6 + .8 * hash(i + 3));
    const k = .55 + .45 * Math.sin(t * .6 + i * 1.7);
    const gr = g.createRadialGradient(x, y, 0, x, y, len); gr.addColorStop(0, K.rgba(col, a * k)); gr.addColorStop(1, K.rgba(col, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(th - wd) * len, y + Math.sin(th - wd) * len); g.lineTo(x + Math.cos(th + wd) * len, y + Math.sin(th + wd) * len); g.closePath(); g.fill();
  }
  g.restore();
}
// halo / back light behind a hero: a big soft glow (moon or candle colour)
function halo(g, x, y, r, col = '#cdd8ff', a = .35) { K.glow(g, x, y, r, col, a, 'screen'); }

// ---------------------------------------------------------------- Christmas decorations
const catenary = (x0, y0, x1, y1, sag, u) => [lerp(x0, x1, u), lerp(y0, y1, u) + sag * 4 * u * (1 - u)];
// an evergreen garland (fir sprigs) with red bows and baubles
function garland(g, x0, y0, x1, y1, sag, s, t, o = {}) {
  const n = Math.max(8, Math.round(Math.hypot(x1 - x0, y1 - y0) / (14 * s))), lw = o.lw ?? 2 * s;
  const sw = Math.sin(t * 1.3 + (o.seed || 0)) * 2 * s;
  const pt = u => { const [x, y] = catenary(x0, y0, x1, y1, sag, u); return [x, y + sw * Math.sin(Math.PI * u)]; };
  K.line(g, Array.from({ length: 16 }, (_, i) => pt(i / 15)), 10 * s, '#1f3324', 1);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = pt(u);
    for (let k = 0; k < 4; k++) { const a = hash(i * 7 + k) * TAU, L = (9 + 6 * hash(i + k * 3)) * s; g.strokeStyle = k % 2 ? '#2e4a30' : '#3c5e3a'; g.lineWidth = 3.2 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L * .7); g.stroke(); }
    if (o.snow !== false && hash(i * 5) < .5) K.ellipse(g, x, y - 5 * s, 6 * s, 2.5 * s, { fill: 'rgba(245,245,250,.75)', lw: 0 });
  }
  g.restore();
  const every = o.every ?? 4;
  for (let i = 0; i <= n; i += every) { const [x, y] = pt(i / n);
    if ((i / every) % 2 === 0) bow(g, x, y, s * .9, lw); else bauble(g, x, y + 10 * s, 8 * s, i % 3 ? '#b8302a' : '#d8a640', lw * .7, t, i); }
}
function bow(g, x, y, s, lw) {
  for (const sd of [-1, 1]) K.shape(g, [[x, y], [x + sd * 16 * s, y - 9 * s], [x + sd * 18 * s, y + 7 * s]], { fill: '#b02a26', lw, tension: .4 });
  for (const sd of [-1, 1]) K.line(g, [[x, y], [x + sd * 7 * s, y + 18 * s]], 4 * s, '#a02420', 1, false);
  K.ellipse(g, x, y, 4.5 * s, 4.5 * s, { fill: '#c83a30', lw });
}
function bauble(g, x, y, r, col, lw, t = 0, seed = 1) {
  K.line(g, [[x, y - r * 2.2], [x, y - r]], Math.max(1, lw * .5), '#8a7a5a', 1, false);
  K.ellipse(g, x, y, r, r, { fill: col, lw, inner: g2 => { soft(g2, x + r * .35, y + r * .35, r * .8, r * .6, '#000000', .35); } });
  K.ellipse(g, x - r * .35, y - r * .35, r * .28, r * .22, { fill: '#fff8e8', lw: 0, alpha: .75 + .25 * Math.sin(t * 3 + seed) });
}
// a string of paper lanterns (warm, glowing)
const LCOLS = ['#e6483a', '#f2b24a', '#f4e2b8', '#e06a2c'];
function lanternString(g, x0, y0, x1, y1, sag, s, t, o = {}) {
  const n = o.n ?? 6, lw = o.lw ?? 2 * s;
  K.line(g, Array.from({ length: 16 }, (_, i) => catenary(x0, y0, x1, y1, sag, i / 15)), 1.6 * s, '#2a2018', .9);
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, [x, y] = catenary(x0, y0, x1, y1, sag, u), sw = .08 * Math.sin(t * 1.6 + i * 1.3);
    const col = LCOLS[(i + (o.seed || 0)) % LCOLS.length], f = .85 + .15 * Math.sin(t * 9 + i * 3);
    g.save(); g.translate(x, y); g.rotate(sw);
    K.line(g, [[0, 0], [0, 10 * s]], 1.5 * s, '#2a2018', 1, false);
    K.ellipse(g, 0, 32 * s, 17 * s, 22 * s, { fill: K.cmix(col, '#fff4d0', .3), lw, inner: g2 => { soft(g2, 0, 32 * s, 12 * s, 16 * s, '#fff6d8', .85 * f);
      g2.strokeStyle = K.rgba(INK, .35); g2.lineWidth = 1.2 * s; for (const k of [-.55, 0, .55]) { g2.beginPath(); g2.ellipse(0, 32 * s, 17 * s * Math.abs(k) + .1, 22 * s, 0, 0, TAU); g2.stroke(); } } });
    K.shape(g, [[-8 * s, 10 * s], [8 * s, 10 * s], [8 * s, 14 * s], [-8 * s, 14 * s]], { fill: '#2a2018', lw: lw * .6, smooth: false });
    K.shape(g, [[-7 * s, 50 * s], [7 * s, 50 * s], [7 * s, 55 * s], [-7 * s, 55 * s]], { fill: '#2a2018', lw: lw * .6, smooth: false });
    g.restore();
    K.glow(g, x, y + 32 * s, 46 * s * f, '#ffb060', .35, 'lighter');
    E.addLight(g, x, y + 32 * s, 120 * s * f, '#ffa050', .4 * (o.a ?? 1));
  }
}
// a painted plank sign on two stakes ("MERRY CHRISTMAS" / "FROHE WEIHNACHTEN")
function sign(g, x, y, w, text, s, o = {}) {
  const h = 54 * s, rot = o.rot ?? 0, lw = o.lw ?? 3 * s;
  g.save(); g.translate(x, y); g.rotate(rot);
  for (const sx of [-.36, .36]) K.shape(g, [[sx * w - 5 * s, 0], [sx * w + 5 * s, 0], [sx * w + 4 * s, -h - 40 * s], [sx * w - 4 * s, -h - 40 * s]], { fill: '#5a4230', lw, smooth: false });
  K.shape(g, [[-w / 2, -40 * s], [w / 2, -38 * s], [w / 2 + 2 * s, -40 * s - h], [-w / 2 - 2 * s, -42 * s - h]], { fill: '#a88458', lw, smooth: false, inner: g2 => {
    g2.strokeStyle = K.rgba(INK, .3); g2.lineWidth = 1.5 * s; g2.beginPath(); g2.moveTo(-w / 2, -40 * s - h / 2); g2.lineTo(w / 2, -39 * s - h / 2); g2.stroke();
    soft(g2, w * .3, -40 * s - h * .3, w * .3, h * .4, '#3a2010', .25);
    g2.font = `700 ${Math.round(30 * s)}px ${o.font || 'Cinzel'}`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = o.col || '#f2ead8';
    g2.fillText(text, 0, -40 * s - h / 2 + 2 * s);
  } });
  K.shape(g, [[-w / 2 - 2 * s, -42 * s - h], [-w * .1, -48 * s - h], [w * .3, -46 * s - h], [w / 2 + 2 * s, -40 * s - h]], { fill: 'rgba(246,246,250,.9)', lw: 0, tension: .5 });
  g.restore();
}

// ---------------------------------------------------------------- trench props (local units, base at x,y, scale s)
function ladder(g, x, y, h, s, lw, rot = -.12) {
  g.save(); g.translate(x, y); g.rotate(rot);
  for (const sx of [-1, 1]) K.shape(g, [[sx * 26 * s - 4 * s, 0], [sx * 26 * s + 4 * s, 0], [sx * 24 * s + 4 * s, -h], [sx * 24 * s - 4 * s, -h]], { fill: '#6a5038', lw, smooth: false });
  for (let k = 1; k < h / (46 * s); k++) K.line(g, [[-24 * s, -k * 46 * s], [24 * s, -k * 46 * s]], 6 * s, '#5a4230', 1, false);
  g.restore();
}
function bucket(g, x, y, s, lw) {
  K.shape(g, [[x - 22 * s, y], [x + 22 * s, y], [x + 27 * s, y - 44 * s], [x - 27 * s, y - 44 * s]], { fill: '#6a6e72', lw, smooth: false, inner: g2 => soft(g2, x + 12 * s, y - 20 * s, 12 * s, 24 * s, '#000000', .3) });
  K.ellipse(g, x, y - 44 * s, 27 * s, 7 * s, { fill: '#2a2c30', lw });
  K.line(g, [[x - 26 * s, y - 42 * s], [x, y - 66 * s], [x + 26 * s, y - 42 * s]], lw * .7, INK, .9);
}
function messTin(g, x, y, s, lw, t, steam = true) {
  K.ellipse(g, x, y - 8 * s, 24 * s, 10 * s, { fill: '#8a8c88', lw });
  K.ellipse(g, x, y - 14 * s, 20 * s, 6 * s, { fill: '#5a4030', lw: lw * .6 });
  K.line(g, [[x + 22 * s, y - 10 * s], [x + 50 * s, y - 14 * s]], lw * 1.2, '#6a6c68', 1, false);
  if (steam) for (let i = 0; i < 3; i++) { const u = ((t * .5 + i / 3) % 1); soft(g, x + Math.sin(u * 6 + i) * 8 * s, y - (20 + u * 70) * s, (6 + u * 12) * s, (8 + u * 14) * s, '#f2f2f6', .3 * (1 - u)); }
}
function crate(g, x, y, w, h, lw, o = {}) {
  K.shape(g, [[x, y], [x + w, y], [x + w, y - h], [x, y - h]], { fill: o.col || '#8a6440', lw, smooth: false, inner: g2 => {
    g2.strokeStyle = K.rgba(INK, .45); g2.lineWidth = lw * .6; g2.strokeRect(x + lw, y - h + lw, w - lw * 2, h - lw * 2); g2.beginPath(); g2.moveTo(x + lw, y - lw); g2.lineTo(x + w - lw, y - h + lw); g2.stroke();
    if (o.label) { g2.font = `700 ${Math.round(h * .2)}px Inter`; g2.fillStyle = K.rgba('#2a1810', .6); g2.textAlign = 'center'; g2.fillText(o.label, x + w / 2, y - h * .42); }
    soft(g2, x + w * .8, y - h * .5, w * .25, h * .5, '#000000', .25); } });
  K.shape(g, [[x - 2, y - h], [x + w * .5, y - h - 6], [x + w + 2, y - h], [x + w * .5, y - h + 4]], { fill: 'rgba(244,244,248,.9)', lw: 0, tension: .5 });
}
// a parcel from home: brown paper, string, a label
function parcel(g, x, y, w, h, lw, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  K.shape(g, [[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]], { fill: '#b89468', lw, smooth: false, inner: g2 => { g2.strokeStyle = '#e8dcc0'; g2.lineWidth = lw * .8; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(0, -h); g2.moveTo(-w / 2, -h / 2); g2.lineTo(w / 2, -h / 2); g2.stroke(); g2.fillStyle = '#f4ecd8'; g2.fillRect(w * .12, -h * .4, w * .28, h * .22); } });
  bow(g, 0, -h, w / 90, lw * .7);
  g.restore();
}
// a dugout doorway glowing with warm light, a blanket half drawn (screen-space rect x,y = bottom-left)
function dugout(g, x, y, w, h, t, lw, o = {}) {
  K.shape(g, [[x - 10, y], [x - 10, y - h - 14], [x + w + 10, y - h - 14], [x + w + 10, y]], { fill: '#4a3626', lw, smooth: false });
  K.shape(g, [[x, y], [x, y - h], [x + w, y - h], [x + w, y]], { fill: '#e8a050', lw, smooth: false, inner: g2 => {
    const gr = g2.createRadialGradient(x + w * .6, y - h * .4, 0, x + w * .6, y - h * .4, w); gr.addColorStop(0, '#ffe0a0'); gr.addColorStop(1, '#8a4a20'); g2.fillStyle = gr; g2.fillRect(x, y - h, w, h);
    // a silhouette inside: a man at a table, a candle
    g2.fillStyle = 'rgba(60,30,14,.75)'; g2.beginPath(); g2.ellipse(x + w * .7, y - h * .55, w * .09, w * .1, 0, 0, TAU); g2.fill(); g2.fillRect(x + w * .58, y - h * .45, w * .24, h * .45);
    g2.fillRect(x + w * .2, y - h * .3, w * .5, h * .05);
  } });
  const sw = Math.sin(t * 1.1 + (o.seed || 0)) * 4;
  K.shape(g, [[x - 4, y - h - 4], [x + w * .45, y - h - 4], [x + w * .38 + sw, y - h * .5], [x + w * .5 + sw, y], [x - 4, y]], { fill: o.blanket || '#6a4e3a', lw, tension: .3, inner: g2 => { for (let k = 0; k < 3; k++) K.line(g2, [[x + w * (.1 + k * .1), y - h], [x + w * (.12 + k * .1) + sw * .5, y]], lw * .5, INK, .3); } });
  E.addLight(g, x + w * .6, y - h * .4, w * 2.2, '#ffa040', .55);
  K.glow(g, x + w * .6, y - h * .4, w * 1.2, '#ffb060', .25, 'lighter');
  E.addLightRect(g, x + w * .45, y - h, w * .55, h, '#ffc070', .25);
}
// a stove pipe through the parapet with smoke curling up
function stovePipe(g, x, y, h, s, t, lw) {
  K.shape(g, [[x - 9 * s, y], [x + 9 * s, y], [x + 9 * s, y - h], [x - 9 * s, y - h]], { fill: '#3a3634', lw, smooth: false });
  K.shape(g, [[x - 16 * s, y - h], [x + 16 * s, y - h], [x + 12 * s, y - h - 10 * s], [x - 12 * s, y - h - 10 * s]], { fill: '#2a2624', lw, smooth: false });
  for (let i = 0; i < 7; i++) { const u = ((t * .22 + i / 7) % 1); soft(g, x + (Math.sin(u * 5 + i) * 16 + u * 70) * s, y - h - (10 + u * 320) * s, (12 + u * 40) * s, (10 + u * 30) * s, '#9a9aa6', .32 * (1 - u)); }
}
// icicles hanging from an edge (screen space)
function icicles(g, x0, x1, y, s, seed = 1) {
  const r = rng(seed); g.save();
  for (let x = x0; x < x1; x += (10 + r() * 22) * s) { const L = (8 + r() * 30) * s; K.shape(g, [[x - 3 * s, y], [x + 3 * s, y], [x, y + L]], { fill: 'rgba(225,238,250,.85)', lw: 1.2 * s, ink: '#5a6a8a', smooth: false }); }
  g.restore();
}

// ---------------------------------------------------------------- battlefield clutter
// dead grass poking through snow
function tufts(g, x, y, s, mood, seed = 1, o = {}) {
  const r = rng(seed), n = o.n ?? 9, col = mood === 'night' ? '#4a4a5a' : mood === 'day' ? '#8a7a52' : '#8a6a58';
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (r() - .5) * 1.3, L = (14 + r() * 26) * s, bx = x + (r() - .5) * 30 * s, bend = (r() - .5) * 12 * s + Math.sin((o.t || 0) * 1.5 + i) * 2 * s;
    g.strokeStyle = K.cmix(col, '#000000', r() * .3); g.lineWidth = (1.6 + r()) * s; g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5, bx + Math.cos(a) * L + bend, y + Math.sin(a) * L); g.stroke(); }
  g.restore();
  K.ellipse(g, x, y, 20 * s, 4 * s, { fill: FR.pal(mood).snow, lw: 0, alpha: .9 });
}
function wheel(g, x, y, r, s, lw, rot = .3) {   // a broken cart wheel half sunk in snow
  g.save(); g.translate(x, y); g.rotate(rot);
  g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r, Math.PI * .9, Math.PI * 2.1); g.stroke();
  g.strokeStyle = '#6a5038'; g.lineWidth = lw * 2.4; g.beginPath(); g.arc(0, 0, r - lw, Math.PI * .92, Math.PI * 2.08); g.stroke();
  for (let k = 0; k < 6; k++) { const a = Math.PI + k * Math.PI / 6 + .2; K.line(g, [[0, 0], [Math.cos(a) * r, Math.sin(a) * r]], lw * .9, '#5a4230', 1, false); }
  K.ellipse(g, 0, 0, r * .16, r * .16, { fill: '#4a3626', lw });
  g.restore();
}
function helmet(g, x, y, s, lw, kind = 'brit') {
  if (kind === 'brit') K.shape(g, [[x - 40 * s, y], [x + 40 * s, y], [x + 26 * s, y - 8 * s], [x + 20 * s, y - 26 * s], [x, y - 32 * s], [x - 20 * s, y - 26 * s], [x - 26 * s, y - 8 * s]], { fill: '#5e604a', lw, tension: .4 });
  else K.shape(g, [[x - 26 * s, y], [x + 26 * s, y], [x + 24 * s, y - 22 * s], [x, y - 38 * s], [x - 24 * s, y - 22 * s]], { fill: '#4a5048', lw, tension: .5 });
  K.ellipse(g, x - 6 * s, y - 24 * s, 12 * s, 4 * s, { fill: 'rgba(244,244,250,.85)', lw: 0 });
}
// a shell-shattered tree with a few broken branches (taller than a stump)
function deadTree(g, x, y, h, lw, mood, seed = 1) {
  const r = rng(seed), w = h * .032, ink = mood === 'night' ? '#1a1828' : INK, col = mood === 'night' ? '#4c4a60' : '#5e4a3a';
  K.shape(g, [[x - w * 1.4, y], [x - w, y - h * .5], [x - w * .6, y - h * .92], [x - w * .1, y - h], [x + w * .5, y - h * .86], [x + w * .8, y - h * .5], [x + w * 1.4, y]], { fill: col, lw, ink, tension: .3 });
  for (let k = 0; k < 4; k++) { const yy = y - h * (.45 + r() * .45), sd = r() < .5 ? -1 : 1, L = h * (.18 + r() * .22);
    const bw = Math.max(1.2, w * (.55 - k * .1)); K.line(g, [[x + sd * w * .5, yy], [x + sd * L * .6, yy - L * .4], [x + sd * L, yy - L * .55 - r() * 20]], bw + lw * .8, ink, 1); K.line(g, [[x + sd * w * .5, yy], [x + sd * L * .6, yy - L * .4], [x + sd * L, yy - L * .55 - r() * 20]], bw, col, 1); }
  K.ellipse(g, x - w * .2, y - h * .99, w * .7, 4, { fill: FR.pal(mood).snow, lw: 0 });
}
// extra world items for no man's land views (tufts, wheels, helmets, shattered trees, puddles of ice)
function clutterItems(mood, o = {}) {
  const items = [], r = rng(o.seed || 71), zF = o.zFar ?? 5200, n = o.n ?? 40;
  for (let i = 0; i < n; i++) {
    const x = (r() - .5) * 5000, z = 450 + r() * (zF - 900), k = r(), sd = i * 11 + 3;
    if (o.clear && o.clear(x, z)) continue;
    if (k < .55) items.push({ z, draw: (g, V) => { const [sx, sy, s] = V.p(x, 0, z); if (sx < -200 || sx > W + 200) return; tufts(g, sx, sy, s * 2.2, mood, sd, { n: 7 }); } });
    else if (k < .65) items.push({ z, draw: (g, V) => { const [sx, sy, s] = V.p(x, 0, z); wheel(g, sx, sy, 70 * s, s, V.lw(s) * .8, hash(sd) * 2); } });
    else if (k < .75) items.push({ z, draw: (g, V) => { const [sx, sy, s] = V.p(x, 0, z); helmet(g, sx, sy, s * 1.1, V.lw(s) * .7, hash(sd) < .5 ? 'brit' : 'germ'); } });
    else if (k < .8) items.push({ z, draw: (g, V) => { const [sx, sy, s] = V.p(x, 0, z); deadTree(g, sx, sy, (420 + hash(sd) * 380) * s, V.lw(s), mood, sd); } });
    else items.push({ z, draw: (g, V) => { const [sx, sy, s] = V.p(x, 0, z); const P = FR.pal(mood); K.ellipse(g, sx, sy, 150 * s, 16 * s, { fill: K.cmix(P.snowSh, '#9fb0c8', .5), lw: V.lw(s) * .4, inner: g2 => soft(g2, sx - 40 * s, sy - 4 * s, 70 * s, 6 * s, '#ffffff', .5) }); } });
  }
  return items;
}
// a foreground snow bank across the bottom of frame (screen space), with tufts, a stake and a loop of wire; optional blur
function fgBank(g, mood, y, t, o = {}) {
  const P = FR.pal(mood);
  const draw = g2 => {
    const pts = [[-100, H + 100], [-100, y + 40]]; for (let k = 0; k <= 12; k++) { const x = -100 + k * 107; pts.push([x, y + 60 * Math.sin(k * 1.3 + (o.seed || 0)) * (k % 3 ? .5 : 1) - (k === 3 || k === 9 ? 50 : 0)]); } pts.push([W + 100, H + 100]);
    K.shape(g2, pts, { fill: K.cmix(P.snow, P.snowSh, .2), lw: o.lw ?? 6, tension: .5, inner: g3 => { soft(g3, W / 2, H, W * .8, 300, P.snowSh, .5); soft(g3, 300, y + 40, 300, 40, '#ffffff', .4); } });
    for (const [x, sd] of o.tufts || [[90, 1], [330, 2], [760, 3], [990, 4]]) tufts(g2, x, y + 60 + 20 * Math.sin(x), 3.2, mood, sd + (o.seed || 0), { t });
    if (o.stake !== false) { const sx = o.stakeX ?? 880; K.shape(g2, [[sx - 10, y + 80], [sx + 10, y + 80], [sx + 22, y - 260], [sx + 4, y - 262]], { fill: '#4a3a2a', lw: 6, smooth: false }); K.ellipse(g2, sx + 13, y - 264, 14, 5, { fill: P.snow, lw: 0 });
      g2.save(); g2.strokeStyle = mood === 'night' ? '#1c2034' : INK; g2.lineWidth = 4; for (let k = 0; k < 5; k++) { g2.beginPath(); g2.ellipse(sx - 120 + k * 70, y - 90 + 12 * Math.sin(k * 2), 36, 46, .3, 0, TAU); g2.stroke(); } g2.beginPath(); g2.moveTo(-100, y - 150); g2.quadraticCurveTo(sx - 300, y - 60, sx + 14, y - 200); g2.stroke(); g2.restore(); }
  };
  if (o.blur) PO.blurred(g, o.blur, draw); else draw(g);
}

// ---------------------------------------------------------------- the trench seen along its length (one-point perspective)
// world: trench runs along +z, walls at x = +-hw, floor y = 0, parapet top at y = top. V: a Wd.View inside the trench.
// o: {mood, t, zEnd (traverse closing the view), items (world items: men and props), sky (fn), lamps}
function trenchRun(g, V, o = {}) {
  const mood = o.mood || 'night', t = o.t || 0, P = FR.pal(mood), hw = o.hw ?? 230, top = o.top ?? 300, zEnd = o.zEnd ?? 2900, z0 = Math.max(V.cz + 60, 0);
  const pp = (x, y, z) => V.p(x, y, z);
  // sky above the trench
  if (o.sky) o.sky(g); else { FR.sky(g, mood, V.hy, t, { moon: o.moon, clouds: false }); clouds(g, mood, V.hy, t, { lx: o.moon ? o.moon[0] : 540, ly: o.moon ? o.moon[1] : 200 }); }
  // the far traverse that closes the trench (sandbag wall), with the dugout entrance glowing
  const [ex0, ey0, es] = pp(-hw, 0, zEnd), [ex1] = pp(hw, 0, zEnd), eyT = pp(0, top + 110, zEnd)[1];
  K.shape(g, [[ex0 - 4, ey0], [ex1 + 4, ey0], [ex1 + 4, eyT], [ex0 - 4, eyT]], { fill: K.cmix(P.bag, P.far, .4), lw: 2.4, smooth: false });
  for (let r2 = 0; r2 < 6; r2++) { const yy = lerp(ey0, eyT, r2 / 6), off = (r2 % 2) * 30 * es; for (let x = ex0 - off; x < ex1; x += 60 * es) FR.sandbag(g, x, yy, 58 * es, (ey0 - eyT) / 6, K.cmix(P.bag, P.far, .35), 1.6, r2 === 5 ? P.snow : null, x + r2 * 9); }
  if (o.dugout !== false) dugout(g, lerp(ex0, ex1, .55), ey0, (ex1 - ex0) * .3, (ey0 - eyT) * .55, t, 2.2);
  // walls and floor in slices from far to near
  const slices = []; for (let z = zEnd; z > z0; z -= 90) slices.push([Math.max(z0, z - 90), z]);
  for (const [za, zb] of slices) {
    const fl = (x, z) => pp(x, 0, z);
    // floor (mud + duckboard slats)
    const A = fl(-hw, zb), B = fl(hw, zb), Cc = fl(hw, za), D = fl(-hw, za);
    g.fillStyle = K.cmix(P.mud, '#000000', .1); g.beginPath(); K.poly(g, [A, B, Cc, D].map(p => [p[0], p[1]])); g.fill();
    const da = fl(-hw * .45, zb), db = fl(hw * .45, zb), dc = fl(hw * .45, za), dd = fl(-hw * .45, za);
    g.fillStyle = K.cmix('#7a5e40', P.mud, clamp((za - V.cz) / 4000) * .6); g.beginPath(); K.poly(g, [da, db, dc, dd].map(p => [p[0], p[1]])); g.fill();
    const s = Cc[2]; for (let k = 0; k < 2; k++) { const zz = lerp(za, zb, k / 2); const L0 = fl(-hw * .45, zz), L1 = fl(hw * .45, zz); K.line(g, [[L0[0], L0[1]], [L1[0], L1[1]]], clamp(1.2 * s, .6, 5), INK, .55, false); }
    if (hash(za) > .7) { const w0 = fl(-hw * .72, za + 40); K.ellipse(g, w0[0], w0[1], 50 * s, 5 * s, { fill: K.rgba('#c8d2e8', .18), lw: 0 }); }
    // walls: left (parados) and right (fire-bay side), planks + posts
    for (const sd of [-1, 1]) {
      const x = sd * hw, a = pp(x, 0, zb), b = pp(x, top, zb), c = pp(x, top, za), d = pp(x, 0, za);
      const shadeK = sd < 0 ? .0 : .12;
      g.fillStyle = K.cmix(sd < 0 ? '#5e4834' : '#6a5038', '#0a0814', shadeK + clamp((za - V.cz) / 3500) * .35);
      g.beginPath(); K.poly(g, [a, b, c, d].map(p => [p[0], p[1]])); g.fill();
      for (let yy = 46; yy < top; yy += 46) { const p0 = pp(x, yy, zb), p1 = pp(x, yy, za); K.line(g, [[p0[0], p0[1]], [p1[0], p1[1]]], clamp(1 * s, .6, 4), INK, .5, false); }
      if (Math.round(za / 90) % 4 === 0) { const p0 = pp(x, 0, za), p1 = pp(x, top + 10, za); K.line(g, [[p0[0], p0[1]], [p1[0], p1[1]]], clamp(14 * s, 1.5, 30), '#4a3626', 1, false); K.line(g, [[p0[0], p0[1]], [p1[0], p1[1]]], clamp(1.2 * s, .5, 4), INK, .6, false); }
      // sandbag crest: two rows of bags
      for (let r2 = 0; r2 < 2; r2++) { const y0 = top + r2 * 40, y1 = y0 + 42, off = r2 * 45;
        const q = [pp(x, y0, zb - off * 0), pp(x, y1, zb), pp(x, y1, za), pp(x, y0, za)];
        K.shape(g, q.map(p => [p[0], p[1]]), { fill: K.shade(K.cmix(P.bag, '#3a3a4a', .25 + clamp((za - V.cz) / 4000) * .3), (hash(za + r2) - .5) * .2), lw: clamp(1.4 * s, .7, 5), tension: .25 });
        if (r2 === 1) { const e0 = pp(x, y1 + 2, zb), e1 = pp(x, y1 + 2, za); K.line(g, [[e0[0], e0[1]], [e1[0], e1[1]]], clamp(9 * s, 1.5, 26), P.snow, .95); } }
    }
  }
  // world items: men, lamps, props (sorted far -> near)
  if (o.items) { const its = o.items.filter(it => it.z > V.cz + 40); its.sort((a, b) => b.z - a.z); for (const it of its) it.draw(g, V); }
}


// ---------------------------------------------------------------- the handshake, side view (a real clasp): Tom's right hand from the left (we see its
// back, thumb on top), Karl's right hand from the right: his fingers wrap around the side of Tom's hand, his thumb lies across
// the top. x,y = centre of the clasp, s = scale (hand ~ 220 wide at s=1), squeeze 0..1 tightens the grip.
function clasp(g, x, y, s, o = {}) {
  const lw = (o.lw ?? 6) / s, sq = o.squeeze ?? 1;
  const skA = o.skinA || '#efc29e', shA = '#c98d6c', skB = o.skinB || '#f0c8a6', shB = '#cf9a7c';
  const sleeveA = o.sleeveA || '#7a6845', cuffA = o.cuffA || '#5c4d31', sleeveB = o.sleeveB || '#6d7363', cuffB = o.cuffB || '#3f4b3e';
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  // sleeves + cuffs
  K.shape(g, [[-900, -150], [-300, -120], [-290, 110], [-900, 150]], { fill: sleeveA, lw, smooth: false, inner: g2 => { soft(g2, -500, 110, 400, 60, '#1a0a05', .35); soft(g2, -500, -100, 400, 40, '#fff0d0', .12); } });
  K.shape(g, [[-330, -116], [-210, -100], [-205, 92], [-325, 108]], { fill: cuffA, lw, smooth: false, inner: g2 => soft(g2, -260, 90, 80, 30, '#000000', .3) });
  K.shape(g, [[900, -160], [310, -120], [300, 112], [900, 160]], { fill: sleeveB, lw, smooth: false, inner: g2 => { soft(g2, 500, 120, 400, 60, '#1a0a05', .35); soft(g2, 500, -110, 400, 40, '#fff0d0', .12); } });
  K.shape(g, [[340, -118], [215, -100], [210, 94], [335, 110]], { fill: cuffB, lw, smooth: false, inner: g2 => soft(g2, 270, 90, 80, 30, '#000000', .3) });
  // Karl's hand: the palm mass seen from its index side (behind), heel of the hand at right
  K.shape(g, [[230, -90], [120, -98], [10, -84], [-60, -60], [-70, 40], [10, 84], [140, 92], [232, 80]], { fill: skB, lw, tension: .45, inner: g2 => { soft(g2, 150, 60, 120, 40, shB, .5); soft(g2, 120, -60, 100, 30, '#fff0e0', .3); } });
  // Tom's hand: back of the hand, knuckles toward the right, wrist at left
  K.shape(g, [[-220, -82], [-120, -96], [-20, -92], [40, -70], [70, -20], [64, 36], [30, 74], [-100, 88], [-222, 76]], { fill: skA, lw, tension: .45, inner: g2 => {
    soft(g2, -80, 60, 150, 40, shA, .55); soft(g2, -90, -60, 130, 30, '#fff1de', .35);
    for (let k = 0; k < 4; k++) { const ky = -50 + k * 32; K.ellipse(g2, 42, ky, 12, 9, { fill: K.rgba('#fff1de', .4), lw: 0 }); K.line(g2, [[-120, ky * .6], [30, ky]], lw * .4, INK, .15); }
  } });
  // Tom's fingers: their tips just visible curling around the far side of Karl's hand (behind, below)
  for (let k = 0; k < 3; k++) K.shape(g, [[60 + k * 4, 40 + k * 26], [120 + k * 6, 48 + k * 24 + 6 * sq], [140 + k * 6, 70 + k * 22], [96 + k * 4, 76 + k * 22], [56, 62 + k * 22]], { fill: K.cmix(skA, shA, .35), lw: lw * .8, tension: .5 });
  // Karl's fingers wrapping over the back of Tom's hand from below: four curled fingers, tips on Tom's knuckle line
  for (let k = 0; k < 4; k++) { const fy = 64 - k * 30, reach = 70 + 14 * sq - k * 6;
    K.shape(g, [[70, fy + 18], [40 - reach * .2, fy + 20], [-reach + 30, fy + 10], [-reach + 14, fy - 4], [-reach + 30, fy - 16], [40 - reach * .1, fy - 12], [72, fy - 10]], { fill: k % 2 ? skB : K.cmix(skB, '#fff0e2', .15), lw: lw * .9, tension: .5, inner: g2 => {
      soft(g2, -reach + 40, fy + 12, 40, 8, shB, .45); K.ellipse(g2, -reach + 30, fy - 3, 9, 6, { fill: K.cmix(skB, '#fff6ea', .5), lw: lw * .35 }); K.line(g2, [[0, fy - 12], [6, fy + 16]], lw * .4, INK, .25); } }); }
  // thumbs on top: Tom's under, Karl's across it
  K.shape(g, [[-150, -88], [-60, -128], [20, -142], [52, -132], [40, -112], [-30, -100], [-120, -70]], { fill: skA, lw, tension: .5, inner: g2 => { K.ellipse(g2, 38, -130, 12, 8, { fill: K.cmix(skA, '#fff6ea', .5), lw: lw * .35 }); soft(g2, -40, -96, 80, 14, shA, .4); } });
  K.shape(g, [[170, -96], [80, -130], [-10, -150 + 4 * sq], [-58, -142], [-50, -122], [20, -112], [120, -78]], { fill: skB, lw, tension: .5, inner: g2 => { K.ellipse(g2, -48, -138, 13, 8, { fill: K.cmix(skB, '#fff6ea', .5), lw: lw * .35 }); soft(g2, 60, -90, 80, 16, shB, .45); } });
  // warm rim light along the top edges
  if (o.rim) { g.save(); g.globalCompositeOperation = 'screen'; soft(g, -30, -130, 260, 30, o.rim, .55); soft(g, 0, -100, 300, 60, o.rim, .25); g.restore(); }
  g.restore();
}
// darken the bottom of frame (a near foreground falling into shadow), keeps big sandbag walls from reading as a grid
function shadeBottom(g, y0, a = .6, col = '10,12,24') {
  const gr = g.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(.45, `rgba(${col},${a * .7})`); gr.addColorStop(1, `rgba(${col},${a})`);
  g.save(); g.fillStyle = gr; g.fillRect(0, y0, W, H - y0); g.restore();
}
module.exports = { clasp, shadeBottom, CLOUD, cloud, clouds, rays, halo, garland, bow, bauble, lanternString, sign, ladder, bucket, messTin, crate, parcel, dugout, stovePipe, icicles, tufts, wheel, helmet, deadTree, clutterItems, fgBank, trenchRun };
