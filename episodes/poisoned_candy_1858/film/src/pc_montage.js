// ============================================================================
// THE POISONED CANDY · painter C · the selling montage (S1..S5, 11.0294 .. 14.1176). Every global starts with mt / MT.
//   S1 scoop bites the heap (lifts heaped on the clap, frame 688)   S2 sweets tumble into a paper cone (clack on 741)
//   S3 three coppers ring down on the counter (768, 775, 781)       S4 the cone passes from his hand to hers (794)
//   S5 two children get their sweets (one is pressed into a palm, frame 834)
// All motion is a pure function of t: paths are keys, falling things are tiny deterministic simulations made once.
// ============================================================================
'use strict';
const MTG = 16000;                                                   // gravity, px/s² (close-up scale)
const MT = { c: {}, sims: {} };
const mtCache = (key, w, h, paint) => MT.c[key] || (MT.c[key] = (() => { const c = mkCanvas(w, h); paint(c.getContext('2d'), c); return c; })());
const mtBlur = (src, r, pad = 0) => { const c = mkCanvas(src.width, src.height), x = c.getContext('2d'); if (pad) x.drawImage(src, -r * 2, -r * 2, src.width + r * 4, src.height + r * 4); x.filter = `blur(${r}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; return c; };
const mtSoft = (key, w, h, r, paint, pad) => MT.c[key] || (MT.c[key] = (() => { const c = mkCanvas(w, h); paint(c.getContext('2d')); return mtBlur(c, r, pad); })());
const mtDir = a => [Math.cos(a), Math.sin(a)];
const mtD = Math.PI / 180;
// a rounded boiled sweet in three layers: the sugar side (fixed), the swirl on the domed top (turns), the dome's shade and gloss (fixed to the lantern)
function mtSweetParts() {
    if (MT.sw) return MT.sw;
    const E = (x, cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
    const base = mkCanvas(160, 160), b = base.getContext('2d');
    const side = () => { b.beginPath(); b.ellipse(80, 74, 62, 52, 0, Math.PI, TAU); b.lineTo(142, 90); b.ellipse(80, 90, 62, 50, 0, 0, Math.PI); b.closePath(); };
    side(); b.fillStyle = lg(b, 18, 0, 142, 0, [[0, '#7a5c4a'], [0.28, '#d8c4a0'], [0.55, '#f0e0bc'], [0.82, '#b89a74'], [1, '#5c4036']]); b.fill();
    b.save(); side(); b.clip(); b.fillStyle = '#2a1618'; for (let i = 0; i < 6; i++) { const x0 = 26 + i * 22; b.beginPath(); b.moveTo(x0, 70); b.quadraticCurveTo(x0 + 10, 110, x0 + 2, 146); b.lineTo(x0 + 9, 146); b.quadraticCurveTo(x0 + 20, 108, x0 + 9, 70); b.closePath(); b.fill(); }
    b.fillStyle = lg(b, 0, 86, 0, 142, [[0, 'rgba(36,10,22,0)'], [1, 'rgba(36,10,22,0.72)']]); b.fillRect(0, 60, 160, 100); b.fillStyle = 'rgba(255,168,90,0.40)'; E(b, 112, 128, 30, 9); b.fill(); b.restore(); side(); ink(b, 4.6);
    const swirl = mkCanvas(128, 128), w = swirl.getContext('2d'); w.translate(64, 64); pcSwirl(w, 60, 0, ['#f6ead0', '#1c1014'], 6);
    const gloss = mkCanvas(160, 160), g = gloss.getContext('2d');
    g.save(); E(g, 80, 73, 61.5, 50.5); g.clip(); g.fillStyle = rg(g, 58, 50, 4, 92, [[0, 'rgba(255,244,214,0.42)'], [0.34, 'rgba(255,232,190,0.04)'], [0.68, 'rgba(60,18,30,0.26)'], [1, 'rgba(22,6,20,0.74)']]); g.fillRect(0, 0, 160, 160);
    g.fillStyle = 'rgba(255,170,90,0.30)'; E(g, 104, 104, 40, 15); g.fill(); g.restore();
    E(g, 80, 73, 61.5, 50.5); ink(g, 3.2);
    g.lineCap = 'round'; g.strokeStyle = 'rgba(255,253,244,0.92)'; g.lineWidth = 8; g.beginPath(); g.ellipse(80, 73, 46, 36, 0, Math.PI * 1.10, Math.PI * 1.42); g.stroke(); g.lineWidth = 5; g.beginPath(); g.ellipse(80, 73, 46, 36, 0, Math.PI * 1.50, Math.PI * 1.57); g.stroke(); g.fillStyle = 'rgba(255,255,250,0.95)'; E(g, 62, 52, 6, 4.4); g.fill();
    return (MT.sw = { base, swirl, gloss });
}
// (x, y) the middle of the sweet, r its half width; rot turns the swirl (and rocks the sweet a little); sq squashes it while it tumbles
const mtCandy = (ctx, x, y, r, i, rot = 0, sq = 1, ang = 0) => {
    const S = mtSweetParts(), k = r / 62, lean = 0.22 * Math.sin(rot * 1.3 + i);
    ctx.save(); ctx.translate(x, y); if (sq !== 1) { ctx.rotate(ang); ctx.scale(1, sq); ctx.rotate(-ang); } ctx.rotate(lean); ctx.scale(k, k);
    ctx.drawImage(S.base, -80, -82); ctx.save(); ctx.translate(0, -9); ctx.scale(1, 0.82); ctx.rotate(rot + i * 0.52); ctx.drawImage(S.swirl, -61, -61, 122, 122); ctx.restore(); ctx.drawImage(S.gloss, -80, -82);
    ctx.restore();
};
const mtShade = (ctx, x, y, rx, ry, a) => { ctx.fillStyle = rg(ctx, x, y, 0, rx, [[0, `rgba(16,6,8,${a})`], [0.6, `rgba(16,6,8,${a * 0.6})`], [1, 'rgba(16,6,8,0)']]); ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore(); };

// the face rig blurs its soft shadows: on a canvas only as large as the head that costs a fifth of what it costs on the frame
function mtLocal(ctx, key, x, y, w, h, fn) {
    const m = ctx.getTransform(), X = Math.floor(m.a * x + m.e), Y = Math.floor(m.d * y + m.f), Wd = Math.ceil(m.a * w) + 2, Hd = Math.ceil(m.d * h) + 2, c = pooled(key, Wd, Hd), k = c.getContext('2d');
    k.save(); k.setTransform(m.a, 0, 0, m.d, m.e - X, m.f - Y); fn(k); k.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, X, Y); ctx.restore();
}
const mtKidHead = (ctx, id, x, y, s, face, Lt, t, o) => mtLocal(ctx, 'mtH' + id + (o.only || 'f'), x - 320 * s, y - 440 * s, 640 * s, 960 * s, k => dsHead(k, id, x, y, s, face, Lt, t, o));

// a near soft layer that drifts: painted with a margin of 120 px all round so that no edge ever shows
const mtNear = (ctx, key, r, dx, dy, paint) => ctx.drawImage(mtSoft(key, W + 240, H + 240, r, x => { x.translate(120, 120); paint(x); }), dx - 120, dy - 120);

// litLayer composites at identity: carry the shot's own camera into it
const mtLit = (ctx, draw, L) => { const m = ctx.getTransform(); litLayer(ctx, a => { a.setTransform(m); draw(a); }, L); };

// ---------------------------------------------------------------- the world behind: painter A's market, blurred, with soft walkers
function mtFallbackPlate() {
    return mtCache('fallback', W, H, x => {
        x.fillStyle = lg(x, 0, 0, 0, 1100, [[0, '#18204a'], [0.6, '#4a3456'], [1, '#b06a48']]); x.fillRect(0, 0, W, H); const r = rngFrom(404);
        for (let i = 0; i < 9; i++) { const bx = i * 130 - 40, top = 260 + r() * 330; x.fillStyle = cm('#5a2e28', '#2a1a2c', r() * 0.7); x.fillRect(bx, top, 134, 1100 - top); x.fillStyle = '#1c1430'; poly(x, [[bx - 8, top], [bx + 67, top - 70], [bx + 142, top]]); x.fill(); x.fillStyle = '#4a241e'; x.fillRect(bx + 20, top - 110, 26, 80);
            for (let j = top + 40; j < 860; j += 110) for (const k of [22, 80]) { x.fillStyle = r() < 0.55 ? '#ffc870' : '#1a1834'; x.fillRect(bx + k, j, 32, 62); } }
        for (let i = 0; i < 5; i++) { const sx = i * 250 - 60; for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? '#e8d6b4' : '#7a2230'; poly(x, [[sx + k * 36 + 14, 760], [sx + k * 36 + 50, 760], [sx + k * 40 + 40, 850], [sx + k * 40, 850]]); x.fill(); } x.fillStyle = '#6a3e24'; x.fillRect(sx, 980, 240, 130); glow(x, sx + 120, 900, 150, '#ffb454', 0.6); }
        x.fillStyle = lg(x, 0, 1060, 0, H, [[0, '#4a4050'], [1, '#141224']]); x.fillRect(0, 1060, W, H - 1060);
    });
}
function mtPlate(blur) { return MT.c['plate' + blur] || (MT.c['plate' + blur] = mtBlur(typeof pcMarketPlate === 'function' ? pcMarketPlate() : mtFallbackPlate(), blur, 1)); }
// plate drawn with its point (px, py) on screen (sx, sy) at scale k; walkers on the same ground, soft by low resolution
function mtBg(ctx, t, o) {
    const k = o.k, ox = o.sx - o.px * k + (o.drift || 0) * (t - o.t0), oy = o.sy - o.py * k;
    ctx.fillStyle = '#141026'; ctx.fillRect(0, 0, W, H); ctx.drawImage(mtPlate(o.blur ?? 7), ox, oy, W * k, H * k);
    if (typeof pcMarketFolk === 'function' && o.folk !== false) { const Q = 0.22, c = pooled('mtFolk', Math.ceil(W * Q), Math.ceil(H * Q)), x = c.getContext('2d'); x.save(); x.scale(Q, Q); pcMarketFolk(x, t + (o.ft || 0), { y: o.fy ?? 1120, scale: o.fs ?? 1.0, n: 7, speed: 1.3, seed: o.seed || 5 }); x.restore(); ctx.save(); ctx.globalAlpha = 0.88; ctx.drawImage(c, ox, oy, W * k, H * k); ctx.restore(); }
    // the evening between the street and the stall
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, 'rgba(14,16,46,0.34)'], [0.5, 'rgba(24,14,30,0.16)'], [1, 'rgba(10,6,14,0.3)']]); ctx.fillRect(0, 0, W, H);
}
function mtMotes(ctx, t, seed, x0, y0, w, h, n, a = 0.5) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const q = k => hash(seed * 9.1 + i * 3.77 + k), x = x0 + (q(1) * w + t * (8 + 26 * q(2)) + 10 * Math.sin(t * 1.7 + i)) % w, y = y0 + ((q(3) * h - t * (10 + 20 * q(4))) % h + h) % h, r = 1.2 + 3.4 * q(5) ** 2, al = a * (0.35 + 0.65 * Math.abs(Math.sin(t * (1.1 + 2 * q(6)) + i))); ctx.fillStyle = `rgba(255,214,150,${al})`; ellipse(ctx, x, y, r, r); ctx.fill(); }
    ctx.restore();
}
const mtFlicker = (ctx, t, x, y, r, a) => glow(ctx, x, y, r, '#ffb454', a * (0.9 + 0.12 * fbm(t * 9, 4) + 0.06 * fbm(t * 21, 8)));

// ---------------------------------------------------------------- stall pieces (painted into soft layers)
function mtAwning(x, y0, depth, shift = 0) {
    const n = 8, w = 1200 / n;
    for (let i = 0; i < n; i++) { const a = -60 + i * w + shift, b = a + w, c = i % 2 ? ['#d9c6a2', '#f4e4c0', '#8e7a60'] : ['#6e1c2a', '#9a3844', '#300a12'];
        x.beginPath(); x.moveTo(a, -20); x.lineTo(b, -20); x.lineTo(b, y0); x.quadraticCurveTo((a + b) / 2, y0 + depth, a, y0); x.closePath(); x.fillStyle = lg(x, 0, -20, 0, y0 + depth * 0.6, [[0, c[2]], [0.75, c[0]], [1, c[1]]]); x.fill(); ink(x, 4);
        x.strokeStyle = col('#d8a850', 0.8); x.lineWidth = 5; x.beginPath(); x.moveTo(a + 8, y0 - 6); x.quadraticCurveTo((a + b) / 2, y0 + depth - 20, b - 8, y0 - 6); x.stroke(); }
}
function mtShelf(x, x0, y, w, jars) { for (const [dx, jw, jh, kind, seed] of jars) pcJar(x, x0 + dx, y + 2, jw, jh, { kind, seed, fill: 0.72 }); pcPlank(x, x0, y, w, 34, PCWOOD, 51); x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(x0, y + 34, w, 20); }
function mtPost(x, px, w, y0, y1) { pcPlank(x, px, y0, w, y1 - y0, ['#4a2a18', '#7c5230', '#1c0e08'], 33, true); x.fillStyle = 'rgba(255,190,110,0.18)'; x.fillRect(px + w - 12, y0, 8, y1 - y0); }
// the seller behind his counter, seen from the chest down to the apron (his face is out of the frame): soft, but a man, not a wall
function mtSeller(x, cx, sy, k) {
    x.save(); x.translate(cx, sy); x.scale(k, k);
    const body = () => { x.beginPath(); x.moveTo(-80, -40); x.bezierCurveTo(-170, -16, -262, 0, -292, 70); x.bezierCurveTo(-330, 170, -300, 330, -262, 420); x.bezierCurveTo(-250, 560, -262, 700, -270, 900); x.lineTo(270, 900); x.bezierCurveTo(262, 700, 250, 560, 262, 420); x.bezierCurveTo(300, 330, 330, 170, 292, 70); x.bezierCurveTo(262, 0, 170, -16, 80, -40); x.closePath(); };
    body(); x.fillStyle = lg(x, -300, 0, 300, 120, [[0, '#8a8498'], [0.45, PCBC.shirt[0]], [1, PCBC.shirt[1]]]); x.fill(); ink(x, 6);
    // waistcoat: two fronts with a deep V
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 74, -34); x.bezierCurveTo(s * 130, -10, s * 208, 16, s * 214, 80); x.bezierCurveTo(s * 182, 190, s * 236, 250, s * 252, 330); x.bezierCurveTo(s * 232, 470, s * 244, 560, s * 246, 660); x.lineTo(s * 60, 712); x.lineTo(s * 3, 640); x.lineTo(s * 4, 330); x.quadraticCurveTo(s * 36, 140, s * 74, -34); x.closePath(); x.fillStyle = lg(x, s * 250, 100, 0, 500, s > 0 ? [[0, PCBC.vest[1]], [0.5, PCBC.vest[0]], [1, PCBC.vest[2]]] : [[0, PCBC.vest[2]], [0.6, PCBC.vest[0]], [1, PCBC.vest[2]]]); x.fill(); ink(x, 6);
        x.strokeStyle = col(PCBC.vest[2], 0.8); x.lineWidth = 7; x.beginPath(); x.moveTo(s * 92, 20); x.quadraticCurveTo(s * 70, 190, s * 30, 330); x.stroke(); x.beginPath(); x.moveTo(s * 70, 500); x.lineTo(s * 180, 486); x.stroke(); }
    for (let i = 0; i < 5; i++) { const by = 352 + i * 62; x.fillStyle = rg(x, -5, by - 5, 1, 15, [[0, '#ffe8ac'], [0.6, '#b98a3a'], [1, '#54360c']]); ellipse(x, 0, by, 13, 13); x.fill(); ink(x, 3); }
    x.strokeStyle = '#e0b04c'; x.lineWidth = 8; x.beginPath(); x.moveTo(2, 474); x.quadraticCurveTo(90, 560, 172, 488); x.stroke(); x.strokeStyle = '#6a4a14'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(2, 478); x.quadraticCurveTo(90, 564, 172, 492); x.stroke();
    // the neckcloth
    poly(x, [[-30, -26], [30, -26], [20, 34], [-20, 34]]); x.fillStyle = PCBC.tie[0]; x.fill(); ink(x, 4); poly(x, [[-18, 30], [18, 30], [52, 190], [4, 160], [-44, 200]]); x.fillStyle = lg(x, -40, 40, 40, 190, [[0, PCBC.tie[1]], [0.5, PCBC.tie[0]], [1, PCBC.tie[2]]]); x.fill(); ink(x, 4);
    for (const s of [-1, 1]) { poly(x, [[s * 26, -54], [s * 92, -36], [s * 56, 36], [s * 20, -10]]); x.fillStyle = '#f4ecd8'; x.fill(); ink(x, 4); }
    // the apron from the waist
    x.beginPath(); x.moveTo(-258, 636); x.quadraticCurveTo(0, 700, 258, 636); x.lineTo(300, 1100); x.lineTo(-300, 1100); x.closePath(); x.fillStyle = lg(x, -280, 640, 280, 700, [[0, PCBC.apron[2]], [0.5, PCBC.apron[0]], [1, PCBC.apron[1]]]); x.fill(); ink(x, 6);
    x.strokeStyle = col(PCBC.apron[2], 0.75); x.lineWidth = 9; for (const [a, b] of [[-160, -200], [-50, -70], [70, 96], [170, 220]]) { x.beginPath(); x.moveTo(a, 690); x.quadraticCurveTo(a + 8, 860, b, 1090); x.stroke(); }
    x.restore();
}
// a plank counter seen from above and a little from the front, from the far edge y0 down; vx = vanishing x
function mtCounterTop(x, y0, seed = 3) {
    x.fillStyle = lg(x, 0, y0, 0, H, [[0, '#4a2a18'], [0.25, '#7a4e2c'], [0.75, '#94643a'], [1, '#6a4024']]); x.fillRect(-20, y0, W + 40, H - y0 + 20);
    const r = rngFrom(seed * 77); let yy = y0; let i = 0;
    while (yy < H) { const h = 70 + (yy - y0) * 0.16; x.fillStyle = `rgba(${i % 2 ? '40,18,8' : '255,200,130'},${i % 2 ? 0.14 : 0.05})`; x.fillRect(-20, yy, W + 40, h);
        x.save(); x.beginPath(); x.rect(-20, yy, W + 40, h); x.clip(); for (let k = 0; k < 46; k++) { const X = r() * 1200 - 60, Y = yy + r() * h, l = 40 + r() * 220; x.strokeStyle = r() < 0.6 ? 'rgba(44,20,8,0.42)' : 'rgba(255,214,160,0.22)'; x.lineWidth = 1 + r() * 2.6; x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X + l * 0.3, Y - 5 * r(), X + l * 0.7, Y + 5 * r(), X + l, Y + (r() - 0.5) * 5); x.stroke(); }
        for (let k = 0; k < 2; k++) { const X = r() * W, Y = yy + r() * h; x.fillStyle = 'rgba(40,18,8,0.7)'; ellipse(x, X, Y, 9 + r() * 8, 4 + r() * 3); x.fill(); for (let q = 1; q < 3; q++) { x.strokeStyle = 'rgba(48,22,10,0.4)'; x.lineWidth = 2; ellipse(x, X, Y, 14 + q * 9, 6 + q * 4); x.stroke(); } }
        x.restore(); x.strokeStyle = 'rgba(20,8,4,0.85)'; x.lineWidth = 4 + i; x.beginPath(); x.moveTo(-20, yy); x.lineTo(W + 20, yy); x.stroke(); x.strokeStyle = 'rgba(255,206,140,0.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-20, yy + 5 + i); x.lineTo(W + 20, yy + 5 + i); x.stroke(); yy += h; i++; }
    // the far lip of the counter
    x.fillStyle = lg(x, 0, y0 - 6, 0, y0 + 20, [[0, '#d09a60'], [1, '#4a2814']]); x.fillRect(-20, y0 - 6, W + 40, 24); x.strokeStyle = col(PC.ink, 0.9); x.lineWidth = 4; x.strokeRect(-20, y0 - 6, W + 40, 24);
}
// warm pool of lantern light and cool shadow laid over a painted surface
function mtPool(ctx, x, y, r, a = 0.5) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, x, y, 20, r, [[0, `rgba(255,214,140,${a})`], [0.55, `rgba(255,170,90,${a * 0.35})`], [1, `rgba(20,30,90,${a * 0.9})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ---------------------------------------------------------------- a little falling body: gravity, a bounce, then it rolls on the surface and stops
function mtFall(p, ground, dur = 1.0) {
    const dt = 1 / 480, out = []; let x = p.x, y = p.y, vx = p.vx, vy = p.vy, a = p.rot || 0, w = p.w || 0, on = false, land = null;
    for (let k = 0; k * dt <= dur; k++) {
        if (k % 4 === 0) out.push([x, y, a, on ? 0 : 1]);
        if (!on) { vy += MTG * dt; x += vx * dt; y += vy * dt; a += w * dt; const gy = ground(x); if (y >= gy && vy > 0) { y = gy; if (land == null) land = k * dt; if (vy > 560) { vy = -vy * 0.27; vx *= 0.55; w = vx / p.r; } else { vy = 0; on = true; } } }
        else { const s = (ground(x + 6) - ground(x - 6)) / 12, ax = MTG * 0.16 * s / Math.sqrt(1 + s * s), fr = MTG * 0.075; if (Math.abs(vx) < fr * dt * 2 && Math.abs(ax) < fr) vx = 0; else vx += (ax - Math.sign(vx || ax) * fr) * dt; x += vx * dt; y = ground(x); a += vx / p.r * dt; }
    }
    const f = t => { const q = clamp((t - p.t0) * 120, 0, out.length - 1.001), i = Math.floor(q), u = q - i, A = out[i], B = out[i + 1]; return { x: lerp(A[0], B[0], u), y: lerp(A[1], B[1], u), a: lerp(A[2], B[2], u), air: A[3] }; };
    f.land = land == null ? null : p.t0 + land; return f;
}

// ================================================================ the scoop and the hand that holds it
// scoop space (= pcScoop's way round): the grip at (0,0), the handle's butt at +x, the nose at -x; turned by th - PI, th = direction grip -> bowl
const MT_GRIP = { f: [[-0.04, 1.15, 1.40, 0.75], [0, 1.22, 1.45, 0.78], [0.04, 1.28, 1.45, 0.78], [0.10, 1.30, 1.40, 0.75]], th: [0.75, 0.25, 0.55, 0.55, 0.6] };
const MT_ROLL = -0.6, MT_GQ = [103, 2, -46], MT_BOWL = 360, MT_NOSE = 566;
let MT_TH0 = null;
const mtHandOpt = (th, k, bend) => { if (MT_TH0 == null) { const G = KH.hand({ x: 0, y: 0, s: 1, a: 0, roll: MT_ROLL, h: -1, K: 'm', p: MT_GRIP }), p = G.at([128, -62, -46]), q = G.at([78, 66, -46]); MT_TH0 = Math.atan2(p[1] - q[1], p[0] - q[0]); } const a = th - MT_TH0; return { s: 1.7 * k, a, roll: MT_ROLL, h: -1, K: 'm', p: MT_GRIP, arm: { len: 520, a: a + (bend ?? 0.42) } }; };
const mtLoc = (grip, th, k, q) => { const a = th - Math.PI, c = Math.cos(a), s = Math.sin(a); return [grip[0] + (q[0] * c - q[1] * s) * k, grip[1] + (q[0] * s + q[1] * c) * k]; };
const mtFrame = (ctx, grip, th, k, fn) => { ctx.save(); ctx.translate(grip[0], grip[1]); ctx.rotate(th - Math.PI); ctx.scale(k, k); fn(); ctx.restore(); };
const MTIN = ['#c9c4ba', '#8a8684', '#3a3844'], MTOUT = ['#eee8dc', '#a8a49e', '#45434c'];
function mtBowlBack(c) {
    c.beginPath(); c.moveTo(-560, -56); c.bezierCurveTo(-470, -132, -300, -144, -190, -76); c.lineTo(-196, 40); c.quadraticCurveTo(-390, 24, -560, -56); c.closePath();
    c.fillStyle = lg(c, -380, -140, -360, 40, [[0, MTIN[2]], [0.45, MTIN[1]], [1, MTIN[0]]]); c.fill(); ink(c, 5);
    c.save(); c.clip(); c.fillStyle = 'rgba(255,190,110,0.30)'; ellipse(c, -300, -50, 130, 26, -0.1); c.fill(); c.strokeStyle = 'rgba(40,36,48,0.35)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-520 + i * 66, -40 - 20 * Math.sin(i)); c.quadraticCurveTo(-500 + i * 66, -80, -460 + i * 66, -96); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(255,250,236,0.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-556, -58); c.bezierCurveTo(-470, -130, -300, -141, -194, -75); c.stroke();
}
function mtBowlFront(c) {
    const P = () => { c.beginPath(); c.moveTo(-570, -56); c.quadraticCurveTo(-396, 2, -190, -54); c.quadraticCurveTo(-166, 6, -194, 56); c.bezierCurveTo(-268, 112, -376, 122, -478, 62); c.quadraticCurveTo(-552, 16, -570, -56); c.closePath(); };
    P(); c.fillStyle = lg(c, -420, -40, -350, 110, [[0, MTOUT[1]], [0.24, MTOUT[0]], [0.46, MTOUT[1]], [0.68, '#cfa878'], [0.82, MTOUT[1]], [1, MTOUT[2]]]); c.fill(); ink(c, 6);
    c.save(); P(); c.clip(); c.fillStyle = lg(c, -570, 0, -190, 0, [[0, 'rgba(70,90,170,0.34)'], [0.34, 'rgba(70,90,170,0)'], [0.72, 'rgba(255,210,140,0)'], [1, 'rgba(255,196,120,0.36)']]); c.fillRect(-600, -80, 440, 220);
    const r = rngFrom(19); for (let i = 0; i < 26; i++) { const X = -540 + r() * 330, Y = -10 + r() * 90; c.strokeStyle = r() < 0.5 ? 'rgba(255,252,240,0.35)' : 'rgba(46,42,54,0.35)'; c.lineWidth = 1.5 + r(); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 14 + r() * 34, Y - 3 - r() * 6); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(255,253,244,0.95)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-556, -46); c.quadraticCurveTo(-396, 6, -200, -44); c.stroke();
    for (const [X, Y] of [[-216, -12], [-222, 34]]) { c.fillStyle = rg(c, X - 3, Y - 3, 1, 11, [[0, '#fffaf0'], [0.5, '#a8a49e'], [1, '#38363e']]); ellipse(c, X, Y, 9, 9); c.fill(); ink(c, 2.5); }
}
function mtHandle(c) {
    // the neck and its brass ferrule
    poly(c, [[-204, -34], [-148, -26], [-148, 30], [-204, 42]]); c.fillStyle = lg(c, 0, -34, 0, 42, [[0, '#eee8dc'], [0.4, '#a8a49e'], [1, '#3c3a44']]); c.fill(); ink(c, 5);
    const P = () => { c.beginPath(); c.moveTo(-150, -34); c.bezierCurveTo(-90, -40, -30, -47, 40, -42); c.bezierCurveTo(70, -40, 76, -52, 104, -46); c.bezierCurveTo(140, -36, 140, 36, 104, 46); c.bezierCurveTo(76, 52, 70, 40, 40, 42); c.bezierCurveTo(-30, 47, -90, 40, -150, 34); c.closePath(); };
    P(); c.fillStyle = lg(c, 0, -46, 0, 46, [[0, '#d6a262'], [0.3, '#a86c36'], [0.68, '#6e3e1c'], [1, '#2e1608']]); c.fill(); ink(c, 5);
    c.save(); P(); c.clip(); const r = rngFrom(8); for (let i = 0; i < 26; i++) { const Y = -40 + r() * 80, X = -150 + r() * 240; c.strokeStyle = r() < 0.6 ? 'rgba(50,22,6,0.4)' : 'rgba(255,214,160,0.25)'; c.lineWidth = 1.2 + r() * 2; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + 30, Y - 4, X + 60, Y + 4, X + 100, Y); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(255,226,180,0.65)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-128, -22); c.quadraticCurveTo(-30, -32, 50, -26); c.stroke();
    for (const X of [-150, 62]) { c.beginPath(); c.roundRect(X - 10, -41, 20, 82, 6); c.fillStyle = lg(c, 0, -41, 0, 41, [[0, '#ffe6a4'], [0.35, '#c8943c'], [1, '#4e320e']]); c.fill(); ink(c, 3.5); }
}
// hand + handle + rolled shirt sleeve; the arm goes back to his shoulder out of the frame
function mtArmScoop(ctx, grip, th, k, bend, squeeze = 0) {
    const o = mtHandOpt(th, k, bend); o.p = squeeze ? KH.mix(MT_GRIP, KH.P.fist, squeeze * 0.25) : MT_GRIP;
    const G = KH.pin(o, MT_GQ, grip);
    mtLit(ctx, a => { KH.ks(a); KH.draw(a, [{ G, S: SKD.billy, ink: 2.6 }, { z: G.at([96, 0, -46])[2], draw: c => mtFrame(c, grip, th, k, () => mtHandle(c)) }], { lt: [0.62, -0.7] });
        KH.sleeve(a, G, PCBC.shirt, { at: 228, cw: 84, w: 1.06, cuff: ['#ccc0a6', '#efe6ce', '#786c5a'], lt: [0.62, -0.7] });
        // the turns of the rolled cuff
        const A = o.arm.a, u = [-Math.cos(A), -Math.sin(A)], n = [-u[1], u[0]], P = (d, q) => [G.o.x + (u[0] * d + n[0] * q) * G.s, G.o.y + (u[1] * d + n[1] * q) * G.s];
        a.lineCap = 'round'; for (const [d0, q0, d1, q1, d2, q2, al, lw] of [[240, 46, 262, 22, 254, -2, 0.7, 5], [266, -48, 282, -22, 312, -8, 0.6, 4.5], [288, 52, 296, 34, 318, 30, 0.45, 3.5], [236, -20, 248, -34, 244, -50, 0.5, 3.5]]) { const p = P(d0, q0), q = P(d1, q1), r = P(d2, q2); a.strokeStyle = `rgba(86,70,56,${al})`; a.lineWidth = lw * k; a.beginPath(); a.moveTo(p[0], p[1]); a.quadraticCurveTo(q[0], q[1], r[0], r[1]); a.stroke(); }
    }, { rims: [[-5, 3, '#ffb266', 0.24], [5, 1, '#6c86e0', 0.20]] });
    return G;
}
// load heaped in the bowl (scoop space)
const MTSLOT = [[-506, -30], [-444, -12], [-384, -24], [-322, -8], [-266, -30], [-222, -52], [-470, -56], [-410, -50], [-344, -64], [-296, -44], [-244, -88], [-438, -84], [-380, -96], [-312, -104], [-270, -128], [-356, -130], [-304, -156], [-246, -138], [-222, -104], [-528, -48]];
const MTSIZE = [31, 36, 33, 37, 34, 30, 35, 31, 37, 33, 34, 36, 30, 35, 32, 34, 36, 31, 29, 28];

// ================================================================ S1 · the heap on its wooden tray; the scoop bites and lifts
const MT1 = { t0: 11.0294, t1: 11.9118, bite: 11.058, lift: 11.4606 };
const mt1yb = d => lerp(806, 1256, d), mt1r = d => lerp(29, 38, d);
const mt1H = (x, d) => 8 + 196 * Math.exp(-(((x - 420) / 320) ** 2)) * Math.exp(-(((d - 0.28) / 0.52) ** 2)) * (d >= 0.5 ? 0.56 : 1) + 46 * Math.exp(-(((x - 840) / 170) ** 2)) * (1 - d * 0.5);
const mt1surf = (x, d) => mt1yb(d) - mt1H(x, d) - mt1r(d) * 0.3;
const mt1Pose = t => { const K = [[11.0294, [712, 548, 127]], [11.067, [588, 706, 133], t => t], [11.125, [486, 884, 140], easeOut], [11.23, [436, 934, 154]], [11.36, [406, 938, 168]], [11.44, [412, 952, 171]], [11.4606, [420, 940, 171], easeIn], [11.536, [456, 788, 177], t => t], [11.64, [492, 686, 182], easeOut], [11.76, [508, 640, 184]], [11.9118, [522, 624, 182]]]; const v = track(t, K); return { b: [v[0], v[1]], th: v[2] * mtD }; };
const mt1Grip = t => { const P = mt1Pose(t), d = mtDir(P.th); return { grip: [P.b[0] - MT_BOWL * d[0], P.b[1] - MT_BOWL * d[1]], th: P.th }; };
const mt1Slot = (t, j) => { const g = mt1Grip(t); return mtLoc(g.grip, g.th, 1, MTSLOT[j]); };
function mt1Build() {
    if (MT.s1) return MT.s1;
    const R = 9, all = []; let id = 0;
    for (let k = 0; k < R; k++) { const d = k / (R - 1), r = mt1r(d), yb = mt1yb(d), xl = lerp(130, 34, d), xr = lerp(950, 1052, d); for (let x = xl + r * (0.4 + (k % 2) * 0.8); x < xr - r * 0.5; x += r * (1.62 + 0.3 * hash(k * 31 + x * 0.013))) { const H = mt1H(x, d), n = Math.max(1, Math.round(H / (r * 0.98))); for (let l = 0; l < n; l++) { const h = hash(id * 7.3 + 1), h2 = hash(id * 3.1 + 2); all.push({ d, k, r: r * (0.84 + 0.30 * hash(id * 11.3 + 4)), sh: n > 1 ? 1 - l / (n - 1) : 0, x: x + (h - 0.5) * r * 0.55 + (l % 2) * r * 0.42, y: yb - r * 0.3 - l * (H / n) + (h2 - 0.5) * r * 0.3, i: id % 12, rot: (hash(id * 5.7) - 0.5) * 6, top: l === n - 1, id: id++ }); } } }
    // the ones the scoop gathers (along the nose's path) and the ones it throws aside
    const tops = all.filter(c => c.top || c.d >= 0.25);
    const gather = tops.filter(c => (c.top || c.sh < 0.35) && c.d >= 0.1 && c.d <= 0.45 && c.x > 245 && c.x < 560).sort((a, b) => b.x - a.x).filter((c, n) => n % 3 !== 2).slice(0, 20);
    const slotOrder = [4, 5, 3, 9, 10, 2, 8, 14, 13, 1, 7, 12, 17, 16, 0, 6, 11, 15, 18, 19];
    gather.forEach((c, n) => { c.gather = { t: 11.075 + (560 - c.x) / 315 * 0.21, j: slotOrder[n] }; });
    const thrown = all.filter(c => !c.gather && c.top && c.d >= 0.1 && c.d <= 0.65 && c.x > 320 && c.x < 620).sort((a, b) => Math.abs(a.x - 460) - Math.abs(b.x - 460)).slice(0, 15);
    thrown.forEach((c, n) => { const h = k => hash(c.id * 2.9 + k), side = c.x < 452 ? -1 : 1, t0 = 11.052 + h(1) * 0.045; c.sim = mtFall({ t0, x: c.x, y: c.y, vx: side * (240 + 720 * h(2)) * (n % 4 === 0 ? 1.25 : 1), vy: -(1150 + 1500 * h(3)), rot: c.rot, w: side * (8 + 16 * h(4)), r: c.r }, x => Math.min(mt1surf(clamp(x, 60, 1030), c.d), 1300), 1.0); c.t0 = t0; });
    const burst = all.filter(c => !c.gather && c.top && !c.sim && c.d >= 0.25 && c.d <= 0.65 && c.x > 250 && c.x < 600).sort((a, b) => hash(a.id * 1.7) - hash(b.id * 1.7)).slice(0, 8);
    burst.forEach((c, n) => { const h = k => hash(c.id * 4.3 + k), side = c.x < 420 ? -1 : 1, t0 = 11.461 + h(1) * 0.02; c.sim = mtFall({ t0, x: c.x, y: c.y, vx: side * (120 + 380 * h(2)), vy: -(900 + 1100 * h(3)), rot: c.rot, w: side * (6 + 14 * h(4)), r: c.r }, x => Math.min(mt1surf(clamp(x, 60, 1030), c.d), 1300), 0.6); c.t0 = t0; thrown.push(c); });
    // a few are shouldered up over the lip as the nose goes under them, ride there, and tumble when the scoop breaks out
    const LIP = [[-556, -34, 11.135], [-512, -12, 11.15], [-468, 8, 11.17], [-540, -70, 11.19], [-418, 22, 11.20], [-486, -44, 11.23]];
    const ride = [], pool = all.filter(c => !c.gather && !c.sim && c.top && c.d >= 0.4 && c.d <= 0.65 && c.x > 150 && c.x < 470).sort((a, b) => a.x - b.x);
    LIP.forEach(([lx, ly, t0], n) => { const c = pool[n * 2 % pool.length]; if (!c || c.ride) return; const R = { c, t: t0, lx, ly, n }; c.ride = R; ride.push(R); });
    // two of them drop back into the hollow on the lift, the others slide down into the bowl
    for (const R of ride) if (R.n % 3 !== 2) { const tf = 11.50 + R.n * 0.034, p = mtLoc(mt1Grip(tf).grip, mt1Grip(tf).th, 1, [R.lx, R.ly]), d = 0.55 + 0.02 * R.n; R.tf = tf; R.sim = mtFall({ t0: tf, x: p[0], y: p[1], vx: -240 + 90 * R.n, vy: -160 - 40 * R.n, rot: R.c.rot, w: -8 + 4 * R.n, r: R.c.r }, x => mt1surf(clamp(x, 60, 1030), d) + 40, 0.7); }
    // the ones that spill off during the lift
    const drops = [[19, 11.515, -330, -120], [0, 11.575, -420, -40], [5, 11.625, 300, -360], [18, 11.685, -260, -260], [11, 11.79, -200, -80]].map(([j, t0, vx, vy], n) => { const p = mt1Slot(t0, j), d = [0.55, 0.64, 0.45, 0.6, 0.7][n]; return { j, t0, d, i: (j * 5 + 3) % 12, r: 34, sim: mtFall({ t0, x: p[0], y: p[1], vx, vy, rot: j, w: vx / 30, r: 34 }, x => mt1surf(clamp(x, 60, 1030), d), 0.9) }; });
    return (MT.s1 = { all, gather, thrown, drops, ride });
}
// one sweet of the heap: its contact shadow, itself, and how deep in the pile it lies
function mt1One(ctx, c, x, y, sh, rot, sq = 1, ang = 0, shadow = 1) {
    if (shadow) { ctx.fillStyle = 'rgba(18,6,10,0.55)'; ellipse(ctx, x - 6, y + c.r * 0.50, c.r * 1.08, c.r * 0.84); ctx.fill(); }
    mtCandy(ctx, x, y, c.r, c.i, rot, sq, ang);
    if (sh > 0.03) { ctx.fillStyle = `rgba(42,12,22,${Math.min(0.66, sh)})`; ellipse(ctx, x, y + c.r * 0.03, c.r * 1.02, c.r * 0.99); ctx.fill(); }
}
// the light over the whole mound: warm on the crest that faces the lantern, cool and dark down the flanks
function mt1Light(x) {
    x.save(); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = rg(x, 560, 780, 60, 700, [[0, 'rgba(255,196,110,0.13)'], [0.4, 'rgba(255,170,90,0.04)'], [0.72, 'rgba(56,18,22,0.16)'], [1, 'rgba(22,12,44,0.40)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lg(x, 0, 1100, 0, 1290, [[0, 'rgba(30,10,18,0)'], [1, 'rgba(30,10,18,0.28)']]); x.fillRect(0, 0, W, H); x.restore();
}
// the hollow the scoop leaves: the sweets inside it sink and fall into shadow, those just ahead of the nose are shoved up
const MTCR = { x: 398, y: 878, rx: 206, ry: 104 };
function mt1Dent(c, dig) {
    const ex = (c.x - MTCR.x) / MTCR.rx, ey = (c.y - MTCR.y) / MTCR.ry, q = ex * ex + ey * ey, v = 0.5 + 0.5 * noise1(c.x / 64 + c.y / 41, 7), h = hash(c.id * 9.1 + 3);
    let x = c.x, y = c.y, sh = c.sh * 0.34 + clamp((v - 0.45) * 0.7 + (h < 0.3 ? 0.12 : 0)) * 0.5, sink = 0;
    if (q < 1) { const k = Math.pow(1 - q, 0.6); y += (104 * k + 10 * (h - 0.5)) * dig; x -= ex * 26 * k * dig; sh += 0.3 * k * dig; sink = k * dig; }
    else if (q < 2.1) { const k = 1 - (q - 1) / 1.1, fr = c.x < MTCR.x ? 1 : 0.5; y -= 36 * k * fr * dig * (0.6 + h); x -= (c.x < MTCR.x ? 20 : -8) * k * dig; sh -= 0.12 * k * dig; }
    return { x, y, sh, sink };
}
// one half of the heap (near or far of the scoop), drawn onto its own sheet and lit as a mound
function mt1Half(ctx, key, t, lo, hi) {
    const S = mt1Build(), c2 = pooled(key, W, H), x = c2.getContext('2d'), dig = smooth((t - 11.07) / 0.27);
    for (const c of S.all) {
        if (c.d < lo || c.d >= hi) continue;
        if (c.gather && t >= c.gather.t) continue;
        if (c.ride && t >= c.ride.t) continue;
        if (c.sim && t >= c.t0) { const p = c.sim(t); if (!p.air) mtShade(x, p.x - 4, p.y + c.r * 0.6, c.r * 1.3, c.r * 0.7, 0.55); mt1One(x, c, p.x, p.y, 0, p.a, p.air ? 0.74 + 0.26 * Math.abs(Math.cos(p.a * 0.9)) : 1, p.a * 0.5, 0); continue; }
        const p = mt1Dent(c, dig);
        // the middle of the hollow is really emptied: those sweets go under the steel and out of sight, the wood shows
        const qi = ((c.x - MTCR.x) / MTCR.rx) ** 2 + ((c.y - MTCR.y) / MTCR.ry) ** 2, gone = qi < 0.62 ? smooth(clamp((dig - 0.30 - 0.3 * hash(c.id * 5.3)) / 0.4)) : 0;
        if (gone > 0.97) continue;
        mt1One(x, p.sink > 0.4 || gone > 0 ? Object.assign({}, c, { r: c.r * (1 - 0.16 * p.sink) * (1 - gone) }) : c, p.x, p.y, p.sh, c.rot);
        { const ex = (c.x - MTCR.x) / MTCR.rx, ey = (c.y - MTCR.y) / MTCR.ry, q = ex * ex + ey * ey; if (dig > 0 && q >= 1 && q < 1.9 && ey > 0.25 && c.top) { x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = `rgba(150,96,40,${0.42 * dig * (1.9 - q)})`; ellipse(x, p.x, p.y - c.r * 0.14, c.r * 0.9, c.r * 0.66); x.fill(); x.restore(); } }
    }
    mt1Light(x);
    if (dig > 0) { x.save(); x.globalCompositeOperation = 'source-atop';
        // the floor of the hollow in shadow, its near lip catching the lantern
        x.translate(MTCR.x - 4, MTCR.y + 30); x.scale(1, 0.5); x.fillStyle = rg(x, 0, -26, 10, 196, [[0, `rgba(30,8,14,${0.42 * dig})`], [0.55, `rgba(34,10,16,${0.28 * dig})`], [1, 'rgba(34,10,16,0)']]); x.fillRect(-220, -260, 440, 520);
        x.restore(); }
    ctx.drawImage(c2, 0, 0);
}
function mt1Tray(ctx, part) {
    const back = [[104, 778], [976, 778]], front = [[2, 1270], [1086, 1270]];
    if (part === 'back') { mtShade(ctx, 540, 1300, 640, 190, 0.62);
        poly(ctx, [back[0], back[1], front[1], front[0]]); ctx.fillStyle = lg(ctx, 0, 778, 0, 1270, [[0, '#2a150a'], [1, '#54321a']]); ctx.fill(); ink(ctx, 5);
        poly(ctx, [[104, 778], [976, 778], [972, 740], [108, 740]]); ctx.fillStyle = lg(ctx, 0, 740, 0, 778, [[0, '#b88050'], [0.3, '#7a4a28'], [1, '#3a2010']]); ctx.fill(); ink(ctx, 5);
        for (const s of [0, 1]) { const a = back[s], b = front[s], dx = s ? 26 : -26; poly(ctx, [a, b, [b[0] + dx, b[1] - 42], [a[0] + dx * 0.6, a[1] - 34]]); ctx.fillStyle = s ? '#9a6838' : '#5a3418'; ctx.fill(); ink(ctx, 5); }
    } else { poly(ctx, [[-30, 1270], [1110, 1270], [1096, 1386], [-16, 1386]]); ctx.fillStyle = lg(ctx, 0, 1270, 0, 1386, [[0, '#c8905a'], [0.16, '#8a5a32'], [1, '#341a0c']]); ctx.fill(); ink(ctx, 5);
        const r = rngFrom(71); ctx.save(); ctx.beginPath(); ctx.rect(-20, 1278, 1120, 104); ctx.clip(); for (let i = 0; i < 80; i++) { const X = r() * 1100 - 40, Y = 1280 + r() * 100; ctx.strokeStyle = r() < 0.6 ? 'rgba(44,20,8,0.45)' : 'rgba(255,214,160,0.24)'; ctx.lineWidth = 1 + r() * 2.4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.bezierCurveTo(X + 40, Y - 4, X + 80, Y + 4, X + 130, Y); ctx.stroke(); } ctx.restore();
        for (const X of [34, 1046]) { ctx.fillStyle = rg(ctx, X - 4, 1322, 1, 14, [[0, '#e8d8b0'], [1, '#4a3418']]); ellipse(ctx, X, 1326, 12, 12); ctx.fill(); ink(ctx, 3); }
    }
}
function mt1Under() { return mtCache('s1under', W, H, x => { mtCounterTop(x, 668, 5); mt1Tray(x, 'back'); }); }
function mt1Over() { return mtCache('s1over', W, H, x => { mt1Tray(x, 'front'); }); }
function mt1Stall() {
    return mtSoft('s1stall', W, H, 4, x => {
        mtPost(x, 34, 70, -40, 700); mtShelf(x, 90, 452, 300, [[72, 118, 210, 0, 4], [204, 108, 180, 1, 7]]);
        mtSeller(x, 1036, -10, 1.04); mtAwning(x, 92, 70, -20); pcLantern(x, 420, 96, 0.92, 0, { swing: 0.03 });
    });
}
function mt1Fg(ctx, dx) { mtNear(ctx, 's1fg', 11, dx, 0, x => { pcJar(x, 66, 1786, 300, 470, { seed: 2, kind: 0, fill: 0.8 }); pcBag(x, 970, 1800, 2.2, { open: 0.7, a: -0.2, fill: 0.9, seed: 9 }); }); }
function mtS1(ctx, t) {
    const S = mt1Build(), u = t - MT1.t0, g = mt1Grip(t);
    ctx.save(); const z = 1.0 + 0.035 * smooth(u / 0.88); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    mtBg(ctx, t, { k: 1.35, px: 520, py: 960, sx: 540, sy: 430, t0: MT1.t0, drift: -14, blur: 8, fy: 1120 });
    ctx.drawImage(mt1Stall(), 0, 0); mtFlicker(ctx, t, 420, 214, 260, 0.34);
    ctx.drawImage(mt1Under(), 0, 0);
    mt1Half(ctx, 'mt1A', t, 0, 0.45);
    const inBowl = [];
    for (const c of S.gather) { const q = (t - c.gather.t) / 0.085; if (q > 0) inBowl.push({ j: c.gather.j, q: clamp(q), c, i: c.i, rot: c.rot }); }
    // the shadow of the scoop on the sweets
    { const P = mt1Pose(t), h = clamp((920 - P.b[1]) / 320); mtShade(ctx, P.b[0] - 30, 960 + h * 30, 220 - 40 * h, 82 - 20 * h, 0.62 - 0.3 * h); }
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlBack(ctx));
    // the load: sweets that came in over the lip, each with the shadow it throws on the ones beneath
    const dropped = new Set(S.drops.filter(d => t >= d.t0).map(d => d.j));
    const shake = t > MT1.lift ? Math.exp(-(t - MT1.lift) / 0.14) : 0, settle = smooth((t - 11.62) / 0.28);
    for (const e of inBowl.sort((a, b) => MTSLOT[a.j][1] - MTSLOT[b.j][1])) {
        if (dropped.has(e.j)) continue; const h = hash(e.j * 9.1), R = MTSIZE[e.j] + 1, sl = [MTSLOT[e.j][0], MTSLOT[e.j][1]];
        if (h > 0.62 && sl[1] < -80) { sl[0] -= 46 * settle * h; sl[1] += 30 * settle * h; }          // the top ones slide as the scoop comes level
        const s0 = mtLoc(g.grip, g.th, 1, sl); let p = s0; if (e.q < 1) { const k = smooth(e.q); p = [lerp(e.c.x, s0[0], k), lerp(e.c.y, s0[1], k) - 34 * Math.sin(Math.PI * k)]; } else p = [s0[0] + 3 * shake * Math.sin(t * 46 + h * 9), s0[1] - 22 * shake * h * Math.abs(Math.sin((t - MT1.lift) * 30 + h * 3))];
        mtShade(ctx, p[0] - 5, p[1] + R * 0.5, R * 1.25, R * 0.8, 0.6 * e.q);
        mtCandy(ctx, p[0], p[1], lerp(e.c.r, R, e.q), e.i, e.rot + e.q * 2 + 0.25 * shake * Math.sin(t * 38 + e.j) + 2.6 * settle * (h > 0.62 && sl[1] < -60 ? 1 : 0));
    }
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlFront(ctx));
    mt1Half(ctx, 'mt1B', t, 0.45, 9);
    ctx.drawImage(mt1Over(), 0, 0);
    // the sweets riding on the lip: the nose is under them
    for (const R of S.ride) { if (t < R.t) continue; const c = R.c;
        if (R.sim && t >= R.tf) { const p = R.sim(t); if (!p.air) mtShade(ctx, p.x - 4, p.y + c.r * 0.6, c.r * 1.3, c.r * 0.7, 0.55); mtCandy(ctx, p.x, p.y, c.r, c.i, p.a, p.air ? 0.74 + 0.26 * Math.abs(Math.cos(p.a)) : 1, p.a * 0.5); continue; }
        const q = smooth((t - R.t) / 0.09), slide = R.sim ? 0 : smooth((t - 11.49) / 0.16), L = mtLoc(g.grip, g.th, 1, [lerp(R.lx, -360 + 40 * R.n, slide), lerp(R.ly, -84, slide)]), x = lerp(c.x, L[0], q), y = lerp(c.y, L[1], q) - 30 * Math.sin(Math.PI * q);
        mtShade(ctx, x - 5, y + c.r * 0.55, c.r * 1.2, c.r * 0.75, 0.55); mtCandy(ctx, x, y, c.r, c.i, c.rot + q * 2.4 + slide * 3); }
    // sweets that slip off the rim
    for (const d of S.drops) { if (t < d.t0) continue; const p = d.sim(t); if (!p.air) mtShade(ctx, p.x - 4, p.y + 20, 44, 24, 0.55); mtCandy(ctx, p.x, p.y, d.r, d.i, p.a, p.air ? 0.74 + 0.26 * Math.abs(Math.cos(p.a)) : 1, p.a * 0.5); }
    // sugar dust where the metal bites
    for (const [q, x0, y0, n] of [[MT1.bite, 440, 836, 30], [MT1.lift, 340, 880, 22]]) { const v = t - q; if (v <= 0 || v > 0.3) continue; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const h = k => hash(i * 4.1 + k + q), a = -Math.PI * (0.1 + 0.8 * h(1)), sp = 500 + 900 * h(2), x = x0 + (h(3) - 0.5) * 120 + Math.cos(a) * sp * v, y = y0 + Math.sin(a) * sp * v + 0.5 * MTG * 0.4 * v * v; ctx.fillStyle = `rgba(255,240,214,${0.8 * (1 - v / 0.3)})`; ellipse(ctx, x, y, 2 + 2.6 * h(4), 2 + 2 * h(5)); ctx.fill(); } ctx.restore(); }
    mtArmScoop(ctx, g.grip, g.th, 1, 0.42, clamp((t - MT1.bite) / 0.06) * (1 - 0.4 * smooth((t - 11.62) / 0.2)));
    mtPool(ctx, 620, 780, 1100, 0.55);
    mtMotes(ctx, t, 3, 0, 120, 900, 700, 34, 0.42);
    ctx.restore();
    mt1Fg(ctx, (t - MT1.t0) * -16);
}

// ================================================================ a hand round a paper cone
const MTWRAP = { f: [[-0.05, 0.30, 0.85, 0.75], [0, 0.32, 0.92, 0.80], [0.04, 0.36, 0.96, 0.80], [0.10, 0.44, 0.92, 0.74]], th: [0.45, 0.8, 0.4, 0.3, 0.3] };
const MTLOOSE = { f: [[-0.09, 0.16, 0.34, 0.24], [0, 0.20, 0.40, 0.28], [0.07, 0.26, 0.46, 0.32], [0.16, 0.34, 0.50, 0.34]], th: [0.75, 0.4, 0.8, 0.14, 0.16] };

// ================================================================ the paper cone (ours: open mouth seen from a little above, its own back and front)
// (0,0) = the middle of the mouth, rx/ry the mouth ellipse, len down to the point; tip = sideways shift of the point
function mtCone(ctx, x, y, rot, o, contents) {
    const rx = o.rx || 200, ry = o.ry || 52, len = o.len || 470, tip = o.tip ?? 30, cr = o.crush || 0, c = ['#c69a66', '#e8c592', '#7a5432'];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const zig = (a0, a1, n, lift, seed) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n), j = (i % 2 ? lift : -lift * 0.35) * (i && i < n ? 1 : 0) + (hash(seed + i) - 0.5) * 6; return [Math.cos(a) * rx * (1 + 0.012 * Math.sin(i * 5)), Math.sin(a) * ry - j]; });
    const back = zig(Math.PI, TAU, 14, 15, 3), front = zig(0, Math.PI, 16, 11, 40);
    if (o.pass !== 'front') { ctx.beginPath(); back.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); front.forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, -ry, 0, ry, [[0, '#a87c4c'], [0.55, '#5e3c22'], [1, '#2c180c']]); ctx.fill(); ink(ctx, 4.5);
        ctx.strokeStyle = 'rgba(56,32,14,0.6)'; ctx.lineWidth = 3; for (let i = 1; i < 7; i++) { const a = Math.PI + i * Math.PI / 7; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rx * 0.96, Math.sin(a) * ry * 0.9); ctx.lineTo(Math.cos(a) * rx * 0.55, 26); ctx.stroke(); } }
    if (contents) { ctx.save(); ctx.rotate(-rot); ctx.translate(-x, -y); contents(ctx); ctx.restore(); }
    if (o.pass !== 'back') {
        const F = () => { ctx.beginPath(); front.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.bezierCurveTo(-rx * (0.82 - 0.1 * cr), len * 0.24, -rx * 0.42 + tip, len * 0.72, tip - 8, len); ctx.quadraticCurveTo(tip + 2, len + 12, tip + 14, len - 4); ctx.bezierCurveTo(rx * 0.44 + tip, len * 0.7, rx * (0.83 - 0.1 * cr), len * 0.22, front[0][0], front[0][1]); ctx.closePath(); };
        F(); ctx.fillStyle = lg(ctx, -rx, 0, rx, len * 0.2, [[0, '#8e6a46'], [0.22, c[0]], [0.6, c[1]], [0.82, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 5);
        ctx.save(); F(); ctx.clip();
        // the overlap seam of the twisted cone and its creases
        ctx.fillStyle = 'rgba(80,48,22,0.34)'; ctx.beginPath(); ctx.moveTo(rx * 0.36, ry); ctx.bezierCurveTo(rx * 0.2, len * 0.3, tip + 20, len * 0.7, tip + 6, len); ctx.lineTo(rx + 40, len * 0.3); ctx.lineTo(rx, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,232,190,0.6)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(rx * 0.44, ry * 0.9); ctx.bezierCurveTo(rx * 0.2, len * 0.3, tip + 20, len * 0.7, tip + 6, len); ctx.stroke();
        const r = rngFrom(61); for (let i = 0; i < 20; i++) { const u = r(), yy = ry + r() * len * 0.62, X = (u - 0.5) * rx * 1.7 * (1 - yy / len), l = 22 + r() * 80; ctx.strokeStyle = r() < 0.55 ? 'rgba(96,60,30,0.45)' : 'rgba(255,236,200,0.45)'; ctx.lineWidth = 1.5 + r() * 2; ctx.beginPath(); ctx.moveTo(X, yy); ctx.lineTo(X + (r() - 0.5) * 40, yy + l * 0.5); ctx.lineTo(X + (r() - 0.5) * 46, yy + l); ctx.stroke(); }
        for (let i = 0; i < 240; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(90,56,28,0.3)' : 'rgba(255,238,206,0.3)'; ellipse(ctx, (r() - 0.5) * rx * 2, r() * len, 1 + r() * 1.8, 1 + r()); ctx.fill(); }
        if (cr > 0) for (const [X, Y, a] of (o.pinch || [])) { ctx.fillStyle = rg(ctx, X, Y, 2, 80, [[0, `rgba(70,40,18,${0.5 * cr})`], [1, 'rgba(70,40,18,0)']]); ctx.fillRect(X - 90, Y - 90, 180, 180); ctx.strokeStyle = `rgba(80,48,22,${0.75 * cr})`; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { const q = a + (k - 2) * 0.42; ctx.beginPath(); ctx.moveTo(X + Math.cos(q) * 20, Y + Math.sin(q) * 20); ctx.lineTo(X + Math.cos(q) * (50 + 36 * cr + 10 * (k % 2)), Y + Math.sin(q) * (50 + 36 * cr)); ctx.stroke(); } }
        // the shop's printed mark: a sweet in a ring between two rules (no lettering: fingers would cut a word in half)
        ctx.save(); ctx.translate(tip * 0.45, len * 0.54); ctx.globalAlpha = 0.72; ctx.save(); pcSwirl(ctx, 27, 0.3, ['#e0bc88', '#6e1c2a']); ctx.restore(); ctx.strokeStyle = '#6e1c2a'; ctx.lineWidth = 4; ellipse(ctx, 0, 0, 34, 34); ctx.stroke(); ctx.lineWidth = 6; for (const dy of [-52, 52]) { ctx.beginPath(); ctx.moveTo(-rx * 0.6, dy - 4); ctx.quadraticCurveTo(0, dy + 8, rx * 0.6, dy - 4); ctx.stroke(); } ctx.restore();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,240,208,0.8)'; ctx.lineWidth = 3.5; ctx.beginPath(); front.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + 5) : ctx.moveTo(p[0], p[1] + 5)); ctx.stroke();
    }
    ctx.restore();
}

// ================================================================ S2 · the scoop tips; sweets tumble one by one into the cone his other hand holds
const MT2 = { t0: 11.9118, t1: 12.7941, mx: 440, my: 922, rx: 208, ry: 58, clack: 741 / 60, k: 1.0 };
const mt2Pose = t => { const v = track(t, [[11.9118, [566, 540, 178]], [12.03, [552, 556, 160]], [12.16, [550, 562, 150], easeOut], [12.3529, [552, 564, 145]], [12.56, [546, 570, 139]], [12.7941, [542, 572, 135]]]); const d = mtDir(v[2] * mtD); return { grip: [v[0] - MT_BOWL * d[0], v[1] - MT_BOWL * d[1]], th: v[2] * mtD }; };
// the sweets: [landing time, x in the mouth, height in the mouth (+ lower)]
const MTDROP = [[11.990, -96, 52], [12.070, 40, 60], [12.1324, -20, 34], [12.208, 104, 36], [12.268, -120, 16], [741 / 60, 6, 2], [12.425, 112, 8], [12.4742, -66, -10], [12.540, 62, -20], [12.5735, -136, -4], [12.648, 4, -34], [12.6948, 130, -18], [12.752, -80, -40]];
const MTBED = [[-138, 66], [-78, 90], [-12, 102], [52, 94], [118, 70], [-112, 32], [-50, 62], [20, 68], [84, 54], [148, 30], [-160, 20], [-30, 108], [-100, 104], [98, 106]];
function mt2Build() {
    if (MT.s2) return MT.s2;
    const nose = t => { const g = mt2Pose(t); return { p: mtLoc(g.grip, g.th, 1, [-548, -66]), th: g.th }; };
    const list = MTDROP.map(([L, dx, dy], n) => { const E = [MT2.mx + dx, MT2.my + dy]; let T = 0.2, S, v; for (let i = 0; i < 4; i++) { const q = nose(L - T); S = q.p; const d = mtDir(q.th); v = [d[0] * 380, d[1] * 380]; T = (-v[1] + Math.sqrt(v[1] * v[1] + 2 * MTG * Math.max(20, E[1] - S[1]))) / MTG; } const vx = (E[0] - S[0]) / T; return { n, L, R: L - T, T, S, E, vx, vy: v[1], i: (n * 5 + 2) % 12, spin: (hash(n * 3.3) - 0.5) * 26 }; });
    return (MT.s2 = { list });
}
function mt2Stall() {
    return mtSoft('s2stall', W, H, 5, x => {
        mtPost(x, 970, 74, -40, 1300); mtShelf(x, -30, 372, 300, [[96, 126, 216, 2, 8], [226, 104, 176, 3, 11]]);
        mtSeller(x, 420, -24, 1.16); mtAwning(x, 80, 76, 30);
    });
}
function mt2Counter() {
    return mtSoft('s2counter', W, H, 3.5, x => {
        mtCounterTop(x, 1190, 9); mtShade(x, 500, 1420, 420, 90, 0.6);
        pcBag(x, 150, 1680, 1.35, { open: 0.5, a: -0.12, fill: 0.9, seed: 3 }); pcJar(x, 820, 1660, 210, 330, { seed: 15, kind: 2, fill: 0.75 });
    });
}
function mtS2(ctx, t) {
    const S = mt2Build(), u = t - MT2.t0, g = mt2Pose(t);
    ctx.save(); const z = 1.09 + 0.05 * smooth(u / 0.88); ctx.translate(500, 880); ctx.scale(z, z); ctx.translate(-500, -880);
    mtBg(ctx, t, { k: 1.42, px: 330, py: 900, sx: 420, sy: 520, t0: MT2.t0, drift: 12, blur: 9, fy: 1120, seed: 11 });
    ctx.drawImage(mt2Stall(), 0, 0); ctx.fillStyle = 'rgba(16,10,30,0.26)'; ctx.fillRect(0, 0, W, 1190); mtFlicker(ctx, t, 900, 300, 420, 0.3);
    ctx.drawImage(mt2Counter(), 0, 0);
    // the cone: it sinks a hair with every sweet, and most with the clack
    let w = 0, rock = 0; for (const s of S.list) { const v = t - s.L; if (v > 0) { w += (s.n === 5 ? 13 : 5) * Math.exp(-v / 0.07) * Math.sin(v * 46); rock += (s.E[0] - MT2.mx) / 130 * 0.012 * Math.exp(-v / 0.1) * Math.sin(v * 34); } }
    const settle = 14 * smooth(u / 0.88), mx = MT2.mx + 2 * Math.sin(t * 2.3), my = MT2.my + w + settle, rot = -0.045 + rock, shift = [mx - MT2.mx, my - MT2.my];
    const hopt = { s: 1.72, a: -0.08 + rot, roll: 0.26, h: 1, K: 'm', p: KH.live(MTWRAP, t, 0.02), arm: { len: 540, a: -0.26 + rot } };
    const G = KH.pin(hopt, [112, 0, 0], [MT2.mx - 34 + shift[0], 1100 + shift[1]]);
    const inside = c => {
        for (const [i, [dx, dy]] of MTBED.entries()) { const hitted = Math.exp(-Math.abs(t - MT2.clack) / 0.04) * (t > MT2.clack ? 1 : 0); mtCandy(c, mx + dx, my + dy - 6 * hitted * hash(i + 3), 39, (i * 7) % 12, (hash(i) - 0.5) * 6); }
        for (const s of S.list) { if (t < s.L) continue; const v = t - s.L, hop = (s.n === 5 ? 30 : 17) * Math.exp(-v / 0.075) * Math.abs(Math.sin(v * Math.PI / 0.085)), side = Math.sign(s.vx || 1) * 9 * (1 - Math.exp(-v / 0.05)); mtShade(c, s.E[0] + shift[0] + side - 4, s.E[1] + shift[1] + 16, 46, 30, 0.55); mtCandy(c, s.E[0] + shift[0] + side, s.E[1] + shift[1] - hop, 40, s.i, s.spin * s.T - 3 + s.n + s.spin * 0.04 * (1 - Math.exp(-v / 0.05))); }
    };
    mtShade(ctx, mx + 30, 1400, 250, 60, 0.45);
    mtLit(ctx, a => { KH.ks(a); KH.draw(a, [{ G, S: SKD.billy, ink: 2.6, zb: { th: -600 } }, { z: G.at([100, 0, -44])[2], draw: c => mtCone(c, mx, my, rot, { rx: MT2.rx, ry: MT2.ry, len: 480, tip: 36, crush: 0.6, pinch: [[96, 196, 3.0]] }, inside) }], { lt: [0.62, -0.7] });
        KH.sleeve(a, G, PCBC.shirt, { at: 250, cw: 84, cuff: ['#ccc0a6', '#efe6ce', '#786c5a'], lt: [0.62, -0.7] });
    }, { rims: [[-5, 3, '#ffb266', 0.22], [5, 1, '#6c86e0', 0.20]] });
    // the scoop: what is still in it slides to the lip and goes over, one by one
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlBack(ctx));
    const wait = S.list.filter(s => t < s.R), used = new Set();
    for (const s of S.list) {
        if (t >= s.R) continue; const slot = [9, 0, 6, 1, 11, 7, 12, 2, 13, 8, 3, 14, 4][s.n], P = MTSLOT[slot], q = smooth((t - (s.R - 0.17)) / 0.17), slide = easeIn(clamp((t - (s.R - 0.17)) / 0.17), 2);
        const creep = 34 * smooth(u / 0.8), loc = [lerp(P[0] - creep, -548, slide), lerp(P[1], -66, q)]; const p = mtLoc(g.grip, g.th, 1, loc); used.add(slot); mtCandy(ctx, p[0], p[1], 39, s.i, s.spin * s.T * 0 - slide * 3 + s.n);
    }
    for (const j of [5, 10, 15, 16]) { const p = mtLoc(g.grip, g.th, 1, [MTSLOT[j][0] - 34 * smooth(u / 0.8), MTSLOT[j][1]]); mtCandy(ctx, p[0], p[1], 39, j % 12, j - smooth(u) * 1.4); }
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlFront(ctx));
    // in the air
    for (const s of S.list) { if (t < s.R || t >= s.L) continue; const v = t - s.R, x = s.S[0] + s.vx * v + shift[0] * (v / s.T), y = s.S[1] + s.vy * v + 0.5 * MTG * v * v + shift[1] * (v / s.T) ** 2, a = s.spin * v - 3 + s.n, land = smooth((v / s.T - 0.7) / 0.3); mtCandy(ctx, x, y, 40, s.i, a, lerp(0.68 + 0.32 * Math.abs(Math.cos(v * 21 + s.n)), 1, land), s.spin * v * 0.6 * (1 - land)); }
    mtArmScoop(ctx, g.grip, g.th, 1, 0.46, 0.2);
    // the front lip of the cone catches the light again over the sweets that have gone in
    // clacks: sugar sparks
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const s of S.list) { const v = t - s.L, big = s.n === 5; if (v < -1e-3 || v > 0.16) continue; const x = s.E[0] + shift[0], y = s.E[1] + shift[1]; for (let i = 0; i < (big ? 14 : 5); i++) { const h = k => hash(i * 5.3 + s.n * 2.1 + k), an = -Math.PI * (0.05 + 0.9 * h(1)), sp = (big ? 700 : 380) * (0.5 + h(2)); ctx.fillStyle = `rgba(255,236,206,${0.85 * (1 - v / 0.16)})`; ellipse(ctx, x + Math.cos(an) * (30 + sp * v), y + Math.sin(an) * (24 + sp * v) + 2600 * v * v, 2 + 2.4 * h(3), 2 + 2 * h(4)); ctx.fill(); } if (big) glow(ctx, x, y - 14, 90, '#ffe2a8', 0.34 * (1 - v / 0.16)); }
    ctx.restore();
    mtPool(ctx, 640, 760, 1100, 0.55);
    mtMotes(ctx, t, 8, 100, 100, 960, 900, 34, 0.42);
    ctx.restore();
    mtNear(ctx, 's2fg', 12, u * -18, 0, x => { pcJar(x, 1062, 1830, 300, 520, { seed: 6, kind: 1, fill: 0.75 }); });
}

// ================================================================ S3 · three coppers on the counter
// a coin in space: counter plane Y = 0, screen = (540 + X, MT3.y0 + Z sin(al) - Y cos(al))
const MT3 = { t0: 12.7941, t1: 794 / 60, y0: 1000, sa: Math.sin(44 * mtD), ca: Math.cos(44 * mtD), r: 66, th: 12 };
const mt3P = (X, Y, Z) => [540 + X, MT3.y0 + Z * MT3.sa - Y * MT3.ca];
function mtCoinFace(c, n) {
    // unit disc of radius 100: the Queen's head, the legend round it, a beaded rim
    c.fillStyle = lg(c, 70, -90, -60, 90, [[0, '#ffc890'], [0.32, '#d0824a'], [0.66, '#a4592a'], [1, '#64300f']]); ellipse(c, 0, 0, 100, 100); c.fill();
    c.strokeStyle = 'rgba(70,30,8,0.85)'; c.lineWidth = 4; ellipse(c, 0, 0, 88, 88); c.stroke(); c.strokeStyle = 'rgba(255,214,166,0.75)'; c.lineWidth = 2.5; ellipse(c, -1, 2, 88, 88); c.stroke();
    c.fillStyle = 'rgba(255,218,170,0.8)'; for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; ellipse(c, Math.cos(a) * 93.5, Math.sin(a) * 93.5, 2.6, 2.6); c.fill(); }
    // the young head, facing left, hair drawn up into a knot
    const head = () => { c.beginPath(); c.moveTo(-8, -48); c.bezierCurveTo(-28, -44, -30, -28, -30, -16); c.lineTo(-40, -2); c.lineTo(-30, 2); c.lineTo(-33, 9); c.lineTo(-28, 13); c.lineTo(-31, 20); c.bezierCurveTo(-28, 30, -16, 28, -10, 28); c.lineTo(-10, 44); c.quadraticCurveTo(-24, 52, -30, 62); c.quadraticCurveTo(0, 74, 36, 58); c.quadraticCurveTo(24, 46, 18, 36); c.bezierCurveTo(22, 26, 30, 20, 30, 12); c.bezierCurveTo(52, 16, 56, -12, 36, -14); c.bezierCurveTo(36, -36, 16, -52, -8, -48); c.closePath(); };
    c.save(); c.translate(3, -4); head(); c.fillStyle = 'rgba(255,206,150,0.75)'; c.fill(); c.restore(); head(); c.fillStyle = '#b4662e'; c.fill(); c.strokeStyle = 'rgba(66,28,8,0.9)'; c.lineWidth = 3; c.stroke();
    c.lineWidth = 2.4; for (const [a, b, d, e, f, g] of [[-24, -34, -4, -54, 24, -34], [-18, -28, 4, -40, 30, -20], [-6, -22, 12, -24, 22, -4], [-4, -14, 6, -8, 8, 6], [30, -8, 48, -2, 36, 10]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.stroke(); } ellipse(c, -21, -12, 3.4, 2); c.fillStyle = 'rgba(60,24,6,0.9)'; c.fill(); c.beginPath(); c.moveTo(-36, -18); c.quadraticCurveTo(-24, -24, -14, -19); c.stroke();
    c.fillStyle = 'rgba(74,30,6,0.9)'; c.font = '700 16px "Cormorant Garamond"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = n === 1 ? 'VICTORIA D:G:  1854' : 'VICTORIA D:G:  1857';
    for (let i = 0; i < L.length; i++) { const a = Math.PI * 0.72 + i / (L.length - 1) * Math.PI * 1.56; c.save(); c.translate(Math.cos(a) * 75, Math.sin(a) * 75); c.rotate(a + Math.PI / 2); c.fillText(L[i], 0, 0); c.restore(); }
    c.fillStyle = 'rgba(255,240,214,0.55)'; ellipse(c, 44, -52, 30, 11, 0.7); c.fill();
}
// how coin k lies between the fingers whose meeting point is m
const mtHeld = (k, m) => { const i = Math.max(0, k - 1); return { C: [m[0] - 540 - MT3.r * 0.80 - i * 16, (MT3.y0 - (m[1] + MT3.r * 0.30 - i * 26)) / MT3.ca, 0], th: 0.30, ps: 1.9, sp: 0.3 * k }; };
// C centre [X, Y, Z], th tilt from flat, ps azimuth of the normal, spin of the face's picture
function mtCoin(ctx, C, th, ps, spin, n) {
    const R = MT3.r, T = MT3.th, N = [Math.sin(th) * Math.cos(ps), Math.cos(th), Math.sin(th) * Math.sin(ps)];
    const a1 = V.nrm(V.add([1, 0, 0], N, -N[0])), a2 = V.cross(a1, N), e1 = V.add(V.add([0, 0, 0], a1, Math.cos(spin)), a2, Math.sin(spin)), e2 = V.add(V.add([0, 0, 0], a1, -Math.sin(spin)), a2, Math.cos(spin));
    const sv = v => [v[0] * R, (v[2] * MT3.sa - v[1] * MT3.ca) * R], u = sv(e1), w = sv(e2), c = mt3P(...C), off = [-N[0] * T, (-N[2] * MT3.sa + N[1] * MT3.ca) * T];
    const rim = d => [...Array(48)].map((_, i) => { const q = i / 48 * TAU; return [c[0] + u[0] * Math.cos(q) + w[0] * Math.sin(q) + d[0], c[1] + u[1] * Math.cos(q) + w[1] * Math.sin(q) + d[1]]; });
    const path = P => { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
    path(rim(off)); ctx.fillStyle = '#4e2008'; ctx.fill(); ink(ctx, 6);
    for (let k = 6; k >= 1; k--) { path(rim([off[0] * k / 6, off[1] * k / 6])); ctx.fillStyle = lg(ctx, c[0] - R, c[1], c[0] + R, c[1], [[0, '#5a280c'], [0.62, '#a8602e'], [0.82, '#e0a068'], [1, '#7a3c16']]); ctx.fill(); }
    // milling on the edge
    ctx.strokeStyle = 'rgba(50,20,4,0.55)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const q = i / 40 * TAU + spin * 0, p = [c[0] + u[0] * Math.cos(q) + w[0] * Math.sin(q), c[1] + u[1] * Math.cos(q) + w[1] * Math.sin(q)]; if ((p[1] - c[1]) * off[1] < 0) continue; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + off[0], p[1] + off[1]); ctx.stroke(); }
    ctx.save(); ctx.transform(u[0] / 100, u[1] / 100, -w[0] / 100, -w[1] / 100, c[0], c[1]); mtCoinFace(ctx, n); ctx.restore(); path(rim([0, 0])); ink(ctx, 4);
}
const MTC3 = [{ L: 12.8, rel: 12.665, X: -128, Z: 46, ps: 0.4, sp: 0.35, n: 0 }, { L: 775 / 60, rel: 12.822, X: 84, Z: 100, ps: 2.6, sp: -0.5, n: 1 }, { L: 781 / 60, rel: 12.916, X: 10, Z: -66, ps: 1.4, sp: 0.15, n: 2 }];
function mt3Coin(k, t, pinch) {
    const c = MTC3[k], R = MT3.r, T = MT3.th, rel = c.rel, fall = c.L - rel, th0 = 0.62;
    const ctr = (th, h) => R * Math.sin(th) + T * 0.5 * Math.cos(th) + h;
    if (t < rel) return null;
    if (t < c.L) { const v = (t - rel) / fall, H = mtHeld(k, pinch(rel)), Y0 = H.C[1] * MT3.ca, Y1 = ctr(th0, 0) * MT3.ca - c.Z * MT3.sa, sy = lerp(Y0, Y1, v * v), Z = c.Z * v, Y = (sy + Z * MT3.sa) / MT3.ca; return { C: [lerp(H.C[0], c.X - 14, v), Y, Z], th: lerp(H.th, th0, v), ps: lerp(H.ps, c.ps, v), sp: lerp(H.sp, c.sp, v), air: 1, fresh: v < 0.34, h: Math.max(0, Y - ctr(th0, 0)) }; }
    const v = t - c.L, B1 = 0.08, B2 = 0.04, SET = Math.min(0.22, 13.215 - c.L - B1 - B2);   // all three lie flat before the cut
    if (v < B1) { const q = v / B1, h = 4 * 40 * q * (1 - q), th = lerp(th0, 0.38, q); return { C: [c.X - 14 + 18 * q, ctr(th, h), c.Z], th, ps: c.ps + 2.4 * q, sp: c.sp + 0.45 * q, h, air: h > 8 }; }
    if (v < B1 + B2) { const q = (v - B1) / B2, h = 4 * 11 * q * (1 - q), th = lerp(0.38, 0.30, q); return { C: [c.X + 4 + 5 * q, ctr(th, h), c.Z], th, ps: c.ps + 2.4 + 1.6 * q, sp: c.sp + 0.45 + 0.14 * q, h, air: 0 }; }
    // the last spin: the tilt dies, the wobble runs faster and faster, then it lies still
    const q = clamp((v - B1 - B2) / SET), th = 0.30 * Math.pow(1 - q, 0.75), ps = c.ps + 4.0 + 21 * (SET / 0.22) * (1 - Math.sqrt(1 - q * 0.985)), sp = c.sp + 0.59 + 0.3 * easeOut(q);
    return { C: [c.X + 9 + 4 * easeOut(q), ctr(th, 0), c.Z], th, ps, sp, h: 0, air: 0 };
}
function mt3Back() {
    return mtSoft('s3back', W, H, 9, x => { mtPost(x, 40, 86, -40, 620); pcJar(x, 250, 642, 190, 320, { seed: 3, kind: 0, fill: 0.84 }); pcJar(x, 420, 620, 140, 232, { seed: 5, kind: 1, fill: 0.7 }); pcJar(x, 930, 636, 172, 280, { seed: 8, kind: 2, fill: 0.62 }); mtAwning(x, 70, 70, 0); }, false);
}
function mt3Top() {
    return mtCache('s3top', W, H, x => { mtCounterTop(x, 590, 3); x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 590, 0, 900, [[0, '#8a7088'], [1, '#ffffff']]); x.fillRect(0, 590, W, 320); x.restore();
        const b = mkCanvas(W, H), y = b.getContext('2d'); mtShade(y, 262, 812, 150, 40, 0.65); y.save(); y.translate(262, 812); y.rotate(1.9); mtCone(y, 0, -190 * 0.55, 0, { rx: 70, ry: 24, len: 210, tip: 8 }); y.restore();
        for (const [px, py, pr, i] of [[398, 790, 27, 2], [432, 846, 29, 5], [352, 868, 28, 8], [806, 760, 24, 4], [850, 792, 25, 9]]) { mtShade(y, px - 8, py + pr * 0.7, pr * 1.5, pr * 0.7, 0.7); mtCandy(y, px, py, pr, i, i); }
        x.drawImage(mtBlur(b, 1.6), 0, 0); });
}
function mtS3(ctx, t) {
    const u = t - MT3.t0;
    ctx.save(); const z = 1.3 + 0.06 * smooth(u / 0.44); ctx.translate(590, 930); ctx.scale(z, z); ctx.translate(-590, -930);
    mtBg(ctx, t, { k: 1.4, px: 600, py: 940, sx: 560, sy: 330, t0: MT3.t0, drift: -10, blur: 11, folk: false });   // no walkers: behind the jars they would seem to stand on the lids
    ctx.drawImage(mt3Back(), 0, 0); ctx.drawImage(mt3Top(), 0, 0); mtFlicker(ctx, t, 800, 640, 420, 0.22);
    // the customer's fingers: a pinch - thumb on the face of the coins, first finger behind - that lets them go one at a time, then lifts away
    const handAt = q => { const lift = smooth((q - 12.94) / 0.24), back = 1 - smooth((q - 12.66) / 0.13); return [694 - 130 * back + 120 * lift, 792 - 14 * back - 200 * lift + 9 * Math.sin(clamp((q - 12.822) / 0.07) * Math.PI) + 9 * Math.sin(clamp((q - 12.916) / 0.07) * Math.PI)]; };
    const pinchPose = { f: [[-0.02, 0.87, 0.87, 0.70], [0.05, 0.95, 1.05, 0.55], [0.10, 1.10, 1.2, 0.6], [0.16, 1.2, 1.2, 0.6]], th: [0.30, 0.67, 0.10, 0.05, 0.12] };
    const openPose = { f: [[-0.06, 0.50, 0.55, 0.30], [0.05, 0.62, 0.72, 0.34], [0.10, 0.9, 1.05, 0.52], [0.16, 1.0, 1.05, 0.52]], th: [0.82, 0.45, 0.60, 0.04, 0.04] };
    const open = track(t, [[12.79, 0], [12.815, 0], [12.838, 0.42], [12.865, 0.02], [12.91, 0], [12.945, 0.75], [13.08, 1]]);
    const P = handAt(t), lift = smooth((t - 12.94) / 0.24), ha = { s: 2.3, a: 1.92 - 0.16 * lift, roll: -1.0 + 0.18 * lift, h: -1, K: 'm' };
    const G0 = KH.hand(Object.assign({}, ha, { x: 0, y: 0, p: pinchPose })), t4 = G0.tip(4), t0 = G0.tip(0), pads = [(t4[0] + t0[0]) / 2, (t4[1] + t0[1]) / 2], zPads = (t4[2] + t0[2]) / 2;
    const G = KH.hand(Object.assign({}, ha, { x: P[0] - pads[0], y: P[1] - pads[1], p: KH.mix(pinchPose, openPose, open), arm: { len: 540, a: 2.18 - 0.08 * lift } }));
    // contact shadows first, then the coins that are down, then the hand with what it still holds, then the ones clear of it
    const coins = [0, 1, 2].map(k => ({ k, s: mt3Coin(k, t, q => handAt(q)) })).filter(c => c.s).sort((a, b) => a.s.C[2] - b.s.C[2]);
    for (const { s } of coins) { if (s.fresh) continue; const p = mt3P(s.C[0], 0, s.C[2]), h = clamp(s.h / 260); mtShade(ctx, p[0] - 8 - 40 * h, p[1] + 3, MT3.r * (1.3 - 0.4 * h), MT3.r * MT3.sa * (1.14 - 0.4 * h), 0.85 - 0.6 * h); }
    mtShade(ctx, P[0] - 130, 1000, 190, 70, 0.32 * (1 - lift));
    for (const { k, s } of coins) if (!s.air) mtCoin(ctx, s.C, s.th, s.ps, s.sp, k);
    mtLit(ctx, a => {
        const held = c => { for (let k = 2; k >= 1; k--) if (t < MTC3[k].rel) { const H = mtHeld(k, P); mtCoin(c, H.C, H.th, H.ps, H.sp, k); } for (const { k, s } of coins) if (s.fresh) mtCoin(c, s.C, s.th, s.ps, s.sp, k); };
        KH.ks(a); KH.draw(a, [{ G, S: { light: '#eabf9a', base: '#c8906a', dark: '#602e20', blush: '#a84434' }, ink: 2.6 }, { z: zPads, draw: held }], { lt: [0.62, -0.7] });
        KH.sleeve(a, G, ['#4a3628', '#7c6046', '#1c120c'], { at: 52, w: 1.14, cw: 70, cuff: ['#3a2a20', '#66503a', '#160e0a'], lt: [0.62, -0.7] });
    }, { rims: [[-5, 3, '#ffb266', 0.26], [5, 1, '#6c86e0', 0.20]] });
    for (const { k, s } of coins) if (s.air && !s.fresh) mtCoin(ctx, s.C, s.th, s.ps, s.sp, k);
    // the ring of each landing: a glint runs on the rim and the wood under it catches the light
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const c of MTC3) { const v = t - c.L; if (v < 0 || v > 0.16) continue; const p = mt3P(c.X - 6, 20, c.Z), a = 1 - v / 0.16; glow(ctx, p[0] + MT3.r * 0.5, p[1] - MT3.r * 0.3, 46, '#ffe8b8', 0.8 * a * a); glow(ctx, p[0], p[1] + 10, MT3.r * 1.7, '#ffb060', 0.2 * a); ctx.strokeStyle = `rgba(255,248,228,${0.9 * a})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(p[0], p[1], MT3.r * 0.96, MT3.r * MT3.sa * 0.96, 0, -1.35 + 5 * v, -0.35 + 5 * v); ctx.stroke(); }
    ctx.restore();
    mtPool(ctx, 650, 880, 1000, 0.6);
    mtMotes(ctx, t, 12, 100, 100, 900, 800, 26, 0.4);
    ctx.restore();
    mtNear(ctx, 's3fg', 14, -u * 20, u * 8, x => { pcBag(x, 70, 1890, 3.0, { open: 0.8, a: 0.24, fill: 0.9, seed: 4 }); pcJar(x, 1080, 1900, 330, 520, { seed: 6, kind: 0, fill: 0.8 }); });
}

// ================================================================ S4 · the cone passes: his right hand gives, her left hand takes
const MT4 = { t0: 794 / 60, t1: 13.6765 };
const mt4Seller = () => ({ light: '#f4c6a2', base: '#d99a74', dark: '#6e2e22', blush: '#c24a38' });
// the cone's mouth centre and tilt over time (it follows the hand that carries it)
function mt4Cone(t) {
    const v = t - MT4.t0;
    const sag = t > 13.33 ? 26 * Math.exp(-(t - 13.33) / 0.11) * Math.sin((t - 13.33) * 17) : 0, carry = easeInOut(clamp((t - 13.41) / 0.32), 2.2);
    return { x: 734 + 8 * smooth(v / 0.14) + 36 * carry, y: 806 - 8 * smooth(v / 0.07) + sag - 34 * carry, rot: -0.06 + 0.05 * smooth(v / 0.1) + 0.11 * carry - 0.04 * Math.sin(clamp((t - 13.42) / 0.3) * Math.PI) + (sag / 26) * 0.03, carry };
}
const mt4At = (c, q) => { const cs = Math.cos(c.rot), sn = Math.sin(c.rot); return [c.x + q[0] * cs - q[1] * sn, c.y + q[0] * sn + q[1] * cs]; };
function mt4Back() {
    return mtSoft('s4back', W, H, 5, x => {
        mtPost(x, 148, 66, -40, 1300); mtShelf(x, 214, 366, 240, [[60, 108, 184, 1, 3], [176, 96, 150, 2, 9]]);
        mtAwning(x, 76, 72, -46); pcLantern(x, 700, 86, 0.9, 0, { swing: -0.02 });
    });
}
function mt4People() {
    return mtSoft('s4people', W, H, 1.4, x => {
        // he stands on the left of the frame, his customer on the right
        x.save(); x.translate(1090, 300);
        // her shawl over the shoulders
        x.beginPath(); x.moveTo(-60, 270); x.bezierCurveTo(-200, 300, -280, 420, -290, 640); x.bezierCurveTo(-240, 760, -150, 860, -90, 960); x.lineTo(80, 960); x.lineTo(80, 270); x.closePath(); x.fillStyle = lg(x, -280, 320, 40, 800, [[0, '#6a8468'], [0.35, '#3e5440'], [1, '#141e16']]); x.fill(); ink(x, 6);
        x.strokeStyle = 'rgba(14,22,14,0.7)'; x.lineWidth = 9; for (const [a, b, c, d] of [[-90, 320, -220, 620], [-30, 340, -130, 800], [20, 360, -50, 900]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 - 30, (b + d) / 2, c, d); x.stroke(); }
        x.strokeStyle = '#2a3a2c'; x.lineWidth = 5; for (let i = 0; i < 16; i++) { const px = -285 + i * 13, py = 650 + i * 20; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 14, py + 46); x.stroke(); }
        x.restore();
    });
}
function mt4Counter() {
    return mtSoft('s4counter', W, H, 4, x => { mtCounterTop(x, 1330, 13); pcBag(x, 230, 1620, 1.2, { open: 0.5, a: -0.2, fill: 0.9, seed: 7 }); pcBag(x, 880, 1540, 1.1, { open: 0.25, a: 0.1, seed: 5 }); });
}
// a knitted fingerless mitten: over her palm and wrist, the fingers come out of it
function mtMitt(ctx, G) {
    const P = (x, y, z) => G.at([x, y, z]), w = G.K.w;
    const out = [P(-8, -30 * w, 2), P(40, -33 * w, 2), P(78, -42 * w, 2), P(100, -44 * w, 3), P(108, -24 * w, 7), P(112, -4 * w, 8), P(106, 16 * w, 6), P(94, 40 * w, 0), P(52, 40 * w, 0), P(-8, 32 * w, 2)];
    const path = () => { ctx.beginPath(); smoothPath(ctx, out, true, 0.4); };
    path(); const a = P(20, -40, 0), b = P(70, 44, 0); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#8a3440'], [0.5, '#6e1c2a'], [1, '#34091a']]); ctx.fill(); ink(ctx, 3.2);
    ctx.save(); path(); ctx.clip(); ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { const L = [0, 30, 60, 90, 118].map(q => P(q, i * 12 * w, 6)); ctx.strokeStyle = 'rgba(30,4,12,0.55)'; ctx.lineWidth = 3.4; ctx.beginPath(); L.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        for (let k = 0; k < 16; k++) { const p = P(k * 7.6, i * 12 * w + 5, 8), q = P(k * 7.6 + 6, i * 12 * w, 8), r = P(k * 7.6, i * 12 * w - 5, 8); ctx.strokeStyle = 'rgba(220,120,128,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); } }
    ctx.restore();
    // the ribbed edge at the knuckles
    const e = [P(100, -44 * w, 4), P(108, -24 * w, 8), P(112, -4 * w, 9), P(106, 16 * w, 7), P(94, 40 * w, 1)];
    ctx.strokeStyle = '#a8545e'; ctx.lineWidth = 9 * G.s * 0.6; ctx.lineCap = 'round'; ctx.beginPath(); smoothPath(ctx, e, false, 0.5); ctx.stroke(); ctx.strokeStyle = 'rgba(30,4,12,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); smoothPath(ctx, e, false, 0.5); ctx.stroke();
}
function mtS4(ctx, t) {
    const u = t - MT4.t0, c = mt4Cone(t);
    ctx.save(); const z = 1.015 + 0.035 * smooth(u / 0.44); ctx.translate(560, 900); ctx.scale(z, z); ctx.translate(-560, -900);
    mtBg(ctx, t, { k: 1.4, px: 640, py: 920, sx: 560, sy: 600, t0: MT4.t0, drift: 16, blur: 9, fy: 1120, seed: 21 });
    ctx.drawImage(mt4Back(), 0, 0); mtFlicker(ctx, t, 700, 220, 380, 0.32); ctx.drawImage(mt4People(), 0, 0);
    // the two faces: he beams at her; she looks down at what she has bought and smiles
    const q = smooth((t - 13.3) / 0.2), FL = { x: 0.55, rim: '#ffc27a', rimK: 1.05, amb: '#2a1830', sh: 1.15, glint: '#ffe2b0' };
    const soft = window.SOFTTEETH; window.SOFTTEETH = true;
    const hy = 338 - 8 * Math.sin(clamp((t - 13.3) / 0.25) * Math.PI), ry = 432 + 6 * smooth((t - 13.28) / 0.2);
    // the same man as in his own scenes (the merchant painter's torso), in his own units: one frame for body, both arms and the hand
    const K = 0.86 / MRHS, br = Math.sin(t * 2.15 + 0.4), Bm = { x: 0, y: 0, tilt: 0.012 * q, tw: 0.12, shL: 4 + 3 * br, shR: 8 + 3 * br, br, sway: 5 * Math.sin((t - 13.3) * 9) * q, apr: 2 * br };
    const Mx = 96 - 30 * Bm.tw * K, My = 338 + 760 * K, F = mrFrameOf(Bm), P = (sx, sy) => [(sx - Mx) / K, (sy - My) / K], man = k => { k.translate(Mx, My); k.scale(K, K); };
    ctx.save(); man(ctx);
    mrShirt(ctx, Bm, F); mrNeck(ctx, Bm, F, 30 * Bm.tw, -760 + (hy - 338) / K, 0.04);
    mrUpper(ctx, { S: mrShoulder(Bm, F, -1), E: P(-90, 1070), ez: 0, side: -1 });
    mrVest(ctx, Bm, F, t); mrApron(ctx, Bm, F, t); mrCravat(ctx, Bm, F, 30 * Bm.tw); ctx.restore();
      mtLocal(ctx, 'mtHbilly', -190, 20, 580, 580, a => pcBillyHead(a, 96, hy, 0.86, Object.assign({}, mixP(PCB_.pleased, PCB_.broad, q), { yaw: 0.34 - 0.04 * q, pitch: 0.05 + 0.05 * Math.sin(clamp((t - 13.35) / 0.25) * Math.PI), roll: 0.04, lookX: 0.55, lookY: 0.2 + 0.2 * (1 - q), blink: gzBlink(t + 0.4, 2, 3.1) }), FL, t));
      mtLocal(ctx, 'mtHrose', 700, 60, 580, 800, a => mtBon(() => dsHead(a, 'mtcust', 986, ry, 0.84, Object.assign({}, { smile: 0.3, cheek: 0.3, lidU: 0.86, lidL: 0.2, browOut: 0.2, browIn: 0.1 }, { smile: lerp(0.3, 0.72, q), cheek: lerp(0.3, 0.7, q), yaw: -0.42, pitch: 0.16 - 0.06 * q, roll: -0.05 - 0.03 * q, lookX: -0.55, lookY: 0.62, blink: gzBlink(t, 9, 2.7) }), Object.assign({}, FL, { x: -0.5 }), t)));
    window.SOFTTEETH = soft;
    ctx.drawImage(mt4Counter(), 0, 0);
    // ---- the pass. Her fingers close on the paper (794 ...), the weight goes over, he opens his and lays his hand back on the counter
    const close = track(t, [[13.2333, 0.55], [13.262, 0.82], [13.30, 1, easeOut], [13.7, 1.05]]);
    const let_ = smooth((t - 13.305) / 0.075), away = easeInOut(clamp((t - 13.335) / 0.26), 2);
    // his arm nearest her: shoulder -> elbow -> wrist, the BACK of the hand to us, fingers across the front of the cone, thumb behind
    const c0 = mt4Cone(Math.min(t, 13.32)), gripS = mt4At(c0, [-62, 176]);
    const hs = { s: MRKS, a: -0.10 + c0.rot * 0.5, roll: 0.26, h: 1, K: 'm', p: MTWRAP }, G0 = KH.pin(hs, [112, 0, 0], P(gripS[0] - 26 * let_, gripS[1] + 6 * let_));
    const W0 = [Mx + G0.wrist[0] * K, My + G0.wrist[1] * K], Wm = [506, 1150], Wr1 = [452, 1286], bz = (k, i) => (1 - k) * (1 - k) * W0[i] + 2 * k * (1 - k) * Wm[i] + k * k * Wr1[i];
    const Wh = [bz(away, 0), bz(away, 1)], Eh = [lerp(372, 344, away), lerp(1084, 1128, away)];
    const Wu = P(...Wh), H = { x: Wu[0], y: Wu[1], z: 0, a: lerp(hs.a, 0.24, away), roll: lerp(0.26, 0.08, away), pitch: 0, h: 1, p: KH.live(KH.mix(MTWRAP, MTLOOSE, let_), t, 0.02) };
    const A = mrArmE(mrShoulder(Bm, F, 1), P(...Eh), H, 1);
    // her arm: from her own shoulder under the shawl, elbow out, the sleeve the colour of her dress
    const come = 1 - smooth((t - 13.2333) / 0.03), wg = mt4At(c, [68, 92]), herPin = [wg[0] + 4 * come, wg[1]];
    const Sher = [940, 712], Eher = [986 + 14 * c.carry, 1096 - 26 * c.carry];
    const hh = { s: 1.04 / K, a: Math.PI + 0.50 + c.rot * 0.5, roll: -0.26, h: -1, K: 'f', p: KH.mix(MTLOOSE, MTWRAP, close) };
    const Gh0 = KH.pin(hh, [112, 0, 0], P(...herPin)), Wg = [Mx + Gh0.wrist[0] * K, My + Gh0.wrist[1] * K], da = Math.atan2(Wg[1] - Eher[1], Wg[0] - Eher[0]);
    const Gw = KH.pin(Object.assign({}, hh, { arm: { len: 16, a: da } }), [112, 0, 0], P(...herPin));
    const sweets = cx => { const r = rngFrom(9); [[-64, 6], [-24, 16], [20, 18], [62, 8], [-44, -12], [0, -6], [40, -14], [-16, -30]].forEach(([dx, dy], i) => { const jig = t > 13.33 ? 7 * Math.exp(-(t - 13.33) / 0.1) * Math.sin((t - 13.33) * 40 + i * 2) : 0, p = mt4At(c, [dx, dy + jig]); mtCandy(cx, p[0], p[1], 27, (i * 5) % 12, r() * 6); }); };
    const green = ['#3e5440', '#6a8468', '#172016'];
    mtShade(ctx, c.x + 10, 1352, 190, 38, 0.34);
    if (away > 0.3) mtShade(ctx, 610, 1384, 170, 34, 0.66 * smooth((away - 0.3) / 0.6));
    ctx.save(); man(ctx); mrUpper(ctx, A); ctx.restore();
    mtLit(ctx, a => {
        const m0 = a.getTransform();
        a.save(); man(a); KH.ks(a);
        KH.draw(a, [{ G: A.G, S: SKD.billy, ink: 2.6, zb: { th: -600 } }, { G: Gw, S: { light: '#eec2a0', base: '#cf9674', dark: '#653126', blush: '#b44c3c' }, ink: 2.4, over: mtMitt, zb: { th: -600 } },
            { z: -36, draw: cx => { cx.save(); cx.setTransform(m0); mtCone(cx, c.x, c.y, c.rot, { rx: 112, ry: 34, len: 350, tip: 18, crush: 0.45 + 0.55 * clamp((t - 13.235) / 0.04), pinch: [[72, 96, Math.PI], ...(t < 13.34 ? [[-64, 186, 0]] : [])] }, sweets); cx.restore(); } }], { lt: [0.62, -0.7] });
        mrForeEnd(a, A, { noHair: true });
        a.restore();
        // her sleeve, one piece from the shoulder, and the fold of the shawl over its head
        const we = [Wg[0] - Math.cos(da) * 20, Wg[1] - Math.sin(da) * 20];
        const hg = ['#4c6a4e', '#86a67e', '#1e2e22'];
        mtUpperArm(a, Sher, Eher, 58, 48, hg, [Sher[0] - 20, Sher[1]]); mtForeArm(a, Eher, we, 48, 33, hg, '#5a7854');
        a.beginPath(); a.moveTo(Sher[0] - 92, Sher[1] - 6); a.bezierCurveTo(Sher[0] - 60, Sher[1] - 70, Sher[0] + 40, Sher[1] - 84, Sher[0] + 130, Sher[1] - 40); a.bezierCurveTo(Sher[0] + 100, Sher[1] + 26, Sher[0] + 60, Sher[1] + 70, Sher[0] + 34, Sher[1] + 118); a.bezierCurveTo(Sher[0] - 6, Sher[1] + 58, Sher[0] - 52, Sher[1] + 30, Sher[0] - 92, Sher[1] - 6); a.closePath(); a.fillStyle = lg(a, Sher[0] + 100, Sher[1] - 70, Sher[0] - 60, Sher[1] + 80, [[0, green[1]], [0.45, green[0]], [1, green[2]]]); a.fill(); ink(a, 4.5);
        a.strokeStyle = col(green[2], 0.75); a.lineWidth = 6; a.lineCap = 'round'; for (const [dx0, dy0, dx1, dy1] of [[-60, -16, 20, 70], [-4, -52, 46, 40]]) { a.beginPath(); a.moveTo(Sher[0] + dx0, Sher[1] + dy0); a.quadraticCurveTo(Sher[0] + (dx0 + dx1) / 2 + 12, Sher[1] + (dy0 + dy1) / 2 - 8, Sher[0] + dx1, Sher[1] + dy1); a.stroke(); }
    }, { rims: [[-5, 3, '#ffb266', 0.22], [5, 1, '#6c86e0', 0.18]] });
    mtPool(ctx, 620, 800, 1100, 0.55);
    mtMotes(ctx, t, 31, 100, 200, 900, 800, 30, 0.42);
    ctx.restore();
    mtNear(ctx, 's4fg', 13, u * 22, 0, x => { pcJar(x, -10, 1840, 330, 540, { seed: 2, kind: 3, fill: 0.7 }); pcJar(x, 1090, 1900, 300, 420, { seed: 12, kind: 1, fill: 0.8 }); });
}

// ================================================================ S5 · two children
Object.assign(SKD, { mtbert: { light: '#f8d8c0', base: '#e8b494', dark: '#86443a', blush: '#d4584c' }, mtposy: { light: '#fbe0ca', base: '#efc0a2', dark: '#8c4a3e', blush: '#dc6058' } });
Object.assign(HRD, { mtbert: ['#1e1008', '#48280f', '#8a5a2a'], mtposy: ['#5e3a14', '#a8742e', '#e8bc66'] });
Object.assign(SKD, { mtcust: { light: '#eec2a0', base: '#cf9674', dark: '#653126', blush: '#b44c3c' } });
Object.assign(HRD, { mtcust: ['#140d0c', '#32221c', '#6e5040'] });
JF.mtcust = jfP({ hairFn: 'jr', age: 44, hs: 1.0, skin: SKD.mtcust, hair: HRD.mtcust, iris: ['#160e08', '#4c321e', '#8e6640'], hw: 152, crown: -216, chin: 202, jaw: 1.02, ex: 59, ew: 31.5, eh: 0.86, ir: 15, by: -45, bw: 10.5, bl: 0.96, ny: 82, nw: 1.16, my: 135, mw: 49, lip: ['#a45a4c', '#70342e'], lipT: 0.82, freckles: 0, lash: 0.34, neck: 70, ear: 0.4 }, { cut: 'plain', hat: 'bonnet' });
const mtBon = fn => { const a = BON.c, b = BON.rib; BON.c = ['#4a3222', '#86644a', '#1a0e06']; BON.rib = ['#3a5a46', '#6a9074', '#122018']; fn(); BON.c = a; BON.rib = b; };
JF.mtbert = jfP({ hairFn: 'mtbert', age: 8, hs: 0.92, skin: SKD.mtbert, hair: HRD.mtbert, iris: ['#140b06', '#4a2e1a', '#96683c'], hw: 150, crown: -232, chin: 188, jaw: 0.86, ex: 63, ew: 37.5, eh: 1.06, ir: 18.5, by: -52, bw: 9, bl: 0.92, ny: 71, nw: 0.86, my: 118, mw: 44, lip: ['#c6766a', '#944a44'], lipT: 0.92, freckles: 28, lash: 0.3, ear: 1, neck: 50 }, { cut: 'bert' });
JF.mtposy = jfP({ hairFn: 'mtposy', age: 7, hs: 0.9, skin: SKD.mtposy, hair: HRD.mtposy, iris: ['#0e1a2c', '#3c6490', '#9ac0dc'], hw: 150, crown: -236, chin: 180, jaw: 0.78, ex: 66, ew: 39, eh: 1.14, ir: 20, by: -55, bw: 6, bl: 0.9, ny: 66, nw: 0.76, my: 111, mw: 40, lip: ['#d0787a', '#a44a52'], lipT: 1.0, freckles: 8, lash: 0.6, ear: 0, neck: 46 }, { cut: 'posy' });
GZ_HAIR.mtbert = {
    back(ctx, P, C, e, Lt, t) { const hc = P.hair, w = P.hw, off = -C.sa * 36, B = [[0, P.crown + 6], [96, P.crown + 24], [w + 2, -130], [w + 16, -40], [w + 4, 40], [w - 46, 74]], L = [...B, ...B.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x + off, y]); gzPath(ctx, L, true, 0.5); hairFillJ(ctx, [cm(hc[0], '#000000', 0.1), hc[0], cm(hc[1], hc[2], 0.2)], 140, -220, -140, 40); ink(ctx, 3); },
    front(ctx, P, C, e, Lt, t, H) {
        const hc = P.hair, w = P.hw, lx = Lt.x ?? 0.5, r = rngFrom(21), sw = e.sway || [0, 0];
        // tousled locks out from under the cap: a fringe swept to one side and short side locks
        for (let i = 0; i < 13; i++) { const u = i / 12, x = lerp(-w * 0.82, w * 0.8, u), a = gzP(C, x, -178 + 26 * Math.abs(u - 0.5), 126 - 56 * (2 * u - 1) ** 2), b = gzP(C, x + 26 + 22 * r(), -124 - 30 * r() + 26 * (2 * u - 1) ** 2, 130 - 56 * (2 * u - 1) ** 2); jfLock(ctx, a, [b[0] + sw[0] * 0.12, b[1] + sw[1] * 0.1], 30, hc, { seed: i + 300, belly: -0.22, strands: 3, lit: (u - 0.5) * lx > 0 ? 0.7 : 0.3 }); }
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = gzP(C, s * w * (0.9 + 0.03 * i), -140 + i * 26, 60), b = gzP(C, s * w * (1.02 + 0.03 * r()), -80 + i * 34, 52); jfLock(ctx, a, [b[0] + sw[0] * 0.2, b[1]], 26, hc, { seed: i + 340 + s, belly: s * 0.24, strands: 3, lit: s * lx > 0 ? 0.65 : 0.28 }); }
        // the flat cloth cap, pushed back a little
        const M = (x, y, z) => { const q = hatMap(C, P, Object.assign({}, e, { hatTilt: 0.16 }))(x * 1.02, y + 22, z); return q; };
        jrDome(ctx, M, HATS.cap(lx, ['#5a4636', '#96805e', '#221810']));
        { const b = M(0, 150, 24); ctx.fillStyle = '#4a3828'; ellipse(ctx, b[0], b[1], 13, 9); ctx.fill(); ink(ctx, 2.5); for (const s of [-0.7, 0.05, 0.75]) line(ctx, [M(0, 148, 24), M(s * 120, 116, 130), M(s * 176, 58, 110)], 2.6, 'rgba(30,20,12,0.6)'); }
    } };
// a plait: overlapping chevrons along a curve, a ribbon, a brush of hair
function mtPlait(ctx, P, w0, hc, o = {}) {
    const n = o.n || 8, at = u => mtCrAt(P, u), tie = [at(1)];
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1.55) / n, a = at(u0), b = at(Math.min(1, u1)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = w0 * (1 - 0.34 * u0), s = i % 2 ? 1 : -1;
        const leaf = () => { ctx.beginPath(); ctx.moveTo(a[0] - nx * w * 0.2 * s, a[1] - ny * w * 0.2 * s); ctx.bezierCurveTo(a[0] + nx * w * 0.72 * s, a[1] + ny * w * 0.72 * s, b[0] + nx * w * 0.6 * s, b[1] + ny * w * 0.6 * s, b[0] - nx * w * 0.14 * s, b[1] - ny * w * 0.14 * s); ctx.bezierCurveTo(b[0] - nx * w * 0.4 * s, b[1] - ny * w * 0.4 * s - w * 0.12, a[0] - nx * w * 0.5 * s + dx * 0.3, a[1] - ny * w * 0.5 * s + dy * 0.3, a[0] - nx * w * 0.2 * s, a[1] - ny * w * 0.2 * s); ctx.closePath(); };
        leaf(); ctx.fillStyle = lg(ctx, a[0] + nx * w * s, a[1] + ny * w * s, b[0] - nx * w * 0.4 * s, b[1], [[0, cm(hc[1], hc[2], 0.55)], [0.5, hc[1]], [1, cm(hc[0], hc[1], 0.3)]]); ctx.fill(); ink(ctx, 2.8);
        ctx.save(); leaf(); ctx.clip(); ctx.strokeStyle = col(hc[0], 0.7); ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(a[0] + nx * w * 0.14 * k, a[1] + ny * w * 0.14 * k); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + nx * w * (0.4 * s + 0.12 * k), (a[1] + b[1]) / 2 + ny * w * (0.4 * s + 0.12 * k), b[0] + nx * w * 0.08 * k, b[1] + ny * w * 0.08 * k); ctx.stroke(); } ctx.restore(); }
    const e = tie[0], q = at(0.92), an = Math.atan2(e[1] - q[1], e[0] - q[0]) - Math.PI / 2, sw = o.sw || 0;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(e[0] - w0 * 0.2, e[1]); ctx.quadraticCurveTo(e[0] + (i - 1.5) * w0 * 0.3 + sw, e[1] + w0 * 0.7, e[0] + (i - 1.5) * w0 * 0.26 + sw * 1.4, e[1] + w0 * (1.0 + 0.1 * (i % 2))); ctx.quadraticCurveTo(e[0] + (i - 1.5) * w0 * 0.1, e[1] + w0 * 0.5, e[0] + w0 * 0.2, e[1]); ctx.closePath(); ctx.fillStyle = i % 2 ? hc[1] : cm(hc[0], hc[1], 0.5); ctx.fill(); ink(ctx, 2); }
    if (o.ribbon !== false) { ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(an); const c = ['#3e5440', '#7e9c74', '#16221a']; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * w0 * 0.3, -w0 * 0.55, s * w0 * 1.1, -w0 * 0.5, s * w0 * 0.95, 0); ctx.bezierCurveTo(s * w0 * 1.1, w0 * 0.42, s * w0 * 0.4, w0 * 0.3, 0, 0); ctx.fillStyle = lg(ctx, 0, -w0 * 0.4, 0, w0 * 0.3, [[0, c[1]], [0.5, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 2.8); ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(s * w0 * 0.3 + sw, w0 * 0.5, s * w0 * 0.55 + sw * 1.3, w0 * 1.0); ctx.lineTo(s * w0 * 0.2 + sw, w0 * 0.86); ctx.closePath(); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 2.4); } ellipse(ctx, 0, 1, w0 * 0.22, w0 * 0.24); ctx.fillStyle = c[0]; ctx.fill(); ink(ctx, 2.6); ctx.restore(); }
}
const mtCrAt = (P, u) => { const n = P.length - 1, f = clamp(u, 0, 0.99999) * n, i = Math.floor(f), k = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], h = j => { const m0 = (c[j] - a[j]) * 0.5, m1 = (d[j] - b[j]) * 0.5, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * b[j] + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * c[j] + (k3 - k2) * m1; }; return [h(0), h(1)]; };
GZ_HAIR.mtposy = {
    back(ctx, P, C, e, Lt, t) { const hc = P.hair, w = P.hw, off = -C.sa * 40, B = [[0, P.crown - 30], [100, P.crown - 14], [w + 14, -140], [w + 24, -34], [w + 8, 56], [w - 50, 112], [0, 130]], L = [...B, ...B.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x + off, y]); gzPath(ctx, L, true, 0.5); hairFillJ(ctx, [cm(hc[0], '#000000', 0.1), cm(hc[0], hc[1], 0.6), cm(hc[1], hc[2], 0.3)], 150, -240, -150, 100); ink(ctx, 3); },
    front(ctx, P, C, e, Lt, t, H) {
        const hc = P.hair, w = P.hw, cr = P.crown, lx = Lt.x ?? 0.5, S = P.skin, r = rngFrom(52), sw = e.sway || [0, 0];
        const top = [[-(w + 2), 20, 30], [-(w + 10), -56, 8], [-(w + 7), -134, 0], [-w * 0.88, -198, 0], [-w * 0.52, cr - 16, 6], [-16, cr - 30, 10], [0, cr - 22, 10], [16, cr - 30, 10], [w * 0.52, cr - 16, 6], [w * 0.88, -198, 0], [w + 7, -134, 0], [w + 10, -56, 8], [w + 2, 20, 30]];
        const hl = [[w * 0.93, 16, 62], [w * 0.94, -46, 66], [w * 0.78, -112, 102], [w * 0.44, -148, 126], [w * 0.14, -160, 136], [-2, -182, 138], [-w * 0.2, -158, 136], [-w * 0.5, -146, 124], [-w * 0.8, -110, 100], [-w * 0.94, -46, 66], [-w * 0.93, 16, 62]];
        const O = top.map(([x, y, z]) => gzH(C, x, y, z)), I = hl.map(([x, y, z]) => gzP(C, x, y, z)), cap = () => gzPath(ctx, O.concat(I), true, 0.5);
        ctx.save(); ctx.filter = 'blur(8px)'; line(ctx, I.slice(1, -1).map(p => [p[0], p[1] + 12]), 18, col(S.dark, 0.3)); ctx.restore();
        cap(); ctx.fillStyle = lg(ctx, lx * 170, cr - 40, -lx * 150, 0, [[0, cm(hc[1], hc[2], 0.65)], [0.45, hc[1]], [1, hc[0]]]); ctx.fill(); ink(ctx, 2.8);
        ctx.save(); cap(); ctx.clip(); const root = gzP(C, 0, cr - 14, 92); for (const s of [-1, 1]) for (let i = 0; i < 34; i++) { const u = i / 33, a = [root[0] + s * 3, root[1] + u * 60 + r() * 6], b = gzP(C, s * lerp(w * 0.34, w * 1.02, Math.sqrt(u)), lerp(-186, 16, u ** 1.3), lerp(128, 46, u)), m = gzP(C, s * lerp(w * 0.34, w * 1.04, u), lerp(-196, -98, u ** 1.2), lerp(132, 56, u)); ctx.strokeStyle = i % 4 === 0 ? col(hc[2], s * lx > 0 ? 0.75 : 0.4) : i % 4 === 2 ? col(cm(hc[0], '#000000', 0.3), 0.55) : col(hc[1], 0.7); ctx.lineWidth = 1.6 + r() * 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke(); } ctx.restore();
        line(ctx, [gzP(C, 0, cr - 12, 92), gzP(C, 1, cr + 26, 130), gzP(C, -2, -180, 140)], 3.4, col(cm(S.base, S.dark, 0.35), 0.9));
        for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, u = r(), a = gzP(C, s * lerp(6, w * 0.9, u), lerp(-176, -84, u * u), 128 - 60 * u), l = 20 + 30 * r(); ctx.strokeStyle = col(hc[2], 0.8); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0] + s * l * 0.5, a[1] + l * 0.1, a[0] + s * l * 0.5 + sw[0] * 0.2, a[1] + l * 0.8); ctx.stroke(); }
        // two plaits from behind the ears down over her shawl, swinging late
        for (const s of [-1, 1]) { const a = gzP(C, s * w * 0.92, -10, 40), sx = sw[0] * (s < 0 ? 1.0 : 0.7), sy = sw[1]; mtPlait(ctx, [a, [a[0] + s * 34 + sx * 0.2, a[1] + 92 + sy * 0.2], [a[0] + s * 30 + sx * 0.6, a[1] + 204 + sy * 0.5], [a[0] + s * 46 + sx, a[1] + 316 + sy * 0.8]], 58, hc, { n: 8, sw: sx * 0.3 }); }
    } };
// a child's sleeve in the jacket's own cloth. The UPPER arm grows out of the shoulder (no line across its head), drawn before the hand;
// the FOREARM is drawn after it, lies over the upper arm at the bent elbow and ends in a cuff. c = [cloth, light, dark]
function mtUpperArm(ctx, S, E, r0, r1, c, body) {
    const dx = E[0] - S[0], dy = E[1] - S[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], a = Math.atan2(dy, dx), path = () => { ctx.beginPath(); ctx.moveTo(S[0] + n[0] * r0, S[1] + n[1] * r0); ctx.lineTo(E[0] + n[0] * r1, E[1] + n[1] * r1); ctx.arc(E[0], E[1], r1, a + Math.PI / 2, a - Math.PI / 2, true); ctx.lineTo(S[0] - n[0] * r0, S[1] - n[1] * r0); ctx.closePath(); };
    const out = Math.sign((E[0] - body[0]) * n[0]) || 1;
    ctx.save(); ctx.translate(-out * 11, 10); ctx.fillStyle = 'rgba(12,8,14,0.30)'; path(); ctx.fill(); ctx.restore();
    path(); ctx.fillStyle = lg(ctx, body[0] + 180, body[1], body[0] - 180, body[1] + 300, [[0, c[1]], [0.42, c[0]], [1, c[2]]]); ctx.fill();
    ctx.strokeStyle = col(INK, 0.9); ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    // the outer line runs from the shoulder; the one that lies on the body only from the armpit down
    for (const sd of [out, -out]) { const q = sd === out ? 0.02 : 0.30; ctx.beginPath(); ctx.moveTo(S[0] + n[0] * sd * r0 + dx * q, S[1] + n[1] * sd * r0 + dy * q); ctx.lineTo(E[0] + n[0] * sd * r1, E[1] + n[1] * sd * r1); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(E[0], E[1], r1, a - Math.PI / 2, a + Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = col(c[2], 0.75); ctx.lineWidth = 5; for (const [u, k] of [[0.72, 0.8], [0.86, -0.6]]) { const p = [S[0] + dx * u, S[1] + dy * u]; ctx.beginPath(); ctx.moveTo(p[0] + n[0] * r1 * k, p[1] + n[1] * r1 * k); ctx.quadraticCurveTo(p[0] + dx * 0.06, p[1] + dy * 0.06, p[0] - n[0] * r1 * k * 0.1 + dx * 0.09, p[1] - n[1] * r1 * k * 0.1 + dy * 0.09); ctx.stroke(); }
}
function mtForeArm(ctx, E, Wr, r1, r2, c, cuff) {
    const dx = Wr[0] - E[0], dy = Wr[1] - E[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], L = n[0] * 0.62 - n[1] * 0.72 < 0 ? -1 : 1, path = () => { ctx.beginPath(); capsule(ctx, [E[0], E[1], r1], [Wr[0], Wr[1], r2], 0); };
    ctx.save(); ctx.translate(-12, 12); ctx.fillStyle = 'rgba(12,8,14,0.32)'; path(); ctx.fill(); ctx.restore();
    path(); ctx.strokeStyle = col(INK, 0.92); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke();
    const m = [(E[0] + Wr[0]) / 2, (E[1] + Wr[1]) / 2]; path(); ctx.fillStyle = lg(ctx, m[0] + n[0] * L * r1, m[1] + n[1] * L * r1, m[0] - n[0] * L * r1, m[1] - n[1] * L * r1, [[0, c[1]], [0.45, cm(c[0], c[1], 0.2)], [1, cm(c[0], c[2], 0.7)]]); ctx.fill();
    ctx.lineCap = 'round'; ctx.strokeStyle = col(c[2], 0.85); for (const [q, k, lw] of [[0.10, 0.9, 6], [0.22, -0.8, 5], [0.34, 0.6, 4]]) { const p = [E[0] + dx * q, E[1] + dy * q]; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(p[0] + n[0] * r1 * k, p[1] + n[1] * r1 * k); ctx.quadraticCurveTo(p[0] + u[0] * 16, p[1] + u[1] * 16, p[0] - n[0] * r1 * k * 0.05 + u[0] * 22, p[1] - n[1] * r1 * k * 0.05 + u[1] * 22); ctx.stroke(); }
    if (cuff) { const q = [Wr[0] - u[0] * 24, Wr[1] - u[1] * 24], w0 = r2 + 7, w1 = r2 + 5, z = [Wr[0] + u[0] * 8, Wr[1] + u[1] * 8]; ctx.beginPath(); ctx.moveTo(q[0] + n[0] * w0, q[1] + n[1] * w0); ctx.quadraticCurveTo(q[0] - u[0] * 9, q[1] - u[1] * 9, q[0] - n[0] * w0, q[1] - n[1] * w0); ctx.lineTo(z[0] - n[0] * w1, z[1] - n[1] * w1); ctx.quadraticCurveTo(z[0] + u[0] * 10, z[1] + u[1] * 10, z[0] + n[0] * w1, z[1] + n[1] * w1); ctx.closePath(); ctx.fillStyle = cuff; ctx.fill(); ink(ctx, 3.6); }
}
// the seller's own shirt sleeve coming up from our side of the counter: the turned-back roll at E, the cloth running on down to Far
function mtShirtSleeve(ctx, E, Far, r0, r1) {
    const dx = Far[0] - E[0], dy = Far[1] - E[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], P = (d, k) => [E[0] + u[0] * d + n[0] * k, E[1] + u[1] * d + n[1] * k], c = ['#d8cdb6', '#f6eeda', '#7e7468'];
    ctx.beginPath(); ctx.moveTo(...P(20, r0 + 4)); ctx.quadraticCurveTo(...P(l * 0.4, r1 * 0.96), ...P(l, r1)); ctx.lineTo(...P(l, -r1)); ctx.quadraticCurveTo(...P(l * 0.4, -r1 * 0.96), ...P(20, -r0 - 4)); ctx.closePath(); ctx.fillStyle = lg(ctx, ...P(120, r1), ...P(120, -r1), [[0, c[2]], [0.4, c[0]], [0.75, c[1]], [1, c[0]]]); ctx.fill(); ink(ctx, 4.6);
    ctx.strokeStyle = col(c[2], 0.8); ctx.lineCap = 'round'; for (const [d, k, lw] of [[84, 0.8, 7], [140, -0.7, 6], [236, 0.5, 6]]) { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...P(d, r0 * k * 1.3)); ctx.quadraticCurveTo(...P(d + 34, r0 * k * 0.4), ...P(d + 46, -r0 * k * 0.3)); ctx.stroke(); }
    // the roll: a soft band of turned cloth with two folds
    ctx.beginPath(); ctx.moveTo(...P(-6, r0 + 10)); ctx.quadraticCurveTo(...P(-20, 0), ...P(-4, -r0 - 10)); ctx.quadraticCurveTo(...P(22, -r0 - 20), ...P(50, -r0 - 9)); ctx.quadraticCurveTo(...P(38, 0), ...P(48, r0 + 9)); ctx.quadraticCurveTo(...P(22, r0 + 20), ...P(-6, r0 + 10)); ctx.closePath(); ctx.fillStyle = lg(ctx, ...P(20, r0 + 14), ...P(20, -r0 - 14), [[0, c[2]], [0.45, c[0]], [1, c[1]]]); ctx.fill(); ink(ctx, 4.6);
    ctx.strokeStyle = col(c[2], 0.85); ctx.lineWidth = 4.5; for (const d of [10, 30]) { ctx.beginPath(); ctx.moveTo(...P(d, r0 + 4)); ctx.quadraticCurveTo(...P(d - 14, 0), ...P(d + 2, -r0 - 2)); ctx.stroke(); }
}
// a hand placed by what it touches, its short forearm pointing where the sleeve comes from: returns the hand and where the sleeve must end
function mtKid(opt, pinFn, at, elbow) {
    const G0 = pinFn(Object.assign({}, opt, { arm: { len: 14, a: 0 } }), at), A = Math.atan2(G0.wrist[1] - elbow[1], G0.wrist[0] - elbow[0]);
    const G = pinFn(Object.assign({}, opt, { arm: { len: 14, a: A } }), at);
    return { G, wr: [G.wrist[0] - Math.cos(A) * 22, G.wrist[1] - Math.sin(A) * 22] };
}
// a child's trunk from the neck down behind the counter. (cx, ny) the pit of the neck
function mtTorso(ctx, cx, ny, br, c) {
    const x = cx, y = ny - br;
    const path = () => { ctx.beginPath(); ctx.moveTo(x - 56, y - 18); ctx.bezierCurveTo(x - 100, y + 4, x - 152, y + 10, x - 172, y + 62); ctx.bezierCurveTo(x - 188, y + 150, x - 150, y + 300, x - 158, y + 640); ctx.lineTo(x + 158, y + 640); ctx.bezierCurveTo(x + 150, y + 300, x + 188, y + 150, x + 172, y + 62); ctx.bezierCurveTo(x + 152, y + 10, x + 100, y + 4, x + 56, y - 18); ctx.quadraticCurveTo(x, y + 8, x - 56, y - 18); ctx.closePath(); };
    path(); ctx.fillStyle = lg(ctx, x + 180, y, x - 180, y + 300, [[0, c[1]], [0.42, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 4.5);
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = col(c[2], 0.7); ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 112, y + 130); ctx.quadraticCurveTo(x + s * 92, y + 260, x + s * 108, y + 400); ctx.stroke(); } ctx.restore();
}
function mtNeck(ctx, cx, top, bot, S) { ctx.beginPath(); ctx.moveTo(cx - 48, top); ctx.bezierCurveTo(cx - 44, bot - 40, cx - 46, bot - 20, cx - 62, bot + 10); ctx.lineTo(cx + 62, bot + 10); ctx.bezierCurveTo(cx + 46, bot - 20, cx + 44, bot - 40, cx + 48, top); ctx.closePath(); ctx.fillStyle = lg(ctx, cx, top, cx, bot, [[0, cm(S.base, S.dark, 0.66)], [0.6, cm(S.base, S.dark, 0.3)], [1, S.base]]); ctx.fill(); ink(ctx, 3); }
const MT5 = { t0: 13.6765, t1: 14.1176, press: 834 / 60 };
function mtS5(ctx, t) {
    const u = t - MT5.t0, T = MT5.press;
    ctx.save(); const z = 1.02 + 0.045 * smooth(u / 0.44); ctx.translate(560, 920); ctx.scale(z, z); ctx.translate(-560, -920);
    mtBg(ctx, t, { k: 1.25, px: 540, py: 950, sx: 540, sy: 700, t0: MT5.t0, drift: -12, blur: 7, fy: 1110, fs: 1.05, seed: 9 });
    ctx.drawImage(mtSoft('s5stall', W, H, 4, x => { mtPost(x, -34, 66, -40, 1420); mtPost(x, 1044, 70, -40, 1420); mtAwning(x, 168, 92, 14); pcLantern(x, 958, 196, 0.95, 0, { swing: 0.04 }); }), 0, 0);
    mtFlicker(ctx, t, 958, 316, 340, 0.34);
    mtShade(ctx, 540, 1020, 580, 430, 0.34);
    const Lt = { x: 0.55, rim: '#ffc27a', rimK: 1.05, amb: '#2a1830', sh: 1.05, glint: '#ffe2b0' };
    // ---- the girl (left): waits, then up on her toes with her forearm coming up to meet it; it lands; eyes screwed shut with joy, she draws it in
    const reach = smoother(span(t, 13.66, 13.862)), got = smooth((t - T) / 0.09), bliss = smooth((t - T - 0.035) / 0.11), pull = smoother(span(t, 13.955, 14.12));
    const toes = -34 * smooth((t - 13.70) / 0.14) + 20 * smooth((t - 13.93) / 0.14), dip = t > T ? 22 * Math.exp(-(t - T) / 0.07) * Math.sin((t - T) * 34) : 0, shrug = 16 * bliss * (1 - 0.4 * smooth((t - 14.05) / 0.07));
    const gx = 296 + 26 * reach - 12 * pull, gy = 712 + toes, gs = 0.9, gny = gy + 180 * gs + 60;
    // ---- the boy (right): has his; lifts it to look, turns it, one brow up - then grins across at her and bounces
    const lift = pcSettle(t, 13.685, 0.17, 0.09), grin = smooth((t - 13.955) / 0.09), hopB = -28 * Math.sin(clamp((t - 13.975) / 0.135) * Math.PI) - 8 * Math.sin(clamp((t - 13.70) / 0.14) * Math.PI);
    const bx = 796, by = 650 + hopB, bs = 0.9, bny = by + 188 * bs + 62;
    const gFace = mixP({ smile: 0.22, cheek: 0.2, open: 0.24 + 0.22 * reach, upper: 0, lidU: 1.12 + 0.14 * reach, lidL: 0.02, browIn: 0.45, browOut: 0.4, pupil: 1.35 }, { smile: 0.98, cheek: 1.0, open: 0.22, upper: 0.2, lidU: 0.42, lidL: 0.95, browIn: 0.35, browOut: 0.6, pupil: 1.2 }, bliss);
    const bFace = mixP({ smile: 0.08, cheek: 0.15, open: 0, press: 0.5, upper: 0, lidU: 0.78, lidL: 0.3, browOutL: 0.8, browInL: 0.25, browInR: -0.3, browPinch: 0.3, pupil: 1.1 }, { smile: 0.96, cheek: 0.9, open: 0.38, press: 0, upper: 0.25, lidU: 0.96, lidL: 0.34, browOut: 0.6, browIn: 0.25, pupil: 1.3 }, grin);
    const boy = Object.assign({}, bFace, { yaw: lerp(-0.10, -0.34, grin), pitch: lerp(0.17, 0.02, grin), roll: lerp(0.11 * smooth((t - 13.76) / 0.15), -0.05, grin), lookX: lerp(-0.45 - 0.1 * Math.sin((t - 13.8) * 9), -0.92, grin), lookY: lerp(0.85, 0.12, grin), sway: [0, hopB * -0.6] });
    const girl = Object.assign({}, gFace, { yaw: lerp(0.30, 0.14, bliss), pitch: lerp(0.14 - 0.10 * reach, 0.08, bliss), roll: lerp(0.07 * reach, -0.15, bliss), lookX: 0.68, lookY: lerp(0.66, 0.55, reach), blink: 0, sway: [13 * Math.sin((t - T) * 17) * (t > T ? Math.exp(-(t - T) / 0.2) : 0) + 8 * reach, -toes * 0.6], wet: 0.1 });
    // ---- the arms that act: shoulder, a bent elbow out in the open, forearm, hand
    const pinch = { f: [[-0.02, 0.87, 0.87, 0.70], [0.05, 0.95, 1.05, 0.55], [0.10, 1.10, 1.2, 0.6], [0.16, 1.2, 1.2, 0.6]], th: [0.30, 0.67, 0.10, 0.05, 0.12] };
    const pads = G => { const p = G.TH.J[2], q = G.F[0].J[3]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; };
    // the boy's left hand (on our right) brings his sweet up under his chin, the elbow out to the side
    const bSweet = [lerp(870, 806, lift) - 4 * grin, lerp(1150, 896, lift) + hopB * 0.7 + 30 * grin];
    const bShoulder = [bx + 116, bny + 92 - 8 * lift], bElbow = [lerp(962, 996, lift), lerp(1268, 1184, lift) + hopB * 0.5];
    const boyArm = mtKid({ s: 0.95, a: lerp(-2.55, -2.28, lift), roll: -1.0 + 0.25 * Math.sin(clamp((t - 13.84) / 0.16) * Math.PI), h: -1, K: 'k', p: pinch }, (o, at) => KH.pinF(o, pads, at), bSweet, bElbow);
    // the girl's left hand (on our right of her): her forearm comes up to meet it, palm up; the fingers close over the gift and she draws it to her
    const palmAt = [lerp(lerp(528, 560, reach), 500, pull), lerp(lerp(1196, 1012, reach), 1058, pull) + dip + toes * 0.35];
    const cupO = { f: [[-0.06, 0.16, 0.24, 0.14], [0.0, 0.20, 0.28, 0.18], [0.06, 0.26, 0.32, 0.20], [0.14, 0.32, 0.36, 0.22]], th: [0.86, 0.18, 0.95, 0.04, 0.04] };
    const curl = { f: [[-0.04, 0.58, 0.82, 0.50], [0, 0.70, 0.92, 0.54], [0.05, 0.78, 0.96, 0.56], [0.12, 0.86, 0.96, 0.56]], th: [0.62, 0.42, 0.7, 0.26, 0.26] };
    const gShoulder = [gx + 112, gny + 92 - shrug], gElbow = [lerp(lerp(420, 428, reach), 404, pull), lerp(lerp(1296, 1228, reach), 1260, pull) + toes * 0.3 + dip * 0.4];
    const girlArm = mtKid({ s: 1.0, a: lerp(-0.34, -0.62, reach) - 0.18 * pull, roll: Math.PI + 0.5, pitch: 0.15, h: -1, K: 'k', p: KH.keys(t, [[13.7, KH.mix(cupO, curl, 0.25)], [13.83, cupO], [T + 0.03, cupO], [T + 0.17, curl]], 0.012) }, (o, at) => KH.pin(o, [72, 0, -18], at), palmAt, gElbow);
    const soft = window.SOFTTEETH; window.SOFTTEETH = true;
    mtKidHead(ctx, 'mtbert', bx, by, bs, boy, Lt, t, { only: 'back' }); mtKidHead(ctx, 'mtposy', gx, gy, gs, girl, Lt, t, { only: 'back' });
    const green = ['#3e5440', '#74906a', '#1a2a1c'], slate = ['#413a5c', '#6c648c', '#1c182c'];
    mtLit(ctx, a => {
        // ---- the boy: neck, jacket, collar, neckcloth, the arm that hangs
        mtNeck(a, bx + 4, by + 90, bny - 14, SKD.mtbert);
        a.save(); a.translate(bx, bny + 420); a.rotate(0.028 * lift - 0.03 * grin); a.translate(-bx, -bny - 420);
        mtTorso(a, bx, bny, 3 * Math.sin(t * 5) + lift * 8, green);
        for (const s of [-1, 1]) { poly(a, [[bx + s * 6, bny - 4], [bx + s * 72, bny - 30], [bx + s * 92, bny + 14], [bx + s * 24, bny + 44]]); a.fillStyle = s > 0 ? '#f4ecd8' : '#c8bea8'; a.fill(); ink(a, 3.5); poly(a, [[bx + s * 92, bny - 8], [bx + s * 118, bny + 40], [bx + s * 80, bny + 62], [bx + s * 100, bny + 80], [bx + s * 8, bny + 240], [bx + s * 24, bny + 50]]); a.fillStyle = s > 0 ? '#547055' : '#2e4030'; a.fill(); ink(a, 3.5); }
        poly(a, [[bx - 20, bny + 8], [bx + 20, bny + 8], [bx + 14, bny + 40], [bx + 34, bny + 104], [bx + 2, bny + 82], [bx - 30, bny + 112], [bx - 14, bny + 40]]); a.fillStyle = '#8a2a38'; a.fill(); ink(a, 3.5);
        for (let i = 0; i < 3; i++) { a.fillStyle = rg(a, bx - 3, bny + 270 + i * 72, 1, 14, [[0, '#e8c890'], [0.6, '#8a6434'], [1, '#34200c']]); ellipse(a, bx, bny + 274 + i * 72, 12, 12); a.fill(); ink(a, 2.6); }
        a.restore();
        mtUpperArm(a, [bx - 116, bny + 92], [bx - 168 - 8 * grin, 1640], 50, 40, green, [bx, bny]); mtUpperArm(a, bShoulder, bElbow, 52, 43, green, [bx, bny]);
        // ---- the girl: neck, slate dress, the mustard shawl crossed over it, the arm that hangs
        mtNeck(a, gx - 6, gy + 86, gny - 16, SKD.mtposy);
        a.save(); a.translate(gx, gny + 420); a.rotate(-0.04 * reach + 0.035 * bliss); a.translate(-gx, -gny - 420);
        mtTorso(a, gx, gny, 3 * Math.sin(t * 5.4 + 2) + shrug, slate);
        mtUpperArm(a, [gx - 112, gny + 92 - shrug], [gx - 160 + 10 * bliss, 1640], 46, 38, slate, [gx, gny]); mtUpperArm(a, gShoulder, gElbow, 49, 41, slate, [gx, gny]);
        poly(a, [[gx - 46, gny - 14], [gx, gny + 34], [gx + 46, gny - 14], [gx + 20, gny - 20], [gx - 20, gny - 20]]); a.fillStyle = '#f2ead8'; a.fill(); ink(a, 3);
        const shawl = () => { a.beginPath(); a.moveTo(gx - 58, gny - 20); a.bezierCurveTo(gx - 134, gny + 2, gx - 172, gny + 50, gx - 182, gny + 148); a.bezierCurveTo(gx - 116, gny + 172, gx - 56, gny + 214, gx + 4, gny + 280); a.bezierCurveTo(gx + 66, gny + 210, gx + 118, gny + 178, gx + 182, gny + 150); a.bezierCurveTo(gx + 172, gny + 50, gx + 134, gny + 2, gx + 58, gny - 20); a.bezierCurveTo(gx + 40, gny + 30, gx + 18, gny + 50, gx, gny + 62); a.bezierCurveTo(gx - 18, gny + 50, gx - 40, gny + 30, gx - 58, gny - 20); a.closePath(); };
        shawl(); a.fillStyle = lg(a, gx + 180, gny, gx - 180, gny + 240, [[0, '#f0c862'], [0.42, '#c8922e'], [1, '#5e3a10']]); a.fill(); ink(a, 4.5);
        a.save(); shawl(); a.clip(); a.strokeStyle = 'rgba(94,54,14,0.45)'; a.lineWidth = 3; for (let i = -9; i <= 9; i++) { a.beginPath(); a.moveTo(gx + i * 34 - 80, gny - 30); a.lineTo(gx + i * 34 + 80, gny + 300); a.stroke(); a.beginPath(); a.moveTo(gx + i * 34 + 80, gny - 30); a.lineTo(gx + i * 34 - 80, gny + 300); a.stroke(); }
        a.strokeStyle = 'rgba(80,42,8,0.8)'; a.lineWidth = 9; for (const [x0, y0, x1, y1] of [[-70, 20, -10, 236], [-128, 40, -100, 156], [80, 20, 30, 236], [136, 50, 108, 156]]) { a.beginPath(); a.moveTo(gx + x0, gny + y0); a.quadraticCurveTo(gx + (x0 + x1) / 2 - 14, gny + (y0 + y1) / 2, gx + x1, gny + y1); a.stroke(); } a.restore();
        a.strokeStyle = '#a8741e'; a.lineWidth = 6; a.lineCap = 'round'; for (let i = 0; i <= 24; i++) { const q = i / 24, px = lerp(gx - 178, gx + 178, q), py = gny + 150 + 128 * Math.pow(1 - Math.abs(q - 0.5) * 2, 1.25); a.beginPath(); a.moveTo(px, py); a.quadraticCurveTo(px + 5 * Math.sin(t * 9 + i), py + 20, px + 9 * Math.sin(t * 9 + i - 0.8) - toes * 0.3, py + 36); a.stroke(); }
        a.restore();
    }, { rims: [[-6, 3, '#ffb266', 0.28], [6, 2, '#6c86e0', 0.24]] });
    mtKidHead(ctx, 'mtbert', bx, by, bs, boy, Lt, t, { back: false });
    mtKidHead(ctx, 'mtposy', gx, gy, gs, girl, Lt, t, { back: false });
    window.SOFTTEETH = soft;
    const Gg = girlArm.G;
    mtLit(ctx, a => { KH.ks(a);
        KH.draw(a, [{ G: boyArm.G, S: SKD.mtbert, ink: 2.4 }, { z: boyArm.G.at(pads(boyArm.G))[2], draw: c => mtCandy(c, bSweet[0], bSweet[1], 36, 3, -0.4 + lift * 0.6 + 3.2 * smooth((t - 13.83) / 0.16)) }], { lt: [0.62, -0.7], layer: 0 });
        mtForeArm(a, bElbow, boyArm.wr, 43, 31, green, '#d8ccb0');
        KH.draw(a, [{ G: Gg, S: SKD.mtposy, ink: 2.4 }], { lt: [0.62, -0.7], layer: 0 });
        mtForeArm(a, gElbow, girlArm.wr, 41, 30, slate, '#f2ead8');
    }, { rims: [[-4, 3, '#ffb266', 0.18], [4, 2, '#6c86e0', 0.18]] });
    // ---- the counter between us and them
    ctx.drawImage(mtSoft('s5counter', W, H, 2.5, x => { mtCounterTop(x, 1404, 17); pcBag(x, 920, 1786, 1.5, { open: 0.6, a: 0.16, fill: 0.9, seed: 2 }); pcJar(x, 250, 1790, 200, 320, { seed: 10, kind: 1, fill: 0.75 }); pcJar(x, 470, 1820, 170, 250, { seed: 13, kind: 2, fill: 0.7 }); }), 0, 0);
    // ---- his hand with the sweet: up from our side of the counter, over hers, presses, opens, draws back
    const press = [palmAt[0] + 2, palmAt[1] - 16];
    const come = track(t, [[13.6765, [612, 1256]], [13.79, [584, 1000], smooth], [T, press, easeIn], [T + 0.035, [press[0] + 1, press[1] + 13], easeOut], [T + 0.09, [600, 1034]], [14.14, [668, 1350], smooth]]);
    const inPalm = smooth((t - T - 0.02) / 0.05), sweetAt = [lerp(come[0], palmAt[0] + 4, inPalm), lerp(come[1], palmAt[1] - 12, inPalm)], held5 = t < T + 0.09;
    const letgo = smooth((t - T - 0.02) / 0.07);
    const Gv = KH.pinF({ s: 1.2, a: -1.66 + 0.14 * letgo, roll: -1.0, h: 1, K: 'm', p: KH.mix(pinch, KH.P.relax, letgo), arm: { len: 520, a: -1.50 } }, pads, come);
    if (inPalm > 0) mtShade(ctx, sweetAt[0] - 4, sweetAt[1] + 14, 44 * inPalm, 27 * inPalm, 0.5 * inPalm);
    if (!held5) { mtCandy(ctx, sweetAt[0], sweetAt[1], 36, 7, 0.5 + 0.2 * got); KH.ks(ctx); KH.draw(ctx, [{ G: Gg, S: SKD.mtposy, ink: 2.4, only: (id, j) => id !== 'p' && id !== 'w' && id !== 'th' && j >= 2 }], { lt: [0.62, -0.7], layer: 0 }); }
    mtLit(ctx, a => { KH.ks(a);
        KH.draw(a, [{ G: Gv, S: SKD.billy, ink: 2.6 }, { z: held5 ? Gv.at(pads(Gv))[2] : -1e4, draw: c => { if (held5) mtCandy(c, sweetAt[0], sweetAt[1], 36, 7, 0.5 + (T - Math.min(t, T)) * 2 + 0.2 * got); } }], { lt: [0.62, -0.7] });
        const A = Gv.o.arm.a, ux = -Math.cos(A), uy = -Math.sin(A), w = Gv.wrist, E = [w[0] + ux * 300, w[1] + uy * 300], Far = [w[0] + ux * 900, w[1] + uy * 900];
        mtShirtSleeve(a, E, Far, 58, 104);
    }, { rims: [[-4, 3, '#ffb266', 0.2]] });
    // a soft bloom as it lands in her hand
    { const v = t - T; if (v >= 0 && v < 0.16) glow(ctx, press[0], press[1], 100, '#ffd080', 0.18 * (1 - v / 0.16)); }
    mtPool(ctx, 640, 720, 1100, 0.5);
    mtMotes(ctx, t, 44, 60, 240, 960, 800, 40, 0.45);
    ctx.restore();
    mtNear(ctx, 's5fg', 12, u * -26, 0, x => { pcJar(x, 24, 1880, 300, 440, { seed: 9, kind: 0, fill: 0.8 }); });
}

// ================================================================ shots
sh(MT1.t0, MT1.t1, (ctx, t) => mtS1(ctx, t), { grade: 'warm', vig: 0.62 });
sh(MT2.t0, MT2.t1, (ctx, t) => mtS2(ctx, t), { grade: 'warm', vig: 0.62 });
sh(MT3.t0, MT3.t1, (ctx, t) => mtS3(ctx, t), { grade: 'warm', vig: 0.66 });
sh(MT4.t0, MT4.t1, (ctx, t) => mtS4(ctx, t), { grade: 'warm', vig: 0.62 });
sh(MT5.t0, MT5.t1, (ctx, t) => mtS5(ctx, t), { grade: 'warm', vig: 0.58 });
function montageInit() { mt1Build(); mt2Build(); mtPlate(8); mtPlate(9); mtPlate(11); mtPlate(7); }
