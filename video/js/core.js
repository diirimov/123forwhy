// ============================================================================ core: time, beat, math, fx
'use strict';
const W = 1080, H = 1920, FPS = 60;
const BPM = 136, BEAT = 60 / BPM, BAR = BEAT * 4;
let KICKS = [];
let DURATION = 64.78;

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const TAU = Math.PI * 2;
const E = {
  inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  out2: t => 1 - (1 - t) * (1 - t),
  outExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  outBack: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  sine: t => .5 - .5 * Math.cos(Math.PI * t),
};
const bt = n => n * BEAT;               // beat index -> seconds
const br = n => n * BAR;                // bar index -> seconds

// smooth value noise 1D
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
}
function fbm(x, seed = 0) { return noise1(x, seed) * .6 + noise1(x * 2.1, seed + 3) * .3 + noise1(x * 4.3, seed + 7) * .1; }

function lastKick(t) {
  let lo = 0, hi = KICKS.length - 1, r = null;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (KICKS[m] <= t + 1e-6) { r = KICKS[m]; lo = m + 1; } else hi = m - 1; }
  return r;
}
function kick(t, dec = 0.11) { const k = lastKick(t); return k == null ? 0 : Math.exp(-(t - k) / dec); }
function beatPulse(t, dec = 0.12, offset = 0) { const p = ((t - offset) / BEAT) % 1; return Math.exp(-p * BEAT / dec); }
function barPulse(t, dec = 0.25) { const p = (t / BAR) % 1; return Math.exp(-p * BAR / dec); }
// eased step that lands exactly on a beat: value moves from a to b during [t0, t0+dur]
function hit(t, t0, dur = 0.18) { return E.out(seg(t, t0, t0 + dur)); }

// ---------------------------------------------------------------------------- canvas helpers
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rgba(r, g, b, a = 1) { return `rgba(${r | 0},${g | 0},${b | 0},${a})`; }
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
function mixHex(h1, h2, t) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
  const r = lerp(a >> 16 & 255, b >> 16 & 255, t), g = lerp(a >> 8 & 255, b >> 8 & 255, t), bl = lerp(a & 255, b & 255, t);
  return '#' + ((1 << 24) + ((r | 0) << 16) + ((g | 0) << 8) + (bl | 0)).toString(16).slice(1);
}
function lg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function rg(ctx, x, y, r0, r1, stops, x1 = x, y1 = y) { const g = ctx.createRadialGradient(x, y, r0, x1, y1, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.abs(r), 0, TAU); }
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); }
function fillWith(ctx, style, fn) { ctx.fillStyle = style; fn(); ctx.fill(); }
function glow(ctx, x, y, r, color, a = 1, comp = 'lighter') {
  ctx.save(); ctx.globalCompositeOperation = comp; ctx.globalAlpha = a;
  ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, color], [1, hexA('#000000', 0)]]);
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}

// soft round sprite cache (for dust, bokeh, spores)
const SPR = {};
function sprite(color, size = 64, hard = 0) {
  const key = color + size + hard;
  if (SPR[key]) return SPR[key];
  const c = mk(size, size), g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const n = parseInt(color.slice(1, 7), 16);
  gr.addColorStop(0, color); gr.addColorStop(hard, color);
  gr.addColorStop(.5, `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},.35)`);
  gr.addColorStop(1, `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return SPR[key] = c;
}

// ---------------------------------------------------------------------------- particles
// A particle field is fully deterministic: position = f(t)
function makeField(n, seed, opts = {}) {
  const r = mulberry(seed), ps = [];
  for (let i = 0; i < n; i++) ps.push({
    x: r(), y: r(), z: Math.pow(r(), opts.zpow || 1), s: r(), p: r() * 100, a: r(),
  });
  return { ps, opts };
}
// draw dust motes in a box [x0..x1]x[y0..y1] (screen space), wind vx,vy (px/s), sizes by depth
function drawDust(ctx, field, t, box, o = {}) {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0;
  const spr = sprite(o.color || '#ffd9a0', 64, o.hard || 0);
  const vx = o.vx ?? 18, vy = o.vy ?? -6, amp = o.amp ?? 20;
  ctx.save(); ctx.globalCompositeOperation = o.comp || 'lighter';
  for (const p of field.ps) {
    const depth = 0.35 + p.z * 0.9;
    let x = p.x * w + (vx * depth) * t + Math.sin(t * (0.4 + p.s) + p.p) * amp * depth;
    let y = p.y * h + (vy * depth) * t + Math.cos(t * (0.3 + p.s * .7) + p.p * 1.3) * amp * .7 * depth;
    x = ((x % w) + w) % w + x0; y = ((y % h) + h) % h + y0;
    const size = (o.size || 6) * (0.4 + depth * depth * 1.6) * (0.6 + p.s * .8);
    let a = (o.alpha ?? 0.5) * (0.35 + 0.65 * p.a) * (0.6 + 0.4 * Math.sin(t * 2 + p.p));
    if (o.mask) a *= o.mask(x, y);
    if (a <= 0.003) continue;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(spr, x - size, y - size, size * 2, size * 2);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------- light
function shaft(ctx, x1, y1, w1, x2, y2, w2, color, a = .25, comp = 'screen') {
  ctx.save(); ctx.globalCompositeOperation = comp; ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0, color); g.addColorStop(1, hexA('#000000', 0));
  ctx.fillStyle = g;
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); ctx.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
  ctx.lineTo(x2 - nx * w2 / 2, y2 - ny * w2 / 2); ctx.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------------------- post
let GRAIN = [];
function initGrain() {
  const r = mulberry(99);
  for (let k = 0; k < 6; k++) {
    const c = mk(540, 960), g = c.getContext('2d'), im = g.createImageData(540, 960);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = 128 + (r() + r() + r() - 1.5) * 120;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); GRAIN.push(c);
  }
}
function post(ctx, t, o = {}) {
  // color grade
  if (o.grade) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = o.gradeA ?? .35; ctx.fillStyle = o.grade; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (o.lift) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = o.lift; ctx.fillStyle = o.liftCol || '#1a1410'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // vignette
  const v = o.vig ?? .75;
  ctx.save();
  ctx.fillStyle = rg(ctx, W / 2, H * .47, H * .22, H * .78, [[0, 'rgba(0,0,0,0)'], [.6, `rgba(0,0,0,${v * .35})`], [1, `rgba(0,0,0,${v})`]]);
  ctx.fillRect(0, 0, W, H); ctx.restore();
  // grain
  const f = Math.floor(t * FPS);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = o.grain ?? .13;
  const gi = GRAIN[f % GRAIN.length], ox = (f * 137) % 540, oy = (f * 251) % 960;
  ctx.translate(-ox * 2, -oy * 2);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) ctx.drawImage(gi, i * 1080, j * 1920, 1080, 1920);
  ctx.restore();
  // subtle flicker
  if (o.flicker) { ctx.save(); ctx.globalAlpha = o.flicker * (0.5 + 0.5 * noise1(t * 30, 4)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}

// camera: world origin centered; cam = {x,y,z,r}
function cam(ctx, c, fn) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(c.r || 0);
  ctx.scale(c.z || 1, c.z || 1);
  ctx.translate(-(c.x || 0), -(c.y || 0));
  fn();
  ctx.restore();
}
function shake(t, amt, freq = 18, seed = 1) { return [noise1(t * freq, seed) * amt, noise1(t * freq, seed + 9) * amt]; }

// wood plank texture (cached)
const TEX = {};
function woodTex(key, w, h, base, dark, plankH, seed, vertical = false) {
  if (TEX[key]) return TEX[key];
  const c = mk(w, h), g = c.getContext('2d'), r = mulberry(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const L = vertical ? w : h;
  for (let p = 0; p < L; p += plankH) {
    const tone = (r() - .5) * .25;
    g.fillStyle = tone > 0 ? `rgba(255,220,170,${tone * .5})` : `rgba(0,0,0,${-tone})`;
    if (vertical) g.fillRect(p, 0, plankH, h); else g.fillRect(0, p, w, plankH);
    // grain lines
    g.strokeStyle = hexA(dark, .35); g.lineWidth = 1.2;
    for (let k = 0; k < 9; k++) {
      g.beginPath();
      const off = r() * plankH;
      for (let s = 0; s <= (vertical ? h : w); s += 20) {
        const wob = Math.sin(s * .01 + k + r() * .3) * 3;
        if (vertical) { s === 0 ? g.moveTo(p + off + wob, s) : g.lineTo(p + off + wob, s); }
        else { s === 0 ? g.moveTo(s, p + off + wob) : g.lineTo(s, p + off + wob); }
      }
      g.globalAlpha = .3 + r() * .5; g.stroke(); g.globalAlpha = 1;
    }
    // knots
    for (let k = 0; k < 2; k++) {
      const kx = r() * (vertical ? plankH : w), ky = r() * (vertical ? h : plankH);
      g.fillStyle = hexA(dark, .5);
      ell(g, vertical ? p + kx : kx, vertical ? ky : p + ky, 6 + r() * 8, 3 + r() * 4); g.fill();
    }
    // seams
    g.fillStyle = 'rgba(0,0,0,.55)';
    if (vertical) g.fillRect(p, 0, 3, h); else g.fillRect(0, p, w, 3);
    // nails
    g.fillStyle = 'rgba(30,25,20,.8)';
    for (let s = 60; s < (vertical ? h : w); s += 260 + r() * 80) {
      if (vertical) { circ(g, p + 10, s, 2.5); circ(g, p + plankH - 10, s, 2.5); }
      else { circ(g, s, p + 10, 2.5); }
      g.fill();
    }
  }
  return TEX[key] = c;
}

// generic noisy stain texture overlay
function stainTex(key, w, h, seed, col = '#000000', n = 120, a = .08) {
  if (TEX[key]) return TEX[key];
  const c = mk(w, h), g = c.getContext('2d'), r = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * 160;
    g.fillStyle = rg(g, x, y, 0, rad, [[0, hexA(col, a * r())], [1, hexA(col, 0)]]);
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return TEX[key] = c;
}
