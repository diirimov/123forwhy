// Core timing, math, color and path utilities for "Imagine You Fell in Love"
'use strict';
const path = require('path');
const MAP = require(path.join(__dirname, '..', '..', 'lovestruck', 'BEAT_MAP.json'));

const W = 1080, H = 1920, FPS = 60, DUR = 60;
const BPM = MAP.bpm, BEAT = 60 / BPM, BAR = 4 * BEAT, S16 = BEAT / 4;
const T = (bar, step = 0) => (bar * 16 + step) * S16; // 0-based bar, 16th step

// ---- music event lists (seconds)
const byType = (ty) => MAP.accents.filter((e) => e.type === ty).map((e) => e.time).sort((a, b) => a - b);
const EV = {
  kick: byType('kick'), clap: byType('clap'), crash: byType('crash'), impact: byType('impact'),
  heart: byType('heartbeat'), chime: byType('message_chime'), tom: byType('tom_fill'),
  butterflies: byType('butterflies'), riser: byType('riser_start'),
  melody: MAP.melody_onsets.map((e) => e.time),
  melodyN: MAP.melody_onsets,
  beats: MAP.beats.map((b) => b.time),
  downbeats: MAP.beats.filter((b) => b.downbeat).map((b) => b.time),
};
function lastBefore(list, t) {
  let lo = 0, hi = list.length - 1, ans = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t + 1e-9) { ans = m; lo = m + 1; } else hi = m - 1; }
  return ans;
}
function since(list, t) { const i = lastBefore(list, t); return i < 0 ? Infinity : t - list[i]; }
function pulse(list, t, decay = 0.12, pre = 0.0) {
  const d = since(list, t + pre); return isFinite(d) ? Math.exp(-d / decay) : 0;
}
function countBefore(list, t) { return lastBefore(list, t) + 1; }
const beatPhase = (t) => ((t / BEAT) % 1 + 1) % 1;
const kickPulse = (t, d = 0.11) => pulse(EV.kick, t, d);

// ---- math
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const ease = {
  inOut: (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  out: (x) => 1 - Math.pow(1 - clamp(x), 3),
  in: (x) => Math.pow(clamp(x), 3),
  outExpo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x))),
  inExpo: (x) => (x <= 0 ? 0 : Math.pow(2, 10 * clamp(x) - 10)),
  outBack: (x, s = 1.6) => { x = clamp(x) - 1; return x * x * ((s + 1) * x + s) + 1; },
  outElastic: (x) => { x = clamp(x); if (x === 0 || x === 1) return x; return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI / 3)) + 1; },
  inOutSine: (x) => -(Math.cos(Math.PI * clamp(x)) - 1) / 2,
};
// window: 0 before a, ramps to 1 over fadeIn, holds, ramps down to 0 ending at b
const win = (t, a, b, fi = 0.2, fo = 0.2) => Math.min(smooth((t - a) / fi), smooth((b - t) / fo));

function mulberry(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// smooth 1D value noise
const _perm = (() => { const r = mulberry(7); return Array.from({ length: 512 }, () => r()); })();
function noise1(x) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(_perm[i & 511], _perm[(i + 1) & 511], u) * 2 - 1;
}
const fbm = (x) => noise1(x) * 0.6 + noise1(x * 2.1 + 17) * 0.3 + noise1(x * 4.3 + 41) * 0.1;

// ---- colour
function hex(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgba(c, a = 1) { const [r, g, b] = typeof c === 'string' ? hex(c) : c; return `rgba(${r | 0},${g | 0},${b | 0},${a})`; }
function mixc(c1, c2, t) { const a = typeof c1 === 'string' ? hex(c1) : c1, b = typeof c2 === 'string' ? hex(c2) : c2; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
const css = (c, a = 1) => rgba(c, a);
function shade(c, k) { const a = typeof c === 'string' ? hex(c) : c; return k < 0 ? mixc(a, [20, 10, 30], -k) : mixc(a, [255, 250, 245], k); }

// ---- paths
// Closed / open Catmull-Rom spline through points -> canvas path
function spline(ctx, pts, closed = true, tension = 0.5, move = true) {
  const n = pts.length; if (n < 2) return;
  const P = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  if (move) ctx.moveTo(pts[0][0], pts[0][1]); else ctx.lineTo(pts[0][0], pts[0][1]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const k = tension / 3 * 2;
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2,
      p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2, p2[0], p2[1]);
  }
  if (closed) ctx.closePath();
}
// tapered ribbon along a polyline (for hair locks, limbs, brush strokes)
function ribbon(ctx, pts, w0, w1, capRound = true) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const u = i / (n - 1), w = (typeof w0 === 'function' ? w0(u) : lerp(w0, w1, u)) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const all = L.concat(R.reverse());
  ctx.beginPath(); spline(ctx, all, true, 0.35);
}
function bez(p0, p1, p2, p3, n = 12) { // cubic bezier sampled
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
    out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
  }
  return out;
}
function quad(p0, p1, p2, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = i / n; out.push([(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]); }
  return out;
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); }
function glowDot(ctx, x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(0.25, rgba(col, a * 0.55)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

module.exports = {
  MAP, W, H, FPS, DUR, BPM, BEAT, BAR, S16, T, EV, since, pulse, countBefore, lastBefore, beatPhase, kickPulse,
  clamp, lerp, inv, smooth, smoother, ease, win, mulberry, noise1, fbm, hex, rgba, mixc, css, shade,
  spline, ribbon, bez, quad, rrect, ellipse, glowDot,
};
