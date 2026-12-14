// ============================================================================
// YELLOW FEVER — THE YELLOW DEATH (1793) · core: math, RNG, music clock, canvas helpers, camera, post
// Every function is a pure function of t: frames render in any order, in parallel.
// ============================================================================
'use strict';
const W = 1080, H = 1920, FPS = 60;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const span = (t, a, b) => clamp((t - a) / (b - a));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = (t, p = 3) => 1 - Math.pow(1 - clamp(t), p);
const easeIn = (t, p = 3) => Math.pow(clamp(t), p);
const easeInOut = (t, p = 3) => { t = clamp(t); return t < .5 ? Math.pow(2 * t, p) / 2 : 1 - Math.pow(2 - 2 * t, p) / 2; };
const backOut = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const TAU = Math.PI * 2;
function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
function rngFrom(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.13), hash(i + 1 + seed * 57.13), u) * 2 - 1; }
function fbm(x, seed = 0) { return noise1(x, seed) * .6 + noise1(x * 2.13, seed + 3) * .28 + noise1(x * 4.7, seed + 7) * .12; }

// ---------------------------------------------------------------- music clock (BM from beat_map.js)
const BEAT = BM.beat, BAR = BM.bar, S16 = BM.s16;
const B = i => i * BAR;                                    // bar i start (0-based)
function lastIn(list, t) { let lo = 0, hi = list.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t + 1e-6) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
function since(name, t) { const L = BM.ev[name] || name; const i = lastIn(L, t); return i < 0 ? 1e9 : t - L[i]; }
function hit(name, t, decay = 0.12) { const d = since(name, t); return d > 50 ? 0 : Math.exp(-d / decay); }
function hitAt(times, t, decay = 0.12) { let p = 0; for (const e of times) { const d = t - e; if (d >= 0) p = Math.max(p, Math.exp(-d / decay)); } return p; }
function countIn(name, t, a = -1) { const L = BM.ev[name]; let n = 0; for (const e of L) if (e <= t + 1e-6 && e >= a) n++; return n; }
function envAt(key, t) { const e = BM.env[key]; const f = t * FPS, i = Math.floor(f), u = f - i; return lerp(e[clamp(i, 0, e.length - 1)] || 0, e[clamp(i + 1, 0, e.length - 1)] || 0, u); }
const beatPh = t => (t / BEAT) % 1;                         // 0..1 inside the beat
const kick = (t, d = 0.09) => hit('kick', t, d);
const clap = (t, d = 0.1) => hit('clap', t, d);
// global sickness (yellow) level across the film: rises, dips in the false recovery, peaks at the climax
function YEL(t) {
    const K = [[0, .18], [3.4, .1], [8.5, .16], [12, .3], [20.5, .45], [27.4, .55], [30.8, .5], [34.3, .18], [37.6, .2], [37.75, .85], [41, .8], [46.3, .7], [51.4, .9], [57.6, 1], [60, 1]];
    for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], smooth((t - K[i][0]) / (K[i + 1][0] - K[i][0])));
    return 1;
}

// ---------------------------------------------------------------- canvas helpers
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const POOL = {};
function pooled(key, w = W, h = H) {
    let c = POOL[key]; if (!c || c.width !== w || c.height !== h) c = POOL[key] = mkCanvas(w, h);
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h); return c;
}
const CACHE = {};
function cached(key, w, h, fn) { if (CACHE[key]) return CACHE[key]; const c = mkCanvas(w, h); fn(c.getContext('2d'), w, h); return CACHE[key] = c; }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(c1, c2, t) { const a = typeof c1 === 'string' ? hex2rgb(c1) : c1, b = typeof c2 === 'string' ? hex2rgb(c2) : c2; return [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], clamp(t)))); }
function col(c, a = 1) { const v = typeof c === 'string' ? hex2rgb(c) : c; return `rgba(${v[0]},${v[1]},${v[2]},${a})`; }
function mixc(c1, c2, t, a = 1) { return col(mix(c1, c2, t), a); }
function shade(c, k) { return k >= 0 ? mix(c, '#ffffff', k) : mix(c, '#000000', -k); }
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, Math.abs(rx)), Math.max(.1, Math.abs(ry)), rot, 0, TAU); }
function lg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [s, c] of stops) g.addColorStop(s, c); return g; }
function rg(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); for (const [s, c] of stops) g.addColorStop(s, c); return g; }
function vgr(ctx, y0, y1, stops) { return lg(ctx, 0, y0, 0, y1, stops); }
function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fillAll(ctx, c) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function grade(ctx, color, a, mode = 'multiply') { if (a <= 0.002) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a); ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function flash(ctx, a, c = '#fff0c8') { grade(ctx, c, a, 'screen'); }

// glow sprites
const GLOWS = {};
function glowSprite(color, falloff = 2.2) {
    const key = color + falloff; if (GLOWS[key]) return GLOWS[key];
    const s = 256, c = mkCanvas(s, s), x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2), rgb = hex2rgb(color);
    for (let i = 0; i <= 12; i++) { const u = i / 12; g.addColorStop(u, `rgba(${rgb},${Math.pow(1 - u, falloff)})`); }
    x.fillStyle = g; x.fillRect(0, 0, s, s); return GLOWS[key] = c;
}
function glow(ctx, x, y, r, color, a = 1, mode = 'lighter', falloff) {
    if (a <= 0.002 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a);
    ctx.drawImage(glowSprite(color, falloff), x - r, y - r, r * 2, r * 2); ctx.restore();
}
// soft blur of a drawing (depth of field): draw at low res once, upscale
function soft(ctx, key, k, fn) {
    const sc = 1 / k, w = Math.ceil(W * sc), h = Math.ceil(H * sc);
    const c = pooled('soft' + key + w, w, h), x = c.getContext('2d'); x.scale(sc, sc); fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, W, H); ctx.restore();
}

// ---------------------------------------------------------------- camera
// cam {x,y,z,r}: world point (W/2+x, H/2+y) appears at screen centre, zoom z, roll r. depth = parallax factor.
function layer(ctx, cam, depth, fn) {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate((cam.r || 0)); const z = 1 + (cam.z - 1) * depth;
    ctx.scale(z, z); ctx.translate(-W / 2 - (cam.x || 0) * depth, -H / 2 - (cam.y || 0) * depth); fn(); ctx.restore();
}
function camAt(tl, keys) {           // keys: [[t, {x,y,z,r}, ease?], ...]
    const get = (A, k) => A[k] ?? (k === 'z' ? 1 : 0);
    if (tl <= keys[0][0]) return { x: get(keys[0][1], 'x'), y: get(keys[0][1], 'y'), z: get(keys[0][1], 'z'), r: get(keys[0][1], 'r') };
    for (let i = 0; i < keys.length - 1; i++) {
        const [ta, A] = keys[i], [tb, Bk, e] = keys[i + 1];
        if (tl <= tb) { const u = (e || (v => easeInOut(v, 2)))((tl - ta) / (tb - ta)); const o = {}; for (const k of ['x', 'y', 'z', 'r']) o[k] = lerp(get(A, k), get(Bk, k), u); return o; }
    }
    const L = keys[keys.length - 1][1]; return { x: get(L, 'x'), y: get(L, 'y'), z: get(L, 'z'), r: get(L, 'r') };
}
// camera with handheld drift + kick bounce + impact punch
function cam(keys, tl, t, o = {}) {
    const c = camAt(tl, keys), hh = o.hand ?? 5;
    const k = kick(t, 0.08) * (o.kick ?? 0.006), imp = (hit('cannon', t, 0.3) + hit('crash', t, 0.25) * 0.5) * (o.punch ?? 0.035);
    return { x: c.x + fbm(t * 0.9, o.seed ?? 3) * hh, y: c.y + fbm(t * 0.8, (o.seed ?? 3) + 9) * hh + hit('cannon', t, 0.15) * (o.jolt ?? 6), z: c.z * (1 + k + imp), r: (c.r || 0) + fbm(t * 0.6, (o.seed ?? 3) + 17) * 0.004 * (hh / 5) };
}

// ---------------------------------------------------------------- post: grade, vignette, grain, paper texture
let VIGNETTE = null, GRAIN = [], PAPER = null;
function initPost() {
    VIGNETTE = mkCanvas(W, H); const v = VIGNETTE.getContext('2d');
    v.fillStyle = rg(v, W / 2, H * 0.47, H * 0.2, H * 0.74, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(10,6,0,0.28)'], [1, 'rgba(4,2,0,0.9)']]); v.fillRect(0, 0, W, H);
    for (let k = 0; k < 6; k++) {
        const c = mkCanvas(540, 540), x = c.getContext('2d'), id = x.createImageData(540, 540), r = rngFrom(1000 + k);
        for (let i = 0; i < id.data.length; i += 4) { const n = 128 + (r() + r() + r() - 1.5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
        x.putImageData(id, 0, 0); GRAIN.push(c);
    }
    PAPER = mkCanvas(540, 960); const p = PAPER.getContext('2d'), r = rngFrom(77); p.fillStyle = '#808080'; p.fillRect(0, 0, 540, 960);
    for (let i = 0; i < 2600; i++) { const g = 110 + r() * 40; p.fillStyle = `rgba(${g},${g},${g},${0.15 + r() * 0.2})`; ellipse(p, r() * 540, r() * 960, 2 + r() * 14, 1 + r() * 5, r() * 3); p.fill(); }
    for (let i = 0; i < 140; i++) { p.strokeStyle = `rgba(90,90,90,${0.1 + r() * 0.15})`; p.lineWidth = 0.6; p.beginPath(); const x0 = r() * 540, y0 = r() * 960; p.moveTo(x0, y0); p.lineTo(x0 + (r() - .5) * 60, y0 + (r() - .5) * 60); p.stroke(); }
}
function post(ctx, t, o = {}) {
    const y = o.yel ?? YEL(t);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    // sickly yellow-green grade grows with the disease
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 1;
    ctx.fillStyle = col(mix('#8a6a2a', '#b8b020', y), 0.18 + 0.32 * y); ctx.fillRect(0, 0, W, H);
    if (o.grade) { ctx.fillStyle = o.grade; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.25 * y; ctx.fillStyle = '#e6d070'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = o.vig ?? 0.85; ctx.drawImage(VIGNETTE, 0, 0);
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = o.paper ?? 0.22; ctx.drawImage(PAPER, 0, 0, W, H);
    const f = Math.floor(t * FPS), g = GRAIN[f % GRAIN.length];
    ctx.globalAlpha = o.grain ?? 0.07; const ox = Math.floor(hash(f) * 540), oy = Math.floor(hash(f + 3) * 540);
    for (let yy = -oy; yy < H; yy += 540) for (let xx = -ox; xx < W; xx += 540) ctx.drawImage(g, xx, yy);
    ctx.restore();
}
