// ============================================================================
// THE VAMPIRE EPIDEMIC — 1732 · core: math, RNG, music sync, sprites, post, text (shared engine)
// ============================================================================
'use strict';
const W = 1080, H = 1920, FPS = 60;

// ---------------------------------------------------------------- math
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const smoother = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = (t, p = 3) => 1 - Math.pow(1 - clamp(t), p);
const easeIn = (t, p = 3) => Math.pow(clamp(t), p);
const easeInOut = (t, p = 3) => { t = clamp(t); return t < .5 ? Math.pow(2 * t, p) / 2 : 1 - Math.pow(2 - 2 * t, p) / 2; };
const backOut = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const elastic = t => { t = clamp(t); return t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * 2.094) + 1; };
const TAU = Math.PI * 2;
const span = (t, a, b) => clamp((t - a) / (b - a));         // 0..1 over [a,b]

// deterministic hash / noise
function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
function rngFrom(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.13), hash(i + 1 + seed * 57.13), u) * 2 - 1; }
function fbm(x, seed = 0) { return noise1(x, seed) * .6 + noise1(x * 2.13, seed + 3) * .28 + noise1(x * 4.7, seed + 7) * .12; }

// ---------------------------------------------------------------- music sync
let MUSIC = null;
function lastEvent(list, t) {          // binary search: most recent event time <= t
    let lo = 0, hi = list.length - 1, r = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t + 1e-6) { r = m; lo = m + 1; } else hi = m - 1; }
    return r < 0 ? -1e9 : list[r];
}
function pulse(list, t, decay = 0.12) { const e = lastEvent(list, t); const d = t - e; return d < 0 ? 0 : Math.exp(-d / decay); }
function pulseAt(times, t, decay = 0.12) { let p = 0; for (const e of times) { const d = t - e; if (d >= 0) p = Math.max(p, Math.exp(-d / decay)); } return p; }

// ---------------------------------------------------------------- canvas helpers
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const POOL = {};
function pooled(key, w, h) {
    let c = POOL[key];
    if (!c || c.width < w || c.height < h) { c = POOL[key] = mkCanvas(Math.max(w, c ? c.width : 0), Math.max(h, c ? c.height : 0)); }
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
    x.clearRect(0, 0, c.width, c.height);
    return c;
}
function rgba(c, a) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(c1, c2, t) { const a = typeof c1 === 'string' ? hex2rgb(c1) : c1, b = typeof c2 === 'string' ? hex2rgb(c2) : c2; return [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], t))); }
function col(c, a = 1) { const v = typeof c === 'string' ? hex2rgb(c) : c; return rgba(v, a); }

// soft radial glow sprite cache
const GLOWS = {};
function glowSprite(color, size = 256, falloff = 2.2) {
    const key = color + size + falloff;
    if (GLOWS[key]) return GLOWS[key];
    const c = mkCanvas(size, size), x = c.getContext('2d');
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    const rgb = hex2rgb(color);
    for (let i = 0; i <= 12; i++) { const s = i / 12; g.addColorStop(s, rgba(rgb, Math.pow(1 - s, falloff))); }
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    return GLOWS[key] = c;
}
function glow(ctx, x, y, r, color, a = 1, mode = 'lighter') {
    if (a <= 0.002 || r <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a);
    ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2); ctx.restore();
}
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); }

// fog / cloud puff sprite
let FOG = null;
function fogSprite() {
    if (FOG) return FOG;
    const s = 512, c = mkCanvas(s, s), x = c.getContext('2d'); const r = rngFrom(99);
    for (let i = 0; i < 26; i++) {
        const px = s / 2 + (r() - .5) * s * .5, py = s / 2 + (r() - .5) * s * .22, rr = s * (.12 + r() * .2);
        const g = x.createRadialGradient(px, py, 0, px, py, rr);
        g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.fillRect(0, 0, s, s);
    }
    return FOG = c;
}
function fogLayer(ctx, t, y, h, color, alpha, speed = 20, seed = 1, scale = 1) {
    const sp = fogSprite();
    ctx.save(); ctx.globalAlpha = alpha;
    // tint via offscreen
    const tc = pooled('fogtint' + color, sp.width, sp.height), tx = tc.getContext('2d');
    tx.drawImage(sp, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = color; tx.fillRect(0, 0, sp.width, sp.height);
    const r = rngFrom(seed);
    for (let i = 0; i < 7; i++) {
        const w = 900 * scale * (0.8 + r() * .6), hh = h * (0.8 + r() * .5);
        let x = ((r() * 2000 + t * speed * (0.6 + r() * .8)) % 2200) - 600;
        ctx.drawImage(tc, 0, 0, sp.width, sp.height, x, y + (r() - .5) * h * .6 - hh / 2, w, hh);
    }
    ctx.restore();
}

// ---------------------------------------------------------------- camera
// cam: {x,y,z,r}: world point (x,y) appears at screen centre, zoom z, roll r.
function applyCam(ctx, cam, depth = 1) {
    const z = 1 + (cam.z - 1) * depth;
    ctx.translate(W / 2, H / 2);
    ctx.rotate((cam.r || 0) * depth);
    ctx.scale(z, z);
    ctx.translate(-W / 2 - (cam.x || 0) * depth, -H / 2 - (cam.y || 0) * depth);
}
function withCam(ctx, cam, depth, fn) { ctx.save(); applyCam(ctx, cam, depth); fn(); ctx.restore(); }
function shake(t, amt, seed = 0, freq = 9) { return { x: fbm(t * freq, seed) * amt, y: fbm(t * freq, seed + 11) * amt, r: fbm(t * freq * .7, seed + 23) * amt * 0.0006 }; }

// ---------------------------------------------------------------- post
let VIGNETTE = null, GRAIN = [];
function initPost() {
    VIGNETTE = mkCanvas(W, H); const v = VIGNETTE.getContext('2d');
    const g = v.createRadialGradient(W / 2, H * 0.46, H * 0.18, W / 2, H * 0.5, H * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(4,3,8,0.25)'); g.addColorStop(1, 'rgba(2,1,4,0.86)');
    v.fillStyle = g; v.fillRect(0, 0, W, H);
    for (let k = 0; k < 6; k++) {
        const c = mkCanvas(540, 540), x = c.getContext('2d'), id = x.createImageData(540, 540), r = rngFrom(1000 + k);
        for (let i = 0; i < id.data.length; i += 4) { const n = 128 + (r() + r() + r() - 1.5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
        x.putImageData(id, 0, 0); GRAIN.push(c);
    }
}
function post(ctx, t, opt = {}) {
    // grade: lift shadows to deep blue, warm highlights handled by scenes
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = opt.grade || 'rgba(40,60,110,0.22)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = opt.vig ?? 1; ctx.drawImage(VIGNETTE, 0, 0);
    // grain
    const g = GRAIN[Math.floor(t * FPS) % GRAIN.length];
    ctx.globalAlpha = opt.grain ?? 0.075; ctx.globalCompositeOperation = 'overlay';
    const ox = Math.floor(hash(Math.floor(t * FPS)) * 540), oy = Math.floor(hash(Math.floor(t * FPS) + 3) * 540);
    for (let y = -oy; y < H; y += 540) for (let x = -ox; x < W; x += 540) ctx.drawImage(g, x, y);
    ctx.restore();
}

// directional smear for whip transitions: draw src several times offset
function smear(dst, src, dx, dy, n = 8) {
    dst.save(); dst.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const f = (i / (n - 1) - .5); dst.globalAlpha = 1 / (i + 1) * 1.0; dst.drawImage(src, dx * f, dy * f); }
    dst.restore();
}

// ---------------------------------------------------------------- text
const FONT_CAP = '"Cormorant Garamond"', FONT_TITLE = '"Cinzel"';
function spacedText(ctx, str, x, y, spacing) {   // centred, manual letter spacing
    const chars = [...str]; let wsum = 0; const ws = chars.map(c => { const w = ctx.measureText(c).width; wsum += w; return w; });
    wsum += spacing * (chars.length - 1); let cx = x - wsum / 2;
    chars.forEach((c, i) => { ctx.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + spacing; });
    return wsum;
}
// caption: words revealed one by one, each word rises & sharpens. hl = set of highlighted words
function caption(ctx, t, c) {
    const { t0, t1, lines, y = 1470, size = 70, hl = [] } = c;
    if (t < t0 - 0.05 || t > t1 + 0.6) return;
    const out = easeIn(span(t, t1, t1 + (c.fo ?? 0.45)), 2);   // c.fo: a short fade-out for a line that must be gone by a cut
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lh = size * 1.16;
    const allWords = []; lines.forEach((ln, li) => ln.split(' ').forEach(w => allWords.push({ w, li })));
    const per = c.per ?? 0.085;
    // readability backing: soft dark band
    const bandA = 0.55 * smooth(span(t, t0 - .05, t0 + .25)) * (1 - out);
    const by = y + (lines.length - 1) * lh / 2;
    const bg = ctx.createRadialGradient(W / 2, by, 10, W / 2, by, 560);
    bg.addColorStop(0, `rgba(5,3,8,${bandA * 0.85})`); bg.addColorStop(0.6, `rgba(5,3,8,${bandA * 0.45})`); bg.addColorStop(1, 'rgba(5,3,8,0)');
    ctx.save(); ctx.translate(0, by); ctx.scale(1, 0.34); ctx.fillStyle = bg; ctx.fillRect(0, -560, W, 1120); ctx.restore();
    ctx.font = `600 ${size}px ${FONT_CAP}`;
    let k = 0;
    lines.forEach((ln, li) => {
        const words = ln.split(' ');
        const sp = ctx.measureText(' ').width;
        const widths = words.map(w => ctx.measureText(w).width);
        const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
        let x = W / 2 - total / 2;
        words.forEach((w, wi) => {
            const ts = t0 + k * per; k++;
            const a = smooth(span(t, ts, ts + 0.22)) * (1 - out);
            const rise = (1 - easeOut(span(t, ts, ts + 0.35))) * 26 - out * 18;
            const isHl = hl.some(h => w.replace(/[.,…?!]/g, '').toLowerCase() === h.toLowerCase());
            const cx = x + widths[wi] / 2, cy = y + li * lh + rise;
            if (a > 0.003) {
                ctx.globalAlpha = a;
                ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18;
                ctx.fillStyle = isHl ? '#e9b765' : '#f3eadb';
                ctx.fillText(w, cx, cy);
                ctx.shadowBlur = 0;
                if (isHl) glow(ctx, cx, cy, widths[wi] * 0.9, '#c8893a', a * 0.22);
            }
            x += widths[wi] + sp;
        });
    });
    ctx.restore();
}

// ---------------------------------------------------------------- shared
const PAL = { gold: '#e3b25c', ivory: '#ece3d0' };
function ik(sx, sy, hx, hy, l1, l2, bendSign) {
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy);
    const maxd = l1 + l2 - 0.01; if (d > maxd) { hx = sx + dx / d * maxd; hy = sy + dy / d * maxd; dx = hx - sx; dy = hy - sy; d = maxd; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const ang = Math.atan2(dy, dx) + a * bendSign;
    return [sx + Math.cos(ang) * l1, sy + Math.sin(ang) * l1, hx, hy];
}
