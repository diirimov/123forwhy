// ============================================================================
// THE POISONED CANDY · painter C · the selling montage, V2. Every global starts with mt / MT. Times in this file are V1's (shV1 adds PCOFF).
//   S1 the scoop bites the heap and lifts it heaped      S2 the sweets slide to the lip and tumble into a paper cone (clack on 741)
//   S4 the cone passes over the girl's head from his hand to hers (her fingers close 13.0147, the weight goes over 13.2353)
// One batch of sweets (pcCandy), one size (pcCandyR of the hand in the shot). All motion is a pure function of t: keys, and tiny
// deterministic simulations made once (the loose load in the scoop, the sweets that fall).
// ============================================================================
'use strict';
const MTG = 16000;                                                   // gravity, px/s² (close-up scale)
const MT = { c: {}, sims: {} };
const mtCache = (key, w, h, paint) => MT.c[key] || (MT.c[key] = (() => { const c = mkCanvas(w, h); paint(c.getContext('2d'), c); return c; })());
const mtBlur = (src, r, pad = 0) => { const c = mkCanvas(src.width, src.height), x = c.getContext('2d'); if (pad) x.drawImage(src, -r * 2, -r * 2, src.width + r * 4, src.height + r * 4); x.filter = `blur(${r}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; return c; };
const mtSoft = (key, w, h, r, paint, pad) => MT.c[key] || (MT.c[key] = (() => { const c = mkCanvas(w, h); paint(c.getContext('2d')); return mtBlur(c, r, pad); })());
const mtDir = a => [Math.cos(a), Math.sin(a)];
const mtD = Math.PI / 180;
// ---------------------------------------------------------------- the film's ONE sweet (pcCandy of pc_candy.js) seen from a little above, so that its
// rounded sugar edge shows below. Sprites are made on first use, one per turn step and tilt step: the swirl turns, the gloss stays with the lantern.
const MTSPR = {}, MTSR = 62, MTTX = [-0.7, -0.35, 0, 0.35, 0.7], MTTY = [-0.95, -0.7, -0.45, -0.2, 0.15, 0.5];
function mtSprite(kr, kx, ky) {
    const key = (kr * 10 + kx) * 10 + ky; if (MTSPR[key]) return MTSPR[key];
    const c = mkCanvas(176, 176), x = c.getContext('2d'); pcCandy(x, 88, 84, MTSR, { rot: kr / 36 * TAU, tx: MTTX[kx], ty: MTTY[ky], lit: -0.6, refl: 0.35 });
    return (MTSPR[key] = c);
}
const mtNearest = (L, v) => { let b = 0; for (let i = 1; i < L.length; i++) if (Math.abs(L[i] - v) < Math.abs(L[b] - v)) b = i; return b; };
// (x, y) the middle of its top face, r its radius; rot turns the swirl; tum != null: it is in the air and tumbles (tum = its phase)
const mtCandy = (ctx, x, y, r, i, rot = 0, tum = null) => {
    const kr = ((Math.round((rot + i * 0.53) / TAU * 36) % 36) + 36) % 36, air = tum != null;
    const c = mtSprite(kr, mtNearest(MTTX, air ? 0.38 * Math.sin(tum * 0.9 + i) : 0), mtNearest(MTTY, air ? -0.45 + 0.35 * Math.sin(tum * 0.7 + i * 2.1) : -0.45)), k = r / MTSR;
    ctx.drawImage(c, x - 88 * k, y - 84 * k, 176 * k, 176 * k);
};
// fine sugar dust: a little puff of powder for every knock [t0, x, y, strength]
function mtDust(ctx, t, list) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let e = 0; e < list.length; e++) { const [q, x, y, k] = list[e], v = t - q; if (v <= 0 || v > 0.34) continue; const fade = (1 - v / 0.34) ** 1.6;
        for (let i = 0, n = Math.round(5 + 9 * k); i < n; i++) { const h = j => hash(e * 7.7 + i * 3.1 + j), a = -Math.PI * (-0.1 + 1.2 * h(1)), sp = (90 + 420 * h(2)) * (0.6 + k), d = sp * (1 - Math.exp(-v * 11)) / 11;
            ctx.fillStyle = `rgba(255,240,214,${(0.35 + 0.45 * h(3)) * fade})`; ellipse(ctx, x + Math.cos(a) * d + (h(4) - 0.5) * 30, y + Math.sin(a) * d + 520 * v * v, 1.1 + 2.2 * h(5) * fade, 1 + 1.8 * h(6) * fade); ctx.fill(); }
        glow(ctx, x, y - 6, 46 + 110 * v, '#ffe6c0', 0.16 * k * fade); }
    ctx.restore();
}
const mtShade = (ctx, x, y, rx, ry, a) => { ctx.fillStyle = rg(ctx, x, y, 0, rx, [[0, `rgba(16,6,8,${a})`], [0.6, `rgba(16,6,8,${a * 0.6})`], [1, 'rgba(16,6,8,0)']]); ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore(); };

// the face rig blurs its soft shadows: on a canvas only as large as the head that costs a fifth of what it costs on the frame
function mtLocal(ctx, key, x, y, w, h, fn) {
    const m = ctx.getTransform(), X = Math.floor(m.a * x + m.e), Y = Math.floor(m.d * y + m.f), Wd = Math.ceil(m.a * w) + 2, Hd = Math.ceil(m.d * h) + 2, c = pooled(key, Wd, Hd), k = c.getContext('2d');
    k.save(); k.beginPath(); k.rect(0, 0, Wd, Hd); k.clip(); k.setTransform(m.a, 0, 0, m.d, m.e - X, m.f - Y); fn(k); k.restore();   // clipped: pooled canvases only grow
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, X, Y); ctx.restore();
}
const mtKidHead = (ctx, id, x, y, s, face, Lt, t, o) => mtLocal(ctx, 'mtH' + id + (o.only || 'f'), x - 320 * s, y - 440 * s, 640 * s, 960 * s, k => dsHead(k, id, x, y, s, face, Lt, t, o));

// a near soft layer that drifts: painted with a margin of 120 px all round so that no edge ever shows
const mtNear = (ctx, key, r, dx, dy, paint) => ctx.drawImage(mtSoft(key, W + 240, H + 240, r, x => { x.translate(120, 120); paint(x); }), dx - 120, dy - 120);

// litLayer composites at identity: carry the shot's own camera into it
// box [x, y, w, h] (shot units): the same edge lights worked on a canvas no larger than what they light (litLayer takes the whole frame each time)
function mtLit(ctx, draw, L, box) {
    const m = ctx.getTransform(); if (!box) { litLayer(ctx, a => { a.setTransform(m); draw(a); }, L); return; }
    const X = Math.max(0, Math.floor(m.a * box[0] + m.e)), Y = Math.max(0, Math.floor(m.d * box[1] + m.f)), Wd = Math.min(W, Math.ceil(m.a * (box[0] + box[2]) + m.e)) - X, Hd = Math.min(H, Math.ceil(m.d * (box[1] + box[3]) + m.f)) - Y; if (Wd <= 0 || Hd <= 0) return;
    const A = pooled('mtLitA', Wd, Hd), a = A.getContext('2d'); a.save(); a.beginPath(); a.rect(0, 0, Wd, Hd); a.clip(); a.setTransform(m.a, m.b, m.c, m.d, m.e - X, m.f - Y); draw(a); a.restore();
    const rims = (L.rims || []).map(([dx, dy, c, al, bl], i) => { const B = pooled('mtLitB' + i, Wd, Hd), b = B.getContext('2d'); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'destination-out'; if (bl) b.filter = `blur(${bl}px)`; b.drawImage(A, dx, dy); b.filter = 'none'; b.globalCompositeOperation = 'source-in'; b.fillStyle = c; b.fillRect(0, 0, Wd, Hd); return [B, al]; });
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'lighter'; for (const [B, al] of rims) { a.globalAlpha = al; a.drawImage(B, 0, 0); } a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(A, X, Y); ctx.restore();
}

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
// ---------------------------------------------------------------- the sweets loose in the bowl: a small deterministic simulation, run once into a table.
// It works in scoop space; gravity and the scoop's own acceleration turn with the steel, so the load shifts and knocks when it bites and lifts and
// slides to the lip as the scoop tips. Two layers (far, near) so that the pile has depth.
const MTF = [[-620, -80], [-556, -58], [-500, -36], [-440, -18], [-370, -10], [-310, -12], [-262, -22], [-226, -36], [-190, -76]];
const mtFloor = x => { let i = 0; while (i < MTF.length - 2 && x > MTF[i + 1][0]) i++; const a = MTF[i], b = MTF[i + 1]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };
const MTXB = -212, MTGS = 10500;                                      // the back wall of the bowl; gravity inside it
const mtInv = (grip, th, p) => { const a = th - Math.PI, c = Math.cos(a), s = Math.sin(a), X = p[0] - grip[0], Y = p[1] - grip[1]; return [X * c + Y * s, -X * s + Y * c]; };
// cfg: t0, t1, pre (settling time before t0), pose(t), items [{r, layer, add, at: screen point | loc: scoop point, v}], gate(t): x of the closed lip or
// null, out [{t}]: releases over the lip (the foremost sweet goes), kicks [t]: the foremost is jolted loose
function mtSim(cfg) {
    const DT = 1 / 600, HZ = 240, n0 = cfg.t0 - cfg.pre, N = Math.ceil((cfg.t1 + 0.02 - n0) / DT);
    const P = cfg.items.map((q, i) => ({ q, i, r: q.r, layer: q.layer, x: 0, y: 0, vx: 0, vy: 0, a: q.a || 0, st: 0, free: false, taken: false }));
    const frames = [], knocks = [], spills = [], kicks = (cfg.kicks || []).map(t => ({ t }));
    const C = t => { const g = cfg.pose(clamp(t, cfg.t0, cfg.t1)); return mtLoc(g.grip, g.th, 1, [-380, -30]); };
    const front = () => { let b = null; for (const p of P) if (p.st === 1 && !p.taken && (!b || p.x - p.layer * 8 < b.x - b.layer * 8)) b = p; return b; };
    let next = n0, lastKnock = -1;
    for (let step = 0; step <= N; step++) {
        const t = n0 + step * DT, g = cfg.pose(Math.max(t, cfg.t0)), a = g.th - Math.PI, co = Math.cos(a), si = Math.sin(a), h = 1 / 50;
        let Ax = 0, Ay = 0; if (t > cfg.t0) { const c0 = C(t - h), c1 = C(t), c2 = C(t + h); Ax = (c2[0] - 2 * c1[0] + c0[0]) / (h * h); Ay = (c2[1] - 2 * c1[1] + c0[1]) / (h * h); const m = Math.hypot(Ax, Ay), top = 0.85 * MTGS; if (m > top) { Ax *= top / m; Ay *= top / m; } }
        const gx = -Ax, gy = MTGS - Ay, lx = gx * co + gy * si, ly = -gx * si + gy * co;
        for (const p of P) if (p.st === 0 && t >= p.q.add) { p.st = 1; const loc = p.q.at ? mtInv(g.grip, g.th, p.q.at) : p.q.loc; p.x = clamp(loc[0], -505, -250); p.y = p.q.at ? Math.min(mtFloor(p.x) - p.r * 0.4, Math.max(loc[1], -210)) : loc[1]; p.vx = (p.q.v || [0, 0])[0]; p.vy = (p.q.v || [0, 0])[1]; }
        for (const k of kicks) if (!k.done && t >= k.t) { k.done = true; const p = front(); if (p) { p.free = true; p.taken = true; p.vx = -1500; p.vy = -520; p.y -= 8; } }
        for (const o of cfg.out || []) {
            if (!o.p && t >= o.t - 0.08) { o.p = front(); if (o.p) { o.p.taken = true; o.p.free = true; o.p.vx = -560; o.p.vy = -90; } }
            if (o.p && !o.S && t >= o.t) { o.S = mtLoc(g.grip, g.th, 1, [Math.min(o.p.x, -500), o.p.y]); o.a = o.p.a; o.i = o.p.i; o.p.st = 2; }
        }
        for (const p of P) { if (p.st !== 1) continue; p.px = p.x; p.py = p.y; const damp = 1 - 3.2 * DT; p.vx = (p.vx + lx * DT) * damp; p.vy = (p.vy + ly * DT) * damp; p.x += p.vx * DT; p.y += p.vy * DT; p.touch = false; }
        const gate = cfg.gate ? cfg.gate(t) : null;
        for (let it = 0; it < 3; it++) {
            for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.st !== 1) continue;
                for (let j = i + 1; j < P.length; j++) { const q = P[j]; if (q.st !== 1 || q.layer !== p.layer) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01, min = (p.r + q.r) * 0.82; if (d >= min) continue;
                    const nx = dx / d, ny = dy / d, push = (min - d) * 0.5; if (it === 0) { const rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (rel > 330 && t > lastKnock + 0.018 && t > cfg.t0) { lastKnock = t; knocks.push({ t, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, k: clamp((rel - 250) / 900) }); } }
                    p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push; p.touch = q.touch = true; } }
            for (const p of P) { if (p.st !== 1) continue; const f = mtFloor(p.x) - p.r * 0.30, back = MTXB - p.r * 0.75;
                if (p.y > f && !(p.free && p.x < -530)) { p.y = f; p.touch = true; } if (p.x > back) { p.x = back; p.touch = true; }
                if (gate != null && !p.free && p.x < gate) p.x = gate; }
        }
        for (const p of P) { if (p.st !== 1) continue; p.vx = (p.x - p.px) / DT; p.vy = (p.y - p.py) / DT; const sp = Math.hypot(p.vx, p.vy); if (sp > 2600) { p.vx *= 2600 / sp; p.vy *= 2600 / sp; }
            if (p.touch) { p.vx *= 1 - 7 * DT; if (Math.abs(p.vx) < 90 && Math.abs(lx) < 0.34 * Math.abs(ly)) p.vx *= 0.82; p.a += (p.x - p.px) / p.r; }
            if (p.x < -578 || p.y < -520) { p.st = 2; const S = mtLoc(g.grip, g.th, 1, [p.x, p.y]), c0 = C(t - h), c2 = C(t + h); spills.push({ t, i: p.i, r: p.r, a: p.a, x: S[0], y: S[1], vx: p.vx * co - p.vy * si + (c2[0] - c0[0]) / (2 * h), vy: p.vx * si + p.vy * co + (c2[1] - c0[1]) / (2 * h) }); } }
        if (t >= next - 1e-6) { next += 1 / HZ; const F = new Float32Array(P.length * 4); P.forEach((p, i) => { F[i * 4] = p.x; F[i * 4 + 1] = p.y; F[i * 4 + 2] = p.a; F[i * 4 + 3] = p.st; }); frames.push(F); }
    }
    const get = t => { const f = clamp((t - n0) * HZ, 0, frames.length - 1.001), i = Math.floor(f), k = f - i, A = frames[i], B = frames[i + 1], out = [];
        for (let j = 0; j < P.length; j++) { if (A[j * 4 + 3] !== 1) continue; const b = B[j * 4 + 3] === 1; out.push({ j, x: b ? lerp(A[j * 4], B[j * 4], k) : A[j * 4], y: b ? lerp(A[j * 4 + 1], B[j * 4 + 1], k) : A[j * 4 + 1], a: b ? lerp(A[j * 4 + 2], B[j * 4 + 2], k) : A[j * 4 + 2], layer: P[j].layer, r: P[j].r, p: P[j] }); }
        return out; };
    return { get, knocks, spills, out: cfg.out };
}
// the load in the bowl, far layer first; each sweet throws its shadow on those beneath. lift(e): a blend from the heap into the bowl
function mtLoad(ctx, list, g, lift) {
    for (const e of list.sort((a, b) => a.layer - b.layer || a.y - b.y)) {
        let p = mtLoc(g.grip, g.th, 1, [e.x + (e.layer ? 0 : 14), e.y - (e.layer ? 0 : 20)]); const q = lift ? lift(e, p) : null; if (q) p = q;
        mtShade(ctx, p[0] - 5, p[1] + e.r * 0.55, e.r * 1.22, e.r * 0.78, 0.55);
        mtCandy(ctx, p[0], p[1], e.r, e.j, e.a + (e.p.q.a0 || 0));
        if (!e.layer) { ctx.fillStyle = 'rgba(46,14,26,0.24)'; ellipse(ctx, p[0], p[1] + e.r * 0.08, e.r * 1.0, e.r * 1.02); ctx.fill(); }
    }
}

// ================================================================ S1 · the heap on its wooden tray; the scoop bites and lifts
const MT1 = { t0: 11.0294, t1: 11.9118, bite: 11.058, lift: 11.4606 };
const mt1yb = d => lerp(806, 1256, d), mt1r = d => lerp(46.4, 50.0, d);                  // pcCandyR of the scooping hand (48), a touch of depth
const mt1H = (x, d) => 8 + 196 * Math.exp(-(((x - 420) / 320) ** 2)) * Math.exp(-(((d - 0.28) / 0.52) ** 2)) * (d >= 0.5 ? 0.56 : 1) + 46 * Math.exp(-(((x - 840) / 170) ** 2)) * (1 - d * 0.5);
const mt1surf = (x, d) => mt1yb(d) - mt1H(x, d) - mt1r(d) * 0.3;
const mt1Pose = t => { const K = [[11.0294, [712, 548, 127]], [11.067, [588, 706, 133], t => t], [11.125, [486, 884, 140], easeOut], [11.23, [436, 934, 154]], [11.36, [406, 938, 168]], [11.44, [412, 952, 171]], [11.4606, [420, 940, 171], easeIn], [11.536, [456, 788, 177], t => t], [11.64, [492, 686, 182], easeOut], [11.76, [508, 640, 184]], [11.9118, [522, 624, 182]]]; const v = track(t, K); return { b: [v[0], v[1]], th: v[2] * mtD }; };
const mt1Grip = t => { const P = mt1Pose(t), d = mtDir(P.th); return { grip: [P.b[0] - MT_BOWL * d[0], P.b[1] - MT_BOWL * d[1]], th: P.th }; };
function mt1Build() {
    if (MT.s1) return MT.s1;
    const R = 8, all = []; let id = 0;
    for (let k = 0; k < R; k++) { const d = k / (R - 1), r = mt1r(d), yb = mt1yb(d), xl = lerp(130, 34, d), xr = lerp(950, 1052, d); for (let x = xl + r * (0.3 + (k % 2) * 0.82); x < xr - r * 0.3; x += r * (1.64 + 0.2 * hash(k * 31 + x * 0.013))) { const H = mt1H(x, d), n = Math.max(1, Math.round(H / (r * 0.98))); for (let l = 0; l < n; l++) { const h = hash(id * 7.3 + 1), h2 = hash(id * 3.1 + 2); all.push({ d, k, r: r * (0.97 + 0.06 * hash(id * 11.3 + 4)), sh: n > 1 ? 1 - l / (n - 1) : 0, x: x + (h - 0.5) * r * 0.34 + (l % 2) * r * 0.42, y: yb - r * 0.3 - l * (H / n) + (h2 - 0.5) * r * 0.26, i: id % 12, rot: (hash(id * 5.7) - 0.5) * 6, top: l === n - 1, id: id++ }); } } }
    // the ones the scoop gathers (along the nose's path) and the ones it throws aside
    const gather = all.filter(c => (c.top || c.sh < 0.55) && c.d >= 0.1 && c.d <= 0.6 && c.x > 230 && c.x < 600).sort((a, b) => (b.top - a.top) || (b.x - a.x)).slice(0, 13).sort((a, b) => b.x - a.x);
    gather.forEach((c, n) => { c.gather = { t: 11.072 + clamp((590 - c.x) / 350) * 0.22 + n * 0.0035, n }; });
    const thrown = all.filter(c => !c.gather && c.top && c.d >= 0.1 && c.d <= 0.7 && c.x > 300 && c.x < 660).sort((a, b) => Math.abs(a.x - 460) - Math.abs(b.x - 460)).slice(0, 9);
    thrown.forEach((c, n) => { const h = k => hash(c.id * 2.9 + k), side = c.x < 452 ? -1 : 1, t0 = 11.052 + h(1) * 0.045; c.sim = mtFall({ t0, x: c.x, y: c.y, vx: side * (230 + 640 * h(2)) * (n % 4 === 0 ? 1.25 : 1), vy: -(1100 + 1300 * h(3)), rot: c.rot, w: side * (7 + 13 * h(4)), r: c.r }, x => Math.min(mt1surf(clamp(x, 60, 1030), c.d), 1290), 1.0); c.t0 = t0; });
    const burst = all.filter(c => !c.gather && c.top && !c.sim && c.d >= 0.25 && c.d <= 0.7 && c.x > 240 && c.x < 620).sort((a, b) => hash(a.id * 1.7) - hash(b.id * 1.7)).slice(0, 4);
    burst.forEach((c, n) => { const h = k => hash(c.id * 4.3 + k), side = c.x < 420 ? -1 : 1, t0 = 11.461 + h(1) * 0.02; c.sim = mtFall({ t0, x: c.x, y: c.y, vx: side * (120 + 340 * h(2)), vy: -(800 + 900 * h(3)), rot: c.rot, w: side * (6 + 12 * h(4)), r: c.r }, x => Math.min(mt1surf(clamp(x, 60, 1030), c.d), 1290), 0.6); c.t0 = t0; thrown.push(c); });
    // a few are shouldered up over the lip as the nose goes under them, ride there, and tumble when the scoop breaks out
    const LIP = [[-560, -30, 11.135], [-496, 14, 11.17], [-560, -84, 11.20], [-470, -44, 11.23]];
    const ride = [], pool = all.filter(c => !c.gather && !c.sim && c.top && c.d >= 0.4 && c.d <= 0.7 && c.x > 140 && c.x < 480).sort((a, b) => a.x - b.x);
    LIP.forEach(([lx, ly, t0], n) => { const c = pool[n * 2 % pool.length]; if (!c || c.ride) return; const Q = { c, t: t0, lx, ly, n }; c.ride = Q; ride.push(Q); });
    for (const Q of ride) if (Q.n % 3 !== 2) { const tf = 11.50 + Q.n * 0.034, g = mt1Grip(tf), p = mtLoc(g.grip, g.th, 1, [Q.lx, Q.ly]), d = 0.55 + 0.03 * Q.n; Q.tf = tf; Q.sim = mtFall({ t0: tf, x: p[0], y: p[1], vx: -250 + 90 * Q.n, vy: -160 - 40 * Q.n, rot: Q.c.rot, w: -7 + 3 * Q.n, r: Q.c.r }, x => mt1surf(clamp(x, 60, 1030), d) + 30, 0.7); }
    // the loose load: what comes in over the lip knocks about in the bowl (nose buried: the heap closes the lip until the lift)
    const sim = mtSim({ t0: MT1.t0, t1: MT1.t1, pre: 0, pose: mt1Grip, gate: t => t < MT1.lift - 0.02 ? -500 : -544 + 30 * smooth((t - MT1.lift) / 0.2),
        items: gather.map((c, n) => ({ r: c.r, layer: n % 3 === 1 ? 0 : 1, add: c.gather.t, at: [c.x, c.y], v: [520, -260 - 40 * (n % 3)], a0: c.rot, c })), kicks: [11.505, 11.628] });
    const spills = sim.spills.map((s, n) => { const d = 0.55 + 0.1 * (n % 3); return { t: s.t, r: s.r, i: s.i, sim: mtFall({ t0: s.t, x: s.x, y: s.y, vx: s.vx, vy: s.vy, rot: s.a, w: s.vx / 60, r: s.r }, x => mt1surf(clamp(x, 60, 1030), d), 0.9) }; });
    const dust = sim.knocks.map(k => { const g = mt1Grip(k.t), p = mtLoc(g.grip, g.th, 1, [k.x, k.y]); return [k.t, p[0], p[1], k.k * 0.8]; });
    for (const s of spills) { const q = s.sim.land; if (q != null) { const p = s.sim(q); dust.push([q, p.x, p.y + s.r * 0.4, 0.7]); } }
    return (MT.s1 = { all, gather, thrown, ride, sim, spills, dust });
}
// one sweet of the heap: its contact shadow, itself, and how deep in the pile it lies
function mt1One(ctx, c, x, y, sh, rot, tum = null, shadow = 1) {
    if (shadow) { ctx.fillStyle = 'rgba(18,6,10,0.55)'; ellipse(ctx, x - 6, y + c.r * 0.52, c.r * 1.06, c.r * 0.82); ctx.fill(); }
    mtCandy(ctx, x, y, c.r, c.i, rot, tum);
    if (sh > 0.03) { ctx.fillStyle = `rgba(42,12,22,${Math.min(0.66, sh)})`; ellipse(ctx, x, y + c.r * 0.09, c.r * 1.02, c.r * 1.05); ctx.fill(); }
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
    if (q < 1) { const k = Math.pow(1 - q, 0.6); y += (62 * k + 10 * (h - 0.5)) * dig; x -= ex * 26 * k * dig; sh += 0.3 * k * dig; sink = k * dig; }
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
        if (c.sim && t >= c.t0) { const p = c.sim(t); if (!p.air) mtShade(x, p.x - 4, p.y + c.r * 0.6, c.r * 1.3, c.r * 0.7, 0.55); mt1One(x, c, p.x, p.y, 0, p.a, p.air ? p.a : null, 0); continue; }
        const p = mt1Dent(c, dig);
        // the middle of the hollow is really emptied: those sweets go under the steel and out of sight, the wood shows
        const qi = ((c.x - MTCR.x) / MTCR.rx) ** 2 + ((c.y - MTCR.y) / MTCR.ry) ** 2, gone = qi < 0.62 && c.sh < 0.3 && hash(c.id * 2.3) < 0.8 ? smooth(clamp((dig - 0.30 - 0.3 * hash(c.id * 5.3)) / 0.4)) : 0;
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
    // the shadow of the scoop on the sweets
    { const P = mt1Pose(t), h = clamp((920 - P.b[1]) / 320); mtShade(ctx, P.b[0] - 30, 960 + h * 30, 220 - 40 * h, 82 - 20 * h, 0.62 - 0.3 * h); }
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlBack(ctx));
    // the load: each one is scooped up off the heap into its place among the others, and then is the simulation's
    mtLoad(ctx, S.sim.get(t), g, (e, p) => { const c = e.p.q.c, q = (t - c.gather.t) / 0.085; if (q >= 1) return null; const k = smooth(clamp(q)); return [lerp(c.x, p[0], k), lerp(c.y, p[1], k) - 34 * Math.sin(Math.PI * k)]; });
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlFront(ctx));
    mt1Half(ctx, 'mt1B', t, 0.45, 9);
    ctx.drawImage(mt1Over(), 0, 0);
    // the sweets riding on the lip: the nose is under them
    for (const R of S.ride) { if (t < R.t) continue; const c = R.c;
        if (R.sim && t >= R.tf) { const p = R.sim(t); if (!p.air) mtShade(ctx, p.x - 4, p.y + c.r * 0.6, c.r * 1.3, c.r * 0.7, 0.55); mtCandy(ctx, p.x, p.y, c.r, c.i, p.a, p.air ? p.a : null); continue; }
        const q = smooth((t - R.t) / 0.09), slide = R.sim ? 0 : smooth((t - 11.49) / 0.16), L = mtLoc(g.grip, g.th, 1, [lerp(R.lx, -380 + 40 * R.n, slide), lerp(R.ly, -92, slide)]), x = lerp(c.x, L[0], q), y = lerp(c.y, L[1], q) - 30 * Math.sin(Math.PI * q);
        mtShade(ctx, x - 5, y + c.r * 0.55, c.r * 1.2, c.r * 0.75, 0.55); mtCandy(ctx, x, y, c.r, c.i, c.rot + q * 2.4 + slide * 3); }
    // sweets that go over the rim
    for (const s of S.spills) { if (t < s.t) continue; const p = s.sim(t); if (!p.air) mtShade(ctx, p.x - 4, p.y + 24, 56, 30, 0.55); mtCandy(ctx, p.x, p.y, s.r, s.i, p.a, p.air ? p.a : null); }
    // sugar dust where the metal bites, and where sugar knocks on sugar
    for (const [q, x0, y0, n] of [[MT1.bite, 440, 836, 34], [MT1.lift, 340, 880, 26]]) { const v = t - q; if (v <= 0 || v > 0.3) continue; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const h = k => hash(i * 4.1 + k + q), a = -Math.PI * (0.1 + 0.8 * h(1)), sp = 500 + 900 * h(2), x = x0 + (h(3) - 0.5) * 120 + Math.cos(a) * sp * v, y = y0 + Math.sin(a) * sp * v + 0.5 * MTG * 0.4 * v * v; ctx.fillStyle = `rgba(255,240,214,${0.8 * (1 - v / 0.3)})`; ellipse(ctx, x, y, 1.6 + 2.6 * h(4), 1.6 + 2 * h(5)); ctx.fill(); } glow(ctx, x0, y0 - 30, 130 + 300 * v, '#ffe6c0', 0.2 * (1 - v / 0.3)); ctx.restore(); }
    mtDust(ctx, t, S.dust);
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
// (0,0) = the middle of the mouth, rx/ry the mouth ellipse, len down to the point; tip = sideways shift of the point. The paper gives:
// o.press [[x, y, depth]] fingers bending it in; o.fill 0..1 the load bellying the wall; o.hits [{v: age, side, u: height 0..1, k}] each sweet that
// lands; o.sag / o.swing the point under the weight. Every outline point, seam and crease goes through the same warp.
function mtConeWarp(o) {
    const rx = o.rx || 200, len = o.len || 470, hits = o.hits || [], press = o.press || [], fill = o.fill || 0, sag = o.sag || 0, swing = o.swing || 0, k = rx / 200;
    return (x, y) => {
        const u = clamp(y / len), half = rx * (1 - 0.86 * u) + 10, s = clamp(x / half, -1.3, 1.3);
        let out = fill * 17 * k * Math.sin(Math.PI * clamp(u * 1.2 + 0.04)), dy = sag * u * u;
        for (const h of hits) { const w = Math.exp(-(((u - h.u) / 0.17) ** 2)), m = 0.35 + 0.65 * clamp(0.5 + 0.7 * s * h.side); out += h.k * k * w * m; if (u < 0.06) dy += h.k * 0.45 * k * Math.exp(-(((x - h.side * rx * 0.6) / (rx * 0.3)) ** 2)); }
        let dx = Math.sign(x) * out * clamp(Math.abs(s) * 1.5) + swing * u * u;
        for (const [px, py, d] of press) { const w = Math.exp(-(((x - px) ** 2 + (y - py) ** 2) / (2 * (46 * k + 14) ** 2))); dx -= clamp(px / (rx * 0.25), -1, 1) * d * w; dy += Math.abs(d) * 0.42 * w; }
        return [x + dx, y + dy];
    };
}
const mtBez = (a, b, c, d, n) => [...Array(n + 1)].map((_, i) => { const u = i / n, v = 1 - u; return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]; });
function mtCone(ctx, x, y, rot, o, contents) {
    const rx = o.rx || 200, ry = o.ry || 52, len = o.len || 470, tip = o.tip ?? 30, cr = o.crush || 0, c = ['#c69a66', '#e8c592', '#7a5432'], W = mtConeWarp(o), k = rx / 200;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const zig = (a0, a1, n, lift, seed) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n), j = (i % 2 ? lift : -lift * 0.35) * (i && i < n ? 1 : 0) + (hash(seed + i) - 0.5) * 6 * k; return W(Math.cos(a) * rx * (1 + 0.012 * Math.sin(i * 5)), Math.sin(a) * ry - j); });
    const back = zig(Math.PI, TAU, 14, 15 * k, 3), front = zig(0, Math.PI, 16, 11 * k, 40);
    const poly_ = P => P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    const wl = (pts, w, style) => { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath(); poly_(pts.map(p => W(p[0], p[1]))); ctx.stroke(); };
    if (o.pass !== 'front') { ctx.beginPath(); poly_(back); front.forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, -ry, 0, ry, [[0, '#a87c4c'], [0.55, '#5e3c22'], [1, '#2c180c']]); ctx.fill(); ink(ctx, 4.5 * Math.sqrt(k) + 0.4);
        for (let i = 1; i < 7; i++) { const a = Math.PI + i * Math.PI / 7; wl([[Math.cos(a) * rx * 0.96, Math.sin(a) * ry * 0.9], [Math.cos(a) * rx * 0.55, 26 * k]], 3, 'rgba(56,32,14,0.6)'); } }
    if (contents) { ctx.save(); ctx.rotate(-rot); ctx.translate(-x, -y); contents(ctx); ctx.restore(); }
    if (o.pass !== 'back') {
        const L = mtBez([-rx, 0], [-rx * (0.82 - 0.1 * cr), len * 0.24], [-rx * 0.42 + tip, len * 0.72], [tip - 8 * k, len], 22), R = mtBez([tip + 14 * k, len - 4], [rx * 0.44 + tip, len * 0.7], [rx * (0.83 - 0.1 * cr), len * 0.22], [rx, 0], 22);
        const side = L.slice(1).concat([[tip + 2, len + 12 * k]], R.slice(0, -1)).map(p => W(p[0], p[1]));
        const F = () => { ctx.beginPath(); poly_(front); side.forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); };
        F(); ctx.fillStyle = lg(ctx, -rx, 0, rx, len * 0.2, [[0, '#8e6a46'], [0.22, c[0]], [0.6, c[1]], [0.82, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 5 * Math.sqrt(k) + 0.3);
        ctx.save(); F(); ctx.clip(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // the overlap seam of the twisted cone
        const seam = mtBez([rx * 0.44, ry * 0.9], [rx * 0.2, len * 0.3], [tip + 20 * k, len * 0.7], [tip + 6, len], 14);
        ctx.fillStyle = 'rgba(80,48,22,0.34)'; ctx.beginPath(); poly_(seam.map(p => W(p[0] - 8 * k, p[1]))); ctx.lineTo(rx + 60, len * 0.3); ctx.lineTo(rx + 20, 0); ctx.closePath(); ctx.fill();
        wl(seam, 3.5 * Math.sqrt(k) + 0.3, 'rgba(255,232,190,0.6)');
        const r = rngFrom(61); for (let i = 0; i < 20; i++) { const u = r(), yy = ry + r() * len * 0.62, X = (u - 0.5) * rx * 1.7 * (1 - yy / len), l = (22 + r() * 80) * k; wl([[X, yy], [X + (r() - 0.5) * 40 * k, yy + l * 0.5], [X + (r() - 0.5) * 46 * k, yy + l]], 1.5 + r() * 2 * k, r() < 0.55 ? 'rgba(96,60,30,0.45)' : 'rgba(255,236,200,0.45)'); }
        for (let i = 0; i < 240; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(90,56,28,0.3)' : 'rgba(255,238,206,0.3)'; ellipse(ctx, (r() - 0.5) * rx * 2, r() * len, 1 + r() * 1.8 * k, 1 + r()); ctx.fill(); }
        // the weight draws tension lines down to the point
        const fill = o.fill || 0; if (fill > 0.05) for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1, y0 = len * (0.2 + 0.11 * i); wl([[sd * rx * (0.74 - 0.14 * i), y0], [sd * rx * (0.3 - 0.05 * i) + tip * 0.5, y0 + len * 0.16], [tip * 0.8, y0 + len * 0.34]], 2 + 1.6 * k, `rgba(92,56,26,${0.42 * fill})`); wl([[sd * rx * (0.74 - 0.14 * i) + 7 * k, y0 + 7 * k], [sd * rx * (0.3 - 0.05 * i) + tip * 0.5 + 8 * k, y0 + len * 0.16 + 8 * k]], 1.5 + k, `rgba(255,236,200,${0.45 * fill})`); }
        // wrinkles where a sweet has just struck the wall from inside
        for (const h of o.hits || []) { if (h.v == null) continue; const al = 0.6 * Math.exp(-h.v / 0.12) + 0.16 * Math.exp(-h.v / 0.6); if (al < 0.06) continue; const u = h.u, px = h.side * (rx * (1 - 0.86 * u)) * 0.6, py = u * len + 40 * k * clamp(h.v * 3);
            for (let j = 0; j < 3; j++) { const a = Math.PI / 2 + h.side * (0.75 - 0.35 * j), l = (34 + 14 * j) * (0.4 + k); wl([[px + (j - 1) * 12 * k, py + j * 9 * k], [px + Math.cos(a) * l * 0.5 + (j - 1) * 12 * k + 5, py + Math.sin(a) * l * 0.5], [px + Math.cos(a) * l + (j - 1) * 14 * k, py + Math.sin(a) * l]], 3.2 * k + 1, `rgba(82,48,22,${al})`); wl([[px + (j - 1) * 12 * k + 6 * k, py + j * 9 * k + 2], [px + Math.cos(a) * l * 0.9 + (j - 1) * 14 * k + 6 * k, py + Math.sin(a) * l * 0.9]], 2 * k + 0.8, `rgba(255,238,206,${al * 0.7})`); } }
        // where fingers bend it: a hollow in shadow, creases fanning out of it
        for (const [X, Y, a] of (cr > 0 ? o.pinch || [] : [])) { const p = W(X, Y), R_ = 80 * k + 14; ctx.fillStyle = rg(ctx, p[0], p[1], 2, R_, [[0, `rgba(70,40,18,${0.5 * cr})`], [1, 'rgba(70,40,18,0)']]); ctx.fillRect(p[0] - R_, p[1] - R_, R_ * 2, R_ * 2); ctx.strokeStyle = `rgba(80,48,22,${0.75 * cr})`; ctx.lineWidth = 3 * k + 0.8; for (let j = 0; j < 5; j++) { const q = a + (j - 2) * 0.42, l = (50 + 36 * cr + 10 * (j % 2)) * (0.45 + 0.55 * k); ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(q) * 20 * k, p[1] + Math.sin(q) * 20 * k); ctx.quadraticCurveTo(p[0] + Math.cos(q + 0.18) * l * 0.6, p[1] + Math.sin(q + 0.18) * l * 0.6, p[0] + Math.cos(q) * l, p[1] + Math.sin(q) * l); ctx.stroke(); } }
        // the shop's printed mark: a sweet in a ring between two rules (no lettering: fingers would cut a word in half)
        { const p = W(tip * 0.45, len * 0.54); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(k, k); ctx.globalAlpha = 0.72; ctx.save(); pcSwirl(ctx, 27, 0.3, ['#e0bc88', '#6e1c2a']); ctx.restore(); ctx.strokeStyle = '#6e1c2a'; ctx.lineWidth = 4; ellipse(ctx, 0, 0, 34, 34); ctx.stroke(); ctx.restore(); }
        for (const dy of [-52, 52]) { const y0 = len * 0.54 + dy * k; wl(mtBez([-rx * 0.62, y0 - 4], [-rx * 0.2, y0 + 6], [rx * 0.2, y0 + 6], [rx * 0.62, y0 - 4], 10), 6 * k + 0.6, 'rgba(110,28,42,0.72)'); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,240,208,0.8)'; ctx.lineWidth = 3.5 * Math.sqrt(k); ctx.beginPath(); front.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + 5 * k) : ctx.moveTo(p[0], p[1] + 5 * k)); ctx.stroke();
    }
    ctx.restore();
}

// ================================================================ S2 · the scoop tips; sweets tumble one by one into the cone his other hand holds
const MT2 = { t0: 11.9118, t1: 12.7941, mx: 440, my: 922, rx: 208, ry: 58, clack: 741 / 60, k: 1.0 };
const mt2Pose = t => { const v = track(t, [[11.9118, [566, 540, 178]], [12.03, [552, 556, 160]], [12.16, [550, 562, 150], easeOut], [12.3529, [552, 564, 145]], [12.56, [546, 570, 139]], [12.7941, [542, 572, 135]]]); const d = mtDir(v[2] * mtD); return { grip: [v[0] - MT_BOWL * d[0], v[1] - MT_BOWL * d[1]], th: v[2] * mtD }; };
// the sweets: [landing time, x in the mouth, height in the mouth (+ lower)]
const MTDROP = [[11.990, -96, 52], [12.070, 40, 60], [12.1324, -20, 34], [12.208, 104, 36], [12.268, -120, 16], [741 / 60, 6, 2], [12.425, 112, 8], [12.4742, -66, -10], [12.540, 62, -20], [12.5735, -136, -4], [12.648, 4, -34], [12.6948, 130, -18], [12.752, -80, -40]];
// the sweets already in the cone, below the rim: [x, y] in the mouth
const MTBED = [[-132, 62], [-58, 96], [22, 104], [100, 82], [-100, 100], [146, 40], [-160, 24], [-20, 56], [62, 50], [-86, 40]];
function mt2Build() {
    if (MT.s2) return MT.s2;
    const nose = t => { const g = mt2Pose(t); return { p: mtLoc(g.grip, g.th, 1, [-548, -84]), th: g.th }; };
    const list = MTDROP.map(([L, dx, dy], n) => { const E = [MT2.mx + dx, MT2.my + dy]; let T = 0.2; for (let i = 0; i < 4; i++) { const q = nose(L - T); T = (-240 + Math.sqrt(240 * 240 + 2 * MTG * Math.max(20, E[1] - q.p[1]))) / MTG; } return { n, L, R: L - T, T, E, dx, i: (n * 5 + 2) % 12, spin: (hash(n * 3.3) - 0.5) * 22 }; });
    // those that left the lip before the cut come straight off the nose; the others lie in the bowl until their turn
    for (const s of list) if (s.R < MT2.t0 + 0.03) { const q = nose(s.R), d = mtDir(q.th); s.S = q.p; s.a0 = s.n; }
    const inSim = list.filter(s => !s.S).sort((a, b) => a.R - b.R);
    const at = [[-500, -52], [-430, -46], [-360, -44], [-292, -50], [-470, -50], [-396, -44], [-324, -46], [-262, -56], [-462, -124], [-390, -118], [-318, -120], [-256, -126], [-428, -118], [-354, -112], [-386, -186], [-308, -182], [-346, -180], [-276, -184]];
    const sim = mtSim({ t0: MT2.t0, t1: MT2.t1, pre: 0.4, pose: mt2Pose, gate: () => -504, out: inSim.map(s => ({ t: s.R, s })),
        items: at.slice(0, Math.min(at.length, inSim.length + 4)).map((p, n) => ({ r: 48 * (0.97 + 0.06 * hash(n * 3.7)), layer: (n >> 2) % 2 ? 0 : 1, add: MT2.t0 - 0.4, loc: p, a0: (hash(n * 9.1) - 0.5) * 6 })) });
    for (const o of sim.out) { const s = o.s; if (o.S) { s.S = o.S; s.a0 = o.a; s.i = o.i; } else { s.S = nose(s.R).p; s.a0 = s.n; } }
    for (const s of list) { s.vx = (s.E[0] - s.S[0]) / s.T; s.vy = (s.E[1] - s.S[1] - 0.5 * MTG * s.T * s.T) / s.T; }
    const dust = sim.knocks.map(k => { const g = mt2Pose(k.t), p = mtLoc(g.grip, g.th, 1, [k.x, k.y]); return [k.t, p[0], p[1], k.k * 0.6]; });
    for (const s of list) dust.push([s.L, s.E[0], s.E[1] - 14, s.n === 5 ? 1.5 : 0.7]);
    return (MT.s2 = { list, sim, dust });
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
const MTWRAPT = { f: [[-0.05, 0.42, 1.25, 1.05], [0, 0.46, 1.34, 1.10], [0.04, 0.50, 1.36, 1.10], [0.10, 0.58, 1.28, 1.02]], th: [0.45, 0.86, 0.4, 0.36, 0.36] };
function mtS2(ctx, t) {
    const S = mt2Build(), u = t - MT2.t0, g = mt2Pose(t), Rs = pcCandyR(1.7);
    ctx.save(); const z = 1.09 + 0.05 * smooth(u / 0.88); ctx.translate(500, 880); ctx.scale(z, z); ctx.translate(-500, -880);
    mtBg(ctx, t, { k: 1.42, px: 330, py: 900, sx: 420, sy: 520, t0: MT2.t0, drift: 12, blur: 9, fy: 1120, seed: 11 });
    ctx.drawImage(mt2Stall(), 0, 0); ctx.fillStyle = 'rgba(16,10,30,0.26)'; ctx.fillRect(0, 0, W, 1190); mtFlicker(ctx, t, 900, 300, 420, 0.3);
    ctx.drawImage(mt2Counter(), 0, 0);
    // what every landing does: the cone and the hand under it give, the wall bellies where the sweet strikes, the point swings
    let w = 0, rock = 0, sag = 0, swing = 0, hit = 0, n = 0; const hits = [];
    for (const s of S.list) { const v = t - s.L; if (v <= 0) continue; const big = s.n === 5 ? 1.5 : 1, side = clamp(s.dx / 110, -1, 1); n++;
        w += 7 * big * Math.exp(-v / 0.075) * Math.sin(v * 44); rock += side * 0.014 * big * Math.exp(-v / 0.1) * Math.sin(v * 34); sag += 11 * big * Math.exp(-v / 0.09) * Math.sin(v * 40); swing += side * 9 * Math.exp(-v / 0.16) * Math.sin(v * 27); hit += big * Math.exp(-v / 0.06) * clamp(v / 0.012);
        hits.push({ v, side: side < 0 ? -1 : 1, u: lerp(0.5, 0.16, n / S.list.length), k: 30 * big * Math.exp(-v / 0.085) * Math.cos(v * 38) }); }
    const fill = clamp(n / S.list.length * 0.9 + 0.1), settle = 9 * smooth(u / 0.88) + 13 * fill, mx = MT2.mx + 2 * Math.sin(t * 2.3), my = MT2.my + w + settle, rot = -0.045 + rock, shift = [mx - MT2.mx, my - MT2.my];
    const hopt = { s: 1.72, a: -0.08 + rot * 1.6 - 0.012 * hit, roll: 0.26, h: 1, K: 'm', p: KH.live(KH.mix(MTWRAP, MTWRAPT, 0.62 + 0.38 * clamp(hit)), t, 0.02), arm: { len: 540, a: -0.26 + rot } };
    const G = KH.pin(hopt, [112, 0, 0], [MT2.mx + 24 + shift[0], 1100 + shift[1] + 3 * clamp(hit)]);
    // the paper bends in under the pads of the fingers
    const cs = Math.cos(rot), sn = Math.sin(rot), inCone = p => [(p[0] - mx) * cs + (p[1] - my) * sn, -(p[0] - mx) * sn + (p[1] - my) * cs];
    const press = [1, 2].map(i => { const p = inCone(G.jt(i, 2)); return [clamp(p[0], -150, 150), p[1], 17 + 6 * clamp(hit)]; }); press.push([...inCone(G.jt(0, 1)).map((v, i) => i ? v : clamp(v, -150, 150)), 12]);
    const inside = c => {
        for (const [i, [dx, dy]] of MTBED.entries()) { let j = 0; for (const s of S.list) { const v = t - s.L; if (v > 0 && v < 0.3) j += Math.exp(-v / 0.06) * Math.sin(v * 60 + i * 1.7) * (s.n === 5 ? 2 : 1); } mtCandy(c, mx + dx + 3 * j * (hash(i + 1) - 0.5), my + dy - 7 * j * hash(i + 3), Rs * (0.97 + 0.06 * hash(i * 2.3)), i * 7, (hash(i) - 0.5) * 6 + 0.12 * j); }
        for (const s of S.list) { if (t < s.L) continue; const v = t - s.L, hop = (s.n === 5 ? 34 : 19) * Math.exp(-v / 0.08) * Math.abs(Math.sin(v * Math.PI / 0.085)), side = Math.sign(s.vx || 1) * 12 * (1 - Math.exp(-v / 0.05)); mtShade(c, s.E[0] + shift[0] + side - 4, s.E[1] + shift[1] + 18, 56, 36, 0.55); mtCandy(c, s.E[0] + shift[0] + side, s.E[1] + shift[1] - hop, Rs, s.i, s.a0 + s.spin * s.T + s.spin * 0.045 * (1 - Math.exp(-v / 0.05))); }
    };
    mtShade(ctx, mx + 30, 1400, 250, 60, 0.45);
    mtLit(ctx, a => { KH.ks(a); KH.draw(a, [{ G, S: SKD.billy, ink: 2.6, zb: { th: -600 } }, { z: G.at([100, 0, -44])[2], draw: c => mtCone(c, mx, my, rot, { rx: MT2.rx, ry: MT2.ry, len: 480, tip: 36, crush: 0.6 + 0.3 * clamp(hit), pinch: [[press[0][0], press[0][1], 3.0]], press, fill, hits, sag: 6 + 18 * fill + sag, swing }, inside) }], { lt: [0.62, -0.7] });
        KH.sleeve(a, G, PCBC.shirt, { at: 250, cw: 84, cuff: ['#ccc0a6', '#efe6ce', '#786c5a'], lt: [0.62, -0.7] });
    }, { rims: [[-5, 3, '#ffb266', 0.22], [5, 1, '#6c86e0', 0.20]] });
    // the scoop: what is still in it slides to the lip and goes over, one by one
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlBack(ctx));
    mtLoad(ctx, S.sim.get(t), g);
    mtFrame(ctx, g.grip, g.th, 1, () => mtBowlFront(ctx));
    // in the air
    for (const s of S.list) { if (t < s.R || t >= s.L) continue; const v = t - s.R, q = v / s.T, x = s.S[0] + s.vx * v + shift[0] * q, y = s.S[1] + s.vy * v + 0.5 * MTG * v * v + shift[1] * q * q, a = s.a0 + s.spin * v; mtCandy(ctx, x, y, Rs, s.i, a, q < 0.82 ? a : null); }
    mtArmScoop(ctx, g.grip, g.th, 1, 0.46, 0.2);
    mtDust(ctx, t, S.dust);
    // the clack: sugar sparks
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const s of S.list) { const v = t - s.L, big = s.n === 5; if (v < -1e-3 || v > 0.16 || !big) continue; const x = s.E[0] + shift[0], y = s.E[1] + shift[1]; for (let i = 0; i < 16; i++) { const h = k => hash(i * 5.3 + s.n * 2.1 + k), an = -Math.PI * (0.05 + 0.9 * h(1)), sp = 760 * (0.5 + h(2)); ctx.fillStyle = `rgba(255,236,206,${0.85 * (1 - v / 0.16)})`; ellipse(ctx, x + Math.cos(an) * (40 + sp * v), y + Math.sin(an) * (30 + sp * v) + 2600 * v * v, 2 + 2.4 * h(3), 2 + 2 * h(4)); ctx.fill(); } glow(ctx, x, y - 14, 100, '#ffe2a8', 0.34 * (1 - v / 0.16)); }
    ctx.restore();
    mtPool(ctx, 640, 760, 1100, 0.55);
    mtMotes(ctx, t, 8, 100, 100, 960, 900, 34, 0.42);
    ctx.restore();
    mtNear(ctx, 's2fg', 12, u * -18, 0, x => { pcJar(x, 1062, 1830, 300, 520, { seed: 6, kind: 1, fill: 0.75 }); });
}

// ================================================================ S4 · the bag is handed over: his right hand gives, her left hand takes, and the girl watches it pass
// Two beats: the cone comes across (12.79), her fingers close on it (13.01), the weight goes over (13.24, the choir), she draws it to her.
const MT4 = { t0: 12.7941, t1: 13.6765, touch: 13.0147, pass: 13.2353, cy: 1330, rx: 100, ry: 31, len: 286 };
const mtBlink = (t, c, w) => Math.abs(t - c) < w ? Math.cos((t - c) / w * Math.PI / 2) ** 2 : 0;
const mt4Seller = () => ({ light: '#f4c6a2', base: '#d99a74', dark: '#6e2e22', blush: '#c24a38' });
// the cone's mouth centre and tilt
function mt4Cone(t) {
    const v = track(t, [[12.7941, [444, 612, -0.13]], [12.90, [532, 584, -0.08], q => q], [13.0147, [600, 570, -0.03], easeOut], [13.13, [606, 570, -0.02]], [MT4.pass, [612, 573, -0.01]], [13.33, [632, 578, 0.02]], [13.47, [712, 562, 0.12]], [13.58, [746, 566, 0.155]], [13.70, [752, 571, 0.145]]]);
    const d = t - MT4.pass, sag = d > 0 ? Math.exp(-d / 0.11) * Math.sin(d * 22) : 0, e = t - MT4.touch, tap = e > 0 ? Math.exp(-e / 0.06) * Math.sin(e * 46) : 0;
    return { x: v[0] - 3 * tap, y: v[1] + 17 * sag + 4 * tap, rot: v[2] + 0.035 * sag - 0.012 * tap, sag, tap };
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
        // he stands on the left of the frame, his customer on the right: her shawl over the shoulders
        x.save(); x.translate(1090, 300);
        x.beginPath(); x.moveTo(-60, 270); x.bezierCurveTo(-200, 300, -280, 420, -290, 640); x.bezierCurveTo(-240, 760, -200, 900, -190, 1100); x.lineTo(80, 1100); x.lineTo(80, 270); x.closePath(); x.fillStyle = lg(x, -280, 320, 40, 800, [[0, '#6a8468'], [0.35, '#3e5440'], [1, '#141e16']]); x.fill(); ink(x, 6);
        x.strokeStyle = 'rgba(14,22,14,0.7)'; x.lineWidth = 9; for (const [a, b, c, d] of [[-90, 320, -220, 620], [-30, 340, -130, 800], [20, 360, -50, 900]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 - 30, (b + d) / 2, c, d); x.stroke(); }
        x.strokeStyle = '#2a3a2c'; x.lineWidth = 5; for (let i = 0; i < 16; i++) { const px = -285 + i * 8, py = 650 + i * 26; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 14, py + 46); x.stroke(); }
        x.restore();
    });
}
function mt4Counter() {
    return mtSoft('s4counter', W, H, 4, x => { mtCounterTop(x, MT4.cy, 13); pcBag(x, 180, 1640, 1.2, { open: 0.5, a: -0.2, fill: 0.9, seed: 7 }); pcBag(x, 930, 1560, 1.1, { open: 0.25, a: 0.1, seed: 5 }); });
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
// a sleeve in ONE piece from the shoulder to the wrist: full at the top, round at the elbow, close at the wrist, with a lace frill. Both lengths are
// inked first and filled after, so there is one outline and no seam at the bend
function mtSleeve(ctx, S, E, Wr, rs, re, rw, c) {
    const u = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, a = u(S, E), b = u(E, Wr), nb = [-b[1], b[0]];
    const cap = (p, q, rp, rq) => { const d = u(p, q), g = Math.atan2(d[1], d[0]); ctx.arc(p[0], p[1], rp, g + Math.PI / 2, g + Math.PI * 1.5); ctx.arc(q[0], q[1], rq, g - Math.PI / 2, g + Math.PI / 2); ctx.closePath(); };
    const up = () => { ctx.beginPath(); cap(S, E, rs, re); }, fore = () => { ctx.beginPath(); cap(E, Wr, re * 0.94, rw); };
    ctx.lineJoin = 'round'; ctx.strokeStyle = col(INK, 0.92); ctx.lineWidth = 9; up(); ctx.stroke(); fore(); ctx.stroke();
    const mx = (S[0] + Wr[0]) / 2, my = (S[1] + Wr[1]) / 2, nx = E[0] - mx, ny = E[1] - my, nl = Math.hypot(nx, ny) || 1, o = [nx / nl, ny / nl];   // towards the elbow's point
    const fill = lg(ctx, mx - o[0] * 60, my - o[1] * 60, E[0] + o[0] * re, E[1] + o[1] * re, [[0, c[1]], [0.35, c[0]], [0.72, c[0]], [1, c[2]]]);
    ctx.fillStyle = fill; up(); ctx.fill(); fore(); ctx.fill();
    ctx.save(); ctx.beginPath(); cap(S, E, rs - 1, re - 1); cap(E, Wr, re * 0.94 - 1, rw - 1); ctx.clip(); ctx.lineCap = 'round';
    // the roundness of each length: light along the side that faces the lantern, shade along the other
    for (const [p0, p1, r0, r1] of [[S, E, rs, re], [E, Wr, re * 0.94, rw]]) { const d = u(p0, p1); let n = [-d[1], d[0]]; if (n[0] * -0.5 + n[1] * -0.85 < 0) n = [-n[0], -n[1]];
        for (const [k, w, c_] of [[0.56, 0.24, col(c[1], 0.34)], [-0.64, 0.50, col(c[2], 0.34)]]) { ctx.strokeStyle = c_; ctx.lineWidth = r0 * w; ctx.beginPath(); ctx.moveTo(p0[0] + n[0] * r0 * k, p0[1] + n[1] * r0 * k); ctx.lineTo(p1[0] + n[0] * r1 * k, p1[1] + n[1] * r1 * k); ctx.stroke(); } }
    // the cloth gathers inside the bend and pulls from the shoulder
    const at = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
    for (const [k, l, w] of [[-0.34, 0.95, 6], [0.10, 0.7, 4.5]]) { const p = at(E, o, -re * 0.95), q = at(at(E, a, -re * (0.5 - k)), o, re * (l - 0.55)); ctx.strokeStyle = col(c[2], 0.62); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + q[0]) / 2 - a[0] * 14, (p[1] + q[1]) / 2 - a[1] * 14, q[0], q[1]); ctx.stroke(); ctx.strokeStyle = col(c[1], 0.5); ctx.lineWidth = w * 0.45; ctx.beginPath(); ctx.moveTo(p[0] - a[0] * 9, p[1] - a[1] * 9); ctx.quadraticCurveTo((p[0] + q[0]) / 2 - a[0] * 23, (p[1] + q[1]) / 2 - a[1] * 23, q[0] - a[0] * 8, q[1] - a[1] * 8); ctx.stroke(); }
    ctx.strokeStyle = col(c[2], 0.45); ctx.lineWidth = 6; const na = [-a[1], a[0]]; for (const sd of [0.45, -0.3]) { const p = at(S, na, sd * rs), q = at(at(S, a, Math.hypot(E[0] - S[0], E[1] - S[1]) * 0.6), na, sd * re * 0.5); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + q[0]) / 2 + na[0] * 12, (p[1] + q[1]) / 2 + na[1] * 12, q[0], q[1]); ctx.stroke(); }
    ctx.restore();
    // the lace frill at the wrist
    const f = k => [Wr[0] + nb[0] * k, Wr[1] + nb[1] * k]; ctx.beginPath(); const N = 6; ctx.moveTo(...at(f(rw + 2), b, -16));
    ctx.lineTo(...at(f(rw + 7), b, 6)); for (let i = 1; i <= N; i++) { const k0 = lerp(rw + 7, -rw - 7, (i - 0.5) / N), k1 = lerp(rw + 7, -rw - 7, i / N); ctx.quadraticCurveTo(...at(f(k0), b, 20), ...at(f(k1), b, 6)); } ctx.lineTo(...at(f(-rw - 2), b, -16)); ctx.quadraticCurveTo(...at(Wr, b, -8), ...at(f(rw + 2), b, -16)); ctx.closePath();
    ctx.fillStyle = lg(ctx, f(rw)[0], f(rw)[1], f(-rw)[0], f(-rw)[1], [[0, '#fbf3e2'], [1, '#c4b49c']]); ctx.fill(); ink(ctx, 2.6);
    ctx.fillStyle = 'rgba(120,92,84,0.6)'; for (let i = 0; i < 8; i++) { const p = at(f(lerp(rw, -rw, i / 7)), b, 2); ellipse(ctx, p[0], p[1], 2, 2); ctx.fill(); }
}
// ---- his wrist: where his arm has to arrive. The hand grips the cone from the left, lets go after the choir and drops back to the counter
const MT4HS = MRKS * (0.86 / MRHS);                                    // his hand's scale on screen
function mt4Wrist(t) {
    const let_ = smooth((t - MT4.pass - 0.005) / 0.085), away = easeInOut(clamp((t - MT4.pass - 0.05) / 0.34), 2.0), c = mt4Cone(Math.min(t, MT4.pass + 0.015));
    const a0 = -0.58 + c.rot * 0.6, grip = mt4At(c, [-24, 184]), G = KH.pin({ x: 0, y: 0, s: MT4HS, a: a0, roll: 0.26, h: 1, K: 'm', p: MTWRAP }, [112, 0, 0], [grip[0] - 22 * let_, grip[1] + 8 * let_]);
    const W0 = G.wrist, Wm = [288, 860], W1 = [206, 1096], bz = i => (1 - away) * (1 - away) * W0[i] + 2 * away * (1 - away) * Wm[i] + away * away * W1[i];
    return { x: bz(0), y: bz(1), a: lerp(a0, 0.82, away), roll: lerp(0.26, 0.08, away), p: KH.live(KH.mix(KH.mix(MTWRAP, MTWRAPT, 0.5), MTLOOSE, let_), t, 0.02), ex: lerp(268, 190, away), ey: lerp(1092, 1116, away) };
}
// ---- THE SELLER in this shot: his head, torso and both arms. items: what must be drawn together with his right hand (screen coordinates, for
// KH.draw: the cone, and her hand), so that the fingers interleave. Returns the point of his right wrist on the screen.
function mt4Billy(ctx, t, items = []) {
    const q = smooth((t - 13.02) / 0.22), FL = { x: 0.55, rim: '#ffc27a', rimK: 1.05, amb: '#2a1830', sh: 1.15, glint: '#ffe2b0' };
    const soft = window.SOFTTEETH; window.SOFTTEETH = true;
    const hy = 338 - 8 * Math.sin(clamp((t - 13.05) / 0.3) * Math.PI);
    const K = 0.86 / MRHS, br = Math.sin(t * 2.15 + 0.4), Bm = { x: 0, y: 0, tilt: 0.012 * q, tw: 0.12, shL: 4 + 3 * br, shR: 8 + 3 * br, br, sway: 4 * Math.sin((t - 13.0) * 9) * q, apr: 2 * br };
    const Mx = 96 - 30 * Bm.tw * K, My = 338 + 760 * K, F = mrFrameOf(Bm), P = (sx, sy) => [(sx - Mx) / K, (sy - My) / K], man = k => { k.translate(Mx, My); k.scale(K, K); };
    const Wq = mt4Wrist(t), Hm = P(Wq.x, Wq.y), H = { x: Hm[0], y: Hm[1], z: 0, a: Wq.a, roll: Wq.roll, pitch: 0, h: 1, p: Wq.p };
    const A = mrArmE(mrShoulder(Bm, F, 1), P(Wq.ex, Wq.ey), H, 1);
    // torso and head stand behind the counter
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, MT4.cy + 300); ctx.clip();
    ctx.save(); man(ctx);
    mrShirt(ctx, Bm, F); mrNeck(ctx, Bm, F, 30 * Bm.tw, -760 + (hy - 338) / K, 0.04);
    mrUpper(ctx, { S: mrShoulder(Bm, F, -1), E: P(-90, 1070), ez: 0, side: -1 });
    mrVest(ctx, Bm, F, t); mrApron(ctx, Bm, F, t); mrCravat(ctx, Bm, F, 30 * Bm.tw); ctx.restore();
    const down = smooth((t - 13.32) / 0.2);
    mtLocal(ctx, 'mtHbilly', -190, 20, 580, 580, a => pcBillyHead(a, 96, hy, 0.86, Object.assign({}, mixP(PCB_.pleased, PCB_.broad, q), { yaw: 0.34 - 0.04 * down, pitch: 0.05 + 0.08 * down, roll: 0.02 + 0.05 * down, lookX: 0.55, lookY: 0.22 + 0.5 * down, blink: gzBlink(t + 0.4, 2, 3.1) }), FL, t));
    ctx.restore();
    window.SOFTTEETH = soft;
    // the right arm over the counter, the hand, and whatever it holds
    ctx.save(); man(ctx); mrUpper(ctx, A); ctx.restore();
    const G = KH.hand({ x: Wq.x, y: Wq.y, s: A.s * K, a: H.a, roll: H.roll, pitch: 0, h: 1, K: 'm', p: H.p, arm: { a: A.armA, len: Math.max(30, A.len / A.s + 6), w: 1.24 } });
    mtLit(ctx, a => { KH.ks(a); KH.draw(a, [{ G, S: SKD.billy, ink: 2.6, zb: { th: -600 } }, ...items], { lt: [0.62, -0.7] }); a.save(); man(a); mrForeEnd(a, A, { noHair: true }); a.restore(); }, { rims: [[-5, 3, '#ffb266', 0.22], [5, 1, '#6c86e0', 0.18]] }, [40, 420, 1040, 900]);
    return [Wq.x, Wq.y];
}
// ---- the girl between them: she watches it come over her head, eyes first and then the head, and her hands come up
function mt4GirlHead(t) {
    const cx = mt4Cone(t).x, q = smooth((t - 12.88) / 0.22), hop = (T, a) => { const v = t - T; return v > 0 ? a * Math.exp(-v / 0.09) * Math.sin(v * 30) : 0; };
    const yaw = clamp((cx - 585) / 400, -0.36, 0.38);
    return { yaw, pitch: -0.24 - 0.05 * q, roll: clamp((cx - 585) / 1300, -0.1, 0.12) + 0.03, x: yaw * 18, y: -8 * q - hop(MT4.touch, 11) - hop(MT4.pass + 0.03, 7), br: 0.2 + 0.7 * q };
}
function mtGirl(ctx, t) {
    const s = 0.70, head = mt4GirlHead(t - 0.09), x = 585 + head.x, y = 1084 + head.y, q = smooth((t - 12.90) / 0.2);
    // the skirt goes on down behind the caption
    ctx.beginPath(); ctx.moveTo(362, 1556); ctx.quadraticCurveTo(352, 1760, 326, 1940); ctx.lineTo(846, 1940); ctx.quadraticCurveTo(818, 1760, 808, 1556); ctx.closePath(); ctx.fillStyle = lg(ctx, 360, 0, 820, 0, [[0, '#8a2c3a'], [0.45, '#6e1c2a'], [1, '#26070f']]); ctx.fill(); ink(ctx, 3.4);
    ctx.strokeStyle = 'rgba(38,7,15,0.7)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const k of [-3, -1, 1, 3]) { ctx.beginPath(); ctx.moveTo(585 + k * 46, 1560); ctx.quadraticCurveTo(585 + k * 56, 1720, 585 + k * 70, 1930); ctx.stroke(); }
    // the eyes lead, the head follows, the ringlets come last
    const a = mt4GirlHead(t - 0.22), c = mt4GirlHead(t - 0.39), sway = [(a.x - head.x) * 3.4 + (a.roll - head.roll) * 430 + (a.yaw - head.yaw) * 160 - (c.yaw - head.yaw) * 60 + 6 * Math.sin(t * 2.3), (a.y - head.y) * 3.2];
    const f = mixP(PCG.curious, PCG.delight, q), face = Object.assign({}, f, { smile: lerp(0.22, 0.74, q), open: lerp(0.06, 0.17, q), lidU: lerp(1.1, 1.14, q), browOut: lerp(0.28, 0.5, q), browIn: lerp(0.18, 0.3, q), pupil: lerp(1.1, 1.26, q), yaw: head.yaw, pitch: head.pitch, roll: head.roll,
        lookX: clamp((mt4Cone(t + 0.03).x - 585) / 180 - head.yaw * 0.7, -0.72, 0.72), lookY: -1.6, blink: 0, sway, wind: 0.5 });
    mtLocal(ctx, 'mtGirl', 250, 720, 670, 900, k => pcGirlPortrait(k, x, y, s, face, PCLT.warm, t, { bx: 585 + head.x * 0.45, by: 1084 + head.y * 0.35 + 6, yaw: head.yaw * 0.6, br: head.br, lean: head.roll * 34 }));
    // the sash where the bodice meets the skirt
    ctx.beginPath(); ctx.moveTo(372, 1540); ctx.quadraticCurveTo(585, 1566, 798, 1540); ctx.lineTo(806, 1596); ctx.quadraticCurveTo(585, 1626, 364, 1596); ctx.closePath(); ctx.fillStyle = lg(ctx, 364, 0, 806, 0, [[0, '#5a1622'], [0.4, '#481018'], [1, '#1c050b']]); ctx.fill(); ink(ctx, 3.2);
    mtGirlArms(ctx, t);
}
// her hands come up to it: together under her chin, eager, a little apart, fingers lifting
function mtGirlArms(ctx, t) {
    for (const d of [-1, 1]) {
        const k = pcSettle(t, 12.84 + (d > 0 ? 0.05 : 0), 0.24, 0.09), v = t - MT4.pass - 0.02, lift = 16 * smooth((t - 13.36) / 0.2) + (v > 0 ? 15 * Math.exp(-v / 0.1) * Math.sin(v * 26) : 0), live = Math.sin(t * 17 + d * 2.1) * clamp((t - 13.0) / 0.2), dx = 74, ang = 0.36, roll = 0.36;
        const Wr = [585 + d * (dx + 34 * (1 - k)) + d * 3 * live, 1394 + 150 * (1 - k) + 4 * live - lift], Sh = [585 + d * 166, 1330], El = [585 + d * 222, 1566 + 30 * (1 - k) - lift * 0.4];
        const da = Math.atan2(Wr[1] - El[1], Wr[0] - El[0]), cloth = ['#6e1c2a', '#a8404c', '#26070f'];
        const G = KH.hand({ x: Wr[0], y: Wr[1], s: 0.74, a: -Math.PI / 2 - d * (ang - 0.07 * live), roll: roll * Math.PI, pitch: 0, h: d < 0 ? 1 : -1, K: 'k', p: KH.live(KH.mix(KH.P.relax, KH.P.cup, 0.6), t + d, 0.06), arm: { a: da, len: 40, w: 0.95 } });
        mtLit(ctx, x2 => { KH.ks(x2); KH.draw(x2, [{ G, S: SKD.eliza, ink: 2.4 }], { lt: [-0.62, -0.7] });
            // the upper arm runs down out of her puffed sleeve: inked on its outer side only, so that it belongs to the bodice
            const dx_ = El[0] - Sh[0], dy_ = El[1] - Sh[1], l = Math.hypot(dx_, dy_), n = [d * dy_ / l, -d * dx_ / l], P = (q, k_) => [Sh[0] + dx_ * q + n[0] * k_, Sh[1] + dy_ * q + n[1] * k_];
            x2.beginPath(); x2.moveTo(...P(0, 26)); x2.quadraticCurveTo(...P(0.5, 46), ...P(1, 36)); x2.lineTo(...P(1.08, -30)); x2.lineTo(...P(0, -30)); x2.closePath(); x2.fillStyle = lg(x2, ...P(0.3, 46), ...P(0.3, -30), [[0, d < 0 ? cloth[1] : cloth[2]], [0.45, cloth[0]], [1, cloth[0]]]); x2.fill();
            x2.lineCap = 'round'; x2.strokeStyle = col(INK, 0.85); x2.lineWidth = 3.6; x2.beginPath(); x2.moveTo(...P(0.04, 26)); x2.quadraticCurveTo(...P(0.5, 46), ...P(1, 36)); x2.stroke();
            x2.strokeStyle = col(cloth[2], 0.6); x2.lineWidth = 5; x2.beginPath(); x2.moveTo(...P(0.18, -16)); x2.quadraticCurveTo(...P(0.55, -30), ...P(0.95, -14)); x2.stroke();
            mtSleeve(x2, [El[0] - Math.cos(da) * 3, El[1] - Math.sin(da) * 3], El, [Wr[0] - Math.cos(da) * 14, Wr[1] - Math.sin(da) * 14], 36, 36, 23, cloth); }, { rims: [[5, 3, '#ffb266', 0.3], [-5, 1, '#6c86e0', 0.2]] }, [585 + d * 150 - 190, 1120, 380, 700]);
    }
}
function mtS4(ctx, t) {
    const u = t - MT4.t0, c = mt4Cone(t);
    ctx.save(); const z = 1.012 + 0.04 * smooth(u / 0.88); ctx.translate(575, 900); ctx.scale(z, z); ctx.translate(-575, -900);
    mtBg(ctx, t, { k: 1.4, px: 640, py: 920, sx: 560, sy: 600, t0: MT4.t0, drift: 16, blur: 9, fy: 1120, seed: 21 });
    ctx.drawImage(mt4Back(), 0, 0); mtFlicker(ctx, t, 700, 220, 380, 0.32); ctx.drawImage(mt4People(), 0, 0);
    // her head: her eyes on the cone as she takes it, then down to the child with a smile
    const q = smooth((t - 13.02) / 0.2), dn = smooth((t - 13.38) / 0.2), FL = { x: -0.5, rim: '#ffc27a', rimK: 1.05, amb: '#2a1830', sh: 1.15, glint: '#ffe2b0' };
    const soft = window.SOFTTEETH; window.SOFTTEETH = true;
    mtLocal(ctx, 'mtHrose', 700, 60, 580, 800, a => mtBon(() => dsHead(a, 'mtcust', 988, 430 + 10 * dn, 0.84, { smile: lerp(0.28, 0.72, q), cheek: lerp(0.3, 0.68, q), lidU: 0.88, lidL: 0.2 + 0.1 * dn, browOut: 0.24, browIn: 0.12, yaw: -0.42 - 0.04 * dn, pitch: 0.10 + 0.14 * dn, roll: -0.04 - 0.06 * dn, lookX: -0.6, lookY: 0.4 + 0.45 * dn, blink: mtBlink(t, 13.33, 0.055) }, FL, t)));
    window.SOFTTEETH = soft;
    ctx.drawImage(mt4Counter(), 0, 0);
    mtShade(ctx, c.x + 10, 1372, 190, 38, 0.3);
    // ---- the pass. Her fingers close on the paper, the weight goes over (the paper settles into her hand), his open and leave
    const d = t - MT4.pass, close = track(t, [[12.93, 0.12], [MT4.touch, 0.9, q2 => q2 * q2], [13.07, 1.0], [13.7, 1.04]]), come = 1 - easeOut(clamp(u / (MT4.touch - MT4.t0)));
    const pin = mt4At(c, [-2, 72]), herS = 1.04, hh = { s: herS, a: Math.PI + 0.12 + c.rot * 0.6 - 0.16 * come, roll: -0.26, h: -1, K: 'f', p: KH.live(KH.mix(MTLOOSE, KH.mix(MTWRAP, MTWRAPT, 0.55 + 0.45 * clamp(d / 0.05)), close), t + 3, 0.015) };
    const at = [pin[0] + 96 * come, pin[1] + 40 * come], G0 = KH.pin(hh, [112, 0, 0], at), Wg = G0.wrist;
    const Sher = [992, 716], Eher = [936 + 0.22 * (Wg[0] - 750), 938 - 0.10 * (Wg[0] - 750)], da = Math.atan2(Wg[1] - Eher[1], Wg[0] - Eher[0]);
    const Gw = KH.pin(Object.assign({}, hh, { arm: { len: 30, a: da, w: 0.9 } }), [112, 0, 0], at);
    const rs = pcCandyR(1.08), weight = d > 0 ? 1 : 0, sweets = cx => { [[-62, 11], [-22, 20], [20, 21], [63, 9], [-42, -10], [0, -5], [42, -12], [-20, -32], [22, -29]].forEach(([dx, dy], i) => { const jig = (c.sag * 6 + c.tap * 4) * Math.sin(i * 2.3 + 1), p = mt4At(c, [dx + jig * 0.5, dy + jig]); mtCandy(cx, p[0], p[1], rs, i * 5 + 3, (hash(i * 4.1) - 0.5) * 6 + jig * 0.05); }); };
    const press = [[2, 82, 7 * clamp(close) + 4 * weight * Math.exp(-Math.max(0, d) / 0.3)], [-34, 92, 5 * clamp(close)], [-20, 180, t < MT4.pass + 0.05 ? 7 : 0]];
    const cone = { z: -36, draw: cx => { mtCone(cx, c.x, c.y, c.rot, { rx: MT4.rx, ry: MT4.ry, len: MT4.len, tip: 14, crush: 0.4 + 0.45 * clamp(close) * clamp((t - MT4.touch + 0.05) / 0.08), pinch: [[-70, 76, 0], ...(t < MT4.pass + 0.06 ? [[62, 186, Math.PI]] : [])], press, fill: 0.8, sag: 9 + 13 * c.sag, swing: 7 * c.sag - 4 * c.tap }, sweets); } };
    mt4Billy(ctx, t, [{ G: Gw, S: { light: '#eec2a0', base: '#cf9674', dark: '#653126', blush: '#b44c3c' }, ink: 2.4, over: mtMitt, zb: { th: -600 } }, cone]);
    // her sleeve, one piece from the shoulder, and the fold of the shawl over its head
    const green = ['#3e5440', '#6a8468', '#172016'];
    mtLit(ctx, a => {
        mtSleeve(a, Sher, Eher, [Wg[0] - Math.cos(da) * 26, Wg[1] - Math.sin(da) * 26], 64, 45, 30, ['#4c6a4e', '#86a67e', '#1e2e22']);
        a.beginPath(); a.moveTo(Sher[0] - 96, Sher[1] - 6); a.bezierCurveTo(Sher[0] - 62, Sher[1] - 74, Sher[0] + 40, Sher[1] - 90, Sher[0] + 130, Sher[1] - 40); a.bezierCurveTo(Sher[0] + 100, Sher[1] + 30, Sher[0] + 64, Sher[1] + 76, Sher[0] + 40, Sher[1] + 124); a.bezierCurveTo(Sher[0] - 4, Sher[1] + 62, Sher[0] - 54, Sher[1] + 32, Sher[0] - 96, Sher[1] - 6); a.closePath(); a.fillStyle = lg(a, Sher[0] + 100, Sher[1] - 70, Sher[0] - 60, Sher[1] + 80, [[0, green[1]], [0.45, green[0]], [1, green[2]]]); a.fill(); ink(a, 4.5);
        a.strokeStyle = col(green[2], 0.75); a.lineWidth = 6; a.lineCap = 'round'; for (const [dx0, dy0, dx1, dy1] of [[-62, -16, 20, 74], [-4, -54, 48, 40]]) { a.beginPath(); a.moveTo(Sher[0] + dx0, Sher[1] + dy0); a.quadraticCurveTo(Sher[0] + (dx0 + dx1) / 2 + 12, Sher[1] + (dy0 + dy1) / 2 - 8, Sher[0] + dx1, Sher[1] + dy1); a.stroke(); }
    }, { rims: [[-5, 3, '#ffb266', 0.22], [5, 1, '#6c86e0', 0.18]] }, [620, 500, 500, 700]);
    mtShade(ctx, 585, 1500, 330, 150, 0.34);
    mtGirl(ctx, t);
    mtPool(ctx, 620, 800, 1100, 0.55);
    mtMotes(ctx, t, 31, 100, 200, 900, 800, 30, 0.42);
    ctx.restore();
    mtNear(ctx, 's4fg', 13, u * 22, 0, x => { pcJar(x, -40, 1880, 330, 540, { seed: 2, kind: 3, fill: 0.7 }); pcJar(x, 1110, 1920, 300, 420, { seed: 12, kind: 1, fill: 0.8 }); });
}

// ---------------------------------------------------------------- the customer
Object.assign(SKD, { mtcust: { light: '#eec2a0', base: '#cf9674', dark: '#653126', blush: '#b44c3c' } });
Object.assign(HRD, { mtcust: ['#140d0c', '#32221c', '#6e5040'] });
JF.mtcust = jfP({ hairFn: 'jr', age: 44, hs: 1.0, skin: SKD.mtcust, hair: HRD.mtcust, iris: ['#160e08', '#4c321e', '#8e6640'], hw: 152, crown: -216, chin: 202, jaw: 1.02, ex: 59, ew: 31.5, eh: 0.86, ir: 15, by: -45, bw: 10.5, bl: 0.96, ny: 82, nw: 1.16, my: 135, mw: 49, lip: ['#a45a4c', '#70342e'], lipT: 0.82, freckles: 0, lash: 0.34, neck: 70, ear: 0.4 }, { cut: 'plain', hat: 'bonnet' });
const mtBon = fn => { const a = BON.c, b = BON.rib; BON.c = ['#4a3222', '#86644a', '#1a0e06']; BON.rib = ['#3a5a46', '#6a9074', '#122018']; fn(); BON.c = a; BON.rib = b; };

// ================================================================ shots (V2: this file keeps V1's absolute clock; shV1 hands it t + PCOFF)
shV1(MT1.t0, MT1.t1, (ctx, t) => mtS1(ctx, t), { grade: 'warm', vig: 0.62 });
shV1(MT2.t0, MT2.t1, (ctx, t) => mtS2(ctx, t), { grade: 'warm', vig: 0.62 });
shV1(MT4.t0, MT4.t1, (ctx, t) => mtS4(ctx, t), { grade: 'warm', vig: 0.62 });
function montageInit() { mt1Build(); mt2Build(); mtPlate(8); mtPlate(9); mtPlate(11); mtPlate(7); }
