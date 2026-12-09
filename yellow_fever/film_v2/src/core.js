// ============================================================================
// YELLOW FEVER V2 · core: math, RNG, noise, music clock, canvas pools, textures, camera.
// Every frame is a pure function of t (parallel segment rendering).
// ============================================================================
'use strict';
const W = 1080, H = 1920, FPS = 60, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const span = (t, a, b) => clamp((t - a) / (b - a));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const smoother = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = (t, p = 3) => 1 - Math.pow(1 - clamp(t), p);
const easeIn = (t, p = 3) => Math.pow(clamp(t), p);
const easeInOut = (t, p = 3) => { t = clamp(t); return t < .5 ? Math.pow(2 * t, p) / 2 : 1 - Math.pow(2 - 2 * t, p) / 2; };
const backOut = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const elastic = t => { t = clamp(t); return t === 0 || t === 1 ? t : Math.pow(2, -9 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1; };
function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
function hash2(x, y) { return hash(x * 157.31 + y * 913.97); }
function rngFrom(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.13), hash(i + 1 + seed * 57.13), u) * 2 - 1; }
function fbm(x, seed = 0) { return noise1(x, seed) * .6 + noise1(x * 2.13, seed + 3) * .28 + noise1(x * 4.7, seed + 7) * .12; }
function noise2(x, y, seed = 0) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), s = seed * 31.7;
    const a = hash2(i + s, j), b = hash2(i + 1 + s, j), c = hash2(i + s, j + 1), d = hash2(i + 1 + s, j + 1);
    return lerp(lerp(a, b, u), lerp(c, d, u), v) * 2 - 1;
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];

// ---------------------------------------------------------------- music clock (BM from beat_map.js)
const BEAT = BM.beat, BAR = BM.bar, S16 = BM.s16;
function lastIn(list, t) { let lo = 0, hi = list.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t + 1e-6) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
function since(name, t) { const L = BM.ev[name] || name; const i = lastIn(L, t); return i < 0 ? 1e9 : t - L[i]; }
function nextOf(name, t) { const L = BM.ev[name] || name; const i = lastIn(L, t); return i + 1 < L.length ? L[i + 1] : 1e9; }
function hit(name, t, decay = 0.12) { const d = since(name, t); return d > 50 ? 0 : Math.exp(-d / decay); }
// a hit with an anticipation dip before it (anticipation → hit → follow-through)
function hitA(name, t, decay = 0.14, pre = 0.08) { const n = nextOf(name, t) - t; const a = n < pre ? -0.35 * Math.sin(Math.PI * (1 - n / pre)) : 0; return hit(name, t, decay) + a; }
function hitAt(times, t, decay = 0.12) { let p = 0; for (const e of times) { const d = t - e; if (d >= 0 && d < 8) p = Math.max(p, Math.exp(-d / decay)); } return p; }
function envAt(key, t) { const e = BM.env[key]; if (!e) return 0; const f = t * FPS, i = Math.floor(f), u = f - i; return lerp(e[clamp(i, 0, e.length - 1)] || 0, e[clamp(i + 1, 0, e.length - 1)] || 0, u); }
const kick = (t, d = 0.09) => hit('kick', t, d);
const clap = (t, d = 0.1) => hit('clap', t, d);
const beatPh = t => (((t / BEAT) % 1) + 1) % 1;
// step counter on an event list (for walks: one footfall per kick)
function stepIdx(name, t) { return lastIn(BM.ev[name] || name, t); }

// ---------------------------------------------------------------- canvas helpers
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
const POOL = {};
function pooled(key, w = W, h = H) {
    let c = POOL[key]; if (!c || c.width !== Math.round(w) || c.height !== Math.round(h)) c = POOL[key] = mkCanvas(w, h);
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.shadowBlur = 0; x.shadowColor = 'transparent'; x.clearRect(0, 0, c.width, c.height); return c;
}
const CACHE = {};
function cached(key, w, h, fn) { if (CACHE[key]) return CACHE[key]; const c = mkCanvas(w, h); fn(c.getContext('2d'), c.width, c.height); return CACHE[key] = c; }
function hex2rgb(h) { if (Array.isArray(h)) return h; const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(c1, c2, t) { const a = hex2rgb(c1), b = hex2rgb(c2); return [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], clamp(t)))); }
function col(c, a = 1) { const v = hex2rgb(c); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; }
function mixc(c1, c2, t, a = 1) { return col(mix(c1, c2, t), a); }
function shade(c, k) { return k >= 0 ? mix(c, '#ffffff', k) : mix(c, '#000000', -k); }
// a darker, more saturated version of a colour (illustrator shadow: hue shifts toward the shadow colour)
function shadowOf(c, k = 0.45, toward = '#2a1a3a') { return mix(mix(c, toward, k * 0.55), '#000000', k * 0.45); }
function lightOf(c, k = 0.3, toward = '#fff2d0') { return mix(c, toward, k); }
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, Math.abs(rx)), Math.max(.1, Math.abs(ry)), rot, 0, TAU); }
function lg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [s, c] of stops) g.addColorStop(clamp(s), c); return g; }
function rg(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, Math.max(0, r0), x, y, Math.max(.1, r1)); for (const [s, c] of stops) g.addColorStop(clamp(s), c); return g; }
function poly(ctx, pts, close = true, begin = true) { if (begin) ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
// smooth closed curve through points (Catmull-Rom → Bezier)
function smoothPath(ctx, pts, closed = true, tension = 0.5, begin = true) {
    const n = pts.length; if (n < 2) return; if (begin) ctx.beginPath();
    const P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    ctx.moveTo(pts[0][0], pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
        const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), k = tension / 3;
        ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fillAll(ctx, c) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
function overlay(ctx, color, a, mode = 'multiply') { if (a <= 0.002) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a); ctx.fillStyle = color; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }

// ---------------------------------------------------------------- textures (made once at ready)
const TEX = {};
function valueNoiseCanvas(w, h, cell, seed, smoothing = true) {
    // random small image upscaled with bilinear smoothing = cheap value noise
    const sw = Math.ceil(w / cell) + 2, sh = Math.ceil(h / cell) + 2, s = mkCanvas(sw, sh), sx = s.getContext('2d'), id = sx.createImageData(sw, sh), r = rngFrom(seed);
    for (let i = 0; i < sw * sh; i++) { const v = r() * 255; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    sx.putImageData(id, 0, 0);
    const c = mkCanvas(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = smoothing; x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, sw * cell, sh * cell); return c;
}
function fbmCanvas(w, h, base, oct, seed, gain = 0.5) {
    const c = mkCanvas(w, h), x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    let a = 0.5, cell = base;
    for (let o = 0; o < oct; o++) { x.globalAlpha = a; x.globalCompositeOperation = 'overlay'; x.drawImage(valueNoiseCanvas(w, h, Math.max(1, cell), seed + o * 17), 0, 0); a *= gain + 0.2; cell /= 2; }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return c;
}
function makeTextures() {
    // grain tiles (rotated each frame)
    for (let k = 0; k < 4; k++) {
        const s = 512, c = mkCanvas(s, s), x = c.getContext('2d'), id = x.createImageData(s, s), r = rngFrom(900 + k);
        for (let i = 0; i < s * s; i++) { const v = 128 + (r() + r() + r() - 1.5) * 70; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
        x.putImageData(id, 0, 0); TEX['grain' + k] = c;
    }
    // paper: fibres + low-frequency mottling (the "gouache on paper" feel that unifies characters and sets)
    TEX.mottle = fbmCanvas(1080, 1920, 260, 5, 31, 0.55);
    {
        const s = 1024, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(77);
        x.fillStyle = '#808080'; x.fillRect(0, 0, s, s);
        for (let i = 0; i < 2600; i++) {
            const px = r() * s, py = r() * s, a = r() * TAU, l = 6 + r() * 26;
            x.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.07})` : `rgba(0,0,0,${0.04 + r() * 0.06})`; x.lineWidth = 0.6 + r() * 0.9;
            x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 0.4) * l * 0.5, py + Math.sin(a + 0.4) * l * 0.5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
        }
        x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.5; x.drawImage(valueNoiseCanvas(s, s, 3, 78), 0, 0);
        TEX.paper = c;
    }
    // brush texture: dry-brush streaks for costume and skin fills (applied source-atop in overlay mode)
    {
        const s = 512, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(55);
        x.fillStyle = '#808080'; x.fillRect(0, 0, s, s);
        for (let i = 0; i < 900; i++) {
            const px = r() * s, py = r() * s, a = -0.6 + r() * 0.5, l = 20 + r() * 70, w = 3 + r() * 10;
            x.save(); x.translate(px, py); x.rotate(a);
            x.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.03 + r() * 0.05})` : `rgba(0,0,0,${0.03 + r() * 0.05})`;
            for (const ox of [-s, 0, s]) { x.beginPath(); x.ellipse(ox * 0, 0, l, w, 0, 0, TAU); x.fill(); }
            x.restore();
        }
        // wrap edges by tiling a copy
        const c2 = mkCanvas(s, s), x2 = c2.getContext('2d');
        for (const ox of [-s / 2, s / 2]) for (const oy of [-s / 2, s / 2]) x2.drawImage(c, ox, oy);
        x2.globalAlpha = 0.5; x2.drawImage(c, 0, 0); TEX.brush = c2;
    }
    // canvas weave (very fine, for the paint feel)
    {
        const s = 256, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(12);
        x.fillStyle = '#808080'; x.fillRect(0, 0, s, s);
        for (let y = 0; y < s; y += 3) { x.fillStyle = `rgba(0,0,0,${0.035 + r() * 0.03})`; x.fillRect(0, y, s, 1); }
        for (let xx = 0; xx < s; xx += 3) { x.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.03})`; x.fillRect(xx, 0, 1, s); }
        TEX.weave = c;
    }
}
const PATS = {};
function pat(ctx, name) { const k = name; if (!PATS[k]) PATS[k] = ctx.createPattern(TEX[name], 'repeat'); return PATS[k]; }
// ---------------------------------------------------------------- glow sprites
const GLOWS = {};
function glowSprite(color, falloff = 2.2) {
    const key = color + falloff; if (GLOWS[key]) return GLOWS[key];
    const s = 256, c = mkCanvas(s, s), x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2), rgb = hex2rgb(color);
    for (let i = 0; i <= 16; i++) { const u = i / 16; g.addColorStop(u, `rgba(${rgb},${Math.pow(1 - u, falloff)})`); }
    x.fillStyle = g; x.fillRect(0, 0, s, s); return GLOWS[key] = c;
}
function glow(ctx, x, y, r, color, a = 1, mode = 'lighter', falloff = 2.2) {
    if (a <= 0.003 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a); ctx.drawImage(glowSprite(color, falloff), x - r, y - r, r * 2, r * 2); ctx.restore();
}
function soft(ctx, x, y, rx, ry, color, a = 1, mode = 'source-over') {
    if (a <= 0.003) return; ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a); ctx.drawImage(glowSprite(color, 1.6), x - rx, y - ry, rx * 2, ry * 2); ctx.restore();
}

// ---------------------------------------------------------------- camera
// keys: [[t, {x, y, z, r}], ...]  x,y = world point at screen centre; z = zoom; r = roll
function camAt(keys, t, ease = easeInOut) {
    if (t <= keys[0][0]) return Object.assign({ x: W / 2, y: H / 2, z: 1, r: 0 }, keys[0][1]);
    for (let i = 0; i < keys.length - 1; i++) {
        const [t0, a] = keys[i], [t1, b] = keys[i + 1];
        if (t <= t1) {
            const e = keys[i + 1][2] || ease, u = e(span(t, t0, t1));
            const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerp(a[k] ?? b[k], b[k] ?? a[k], u);
            return Object.assign({ x: W / 2, y: H / 2, z: 1, r: 0 }, o);
        }
    }
    return Object.assign({ x: W / 2, y: H / 2, z: 1, r: 0 }, keys[keys.length - 1][1]);
}
// a camera with handheld drift, kick bounce and impact punch
function cam(keys, tl, t, o = {}) {
    const c = camAt(keys, tl, o.ease);
    const hh = o.hand ?? 1;
    c.x += fbm(t * 0.35, 3) * 7 * hh; c.y += fbm(t * 0.3, 5) * 6 * hh; c.r += fbm(t * 0.22, 9) * 0.004 * hh;
    if (o.bounce) c.z *= 1 + o.bounce * kick(t, 0.11);
    if (o.punch) { const p = o.punch(t); c.z *= 1 + 0.05 * p; c.y += 8 * p; }
    return c;
}
// apply camera with a parallax depth (depth 1 = focal plane, <1 farther, >1 nearer)
function layer(ctx, c, depth, fn) {
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.rotate(c.r * depth); const z = 1 + (c.z - 1) * depth; ctx.scale(z, z);
    ctx.translate(-(W / 2 + (c.x - W / 2) * depth), -(H / 2 + (c.y - H / 2) * depth));
    fn(ctx); ctx.restore();
}
